"""Shared image pipeline. Input frames are raw, unmirrored browser images."""
import base64
import binascii
import cv2
import numpy as np

FRAME = (640, 480)
ROI = {"x": 300, "y": 100, "width": 300, "height": 300}
SAMPLE = {"x": 410, "y": 210, "width": 80, "height": 80}
MAX_MASK_COVERAGE = 85.0


def decode_image(value):
    if not isinstance(value, str) or not value or len(value) > 4_000_000:
        raise ValueError("Ảnh phải là chuỗi base64 hợp lệ, tối đa 3 MB.")
    if value.startswith("data:"):
        value = value.split(",", 1)[-1]
    try:
        raw = base64.b64decode(value, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("Ảnh base64 không hợp lệ.") from exc
    image = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR) if raw else None
    if image is None or image.size == 0:
        raise ValueError("Không giải mã được ảnh camera.")
    return image


def prepare_frame(image):
    return cv2.flip(cv2.resize(image, FRAME), 1)


def histogram_info(hist):
    valid = (isinstance(hist, np.ndarray) and hist.shape == (180, 256)
             and np.isfinite(hist).all() and hist.min() >= 0 and hist.max() > 0)
    valid = bool(valid)
    if not valid:
        return {"valid": False, "warning": "Histogram thiếu hoặc không hợp lệ."}
    skin_bins = int(np.count_nonzero(hist[:25, 30:200] > 5))
    return {"valid": True, "shape": list(hist.shape), "skin_bins": skin_bins,
            "dominant_hue": int(np.unravel_index(np.argmax(hist), hist.shape)[0]),
            "warning": ("Histogram cũ có ít màu trong vùng da tham khảo; hãy lấy mẫu màu tay trên web."
                        if skin_bins < 10 else "")}


def calibrate_histogram(image):
    frame = prepare_frame(image)
    s = SAMPLE
    patch = frame[s["y"]:s["y"] + s["height"], s["x"]:s["x"] + s["width"]]
    hsv = cv2.cvtColor(patch, cv2.COLOR_BGR2HSV)
    valid_pixels = ((hsv[:, :, 1] > 20) & (hsv[:, :, 2] > 40)).astype(np.uint8) * 255
    if np.count_nonzero(valid_pixels) < patch.shape[0] * patch.shape[1] * 0.5:
        raise ValueError("Mẫu quá tối hoặc thiếu màu. Che kín ô lấy mẫu bằng lòng bàn tay rồi thử lại.")
    hist = cv2.calcHist([hsv], [0, 1], valid_pixels, [180, 256], [0, 180, 0, 256])
    # Smooth only new camera samples to tolerate JPEG noise and small lighting changes.
    hist = cv2.GaussianBlur(hist, (5, 5), 0)
    return cv2.normalize(hist, None, 0, 255, cv2.NORM_MINMAX).astype(np.float32)


def encode_png(image):
    ok, encoded = cv2.imencode(".png", image)
    return "data:image/png;base64," + base64.b64encode(encoded).decode("ascii") if ok else ""


def segment(image, hist, min_area=10000, background=None, background_threshold=22):
    frame = prepare_frame(image)
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    back = cv2.calcBackProject([hsv], [0, 1], hist.astype(np.float32), [0, 180, 0, 256], 1)
    # Do not sum a 10x10 kernel into uint8: that saturated weak background
    # matches and spread finger edges. Recompute a likelihood mask per frame.
    blur = cv2.medianBlur(cv2.GaussianBlur(back, (5, 5), 0), 5)
    otsu, _ = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    mask = cv2.threshold(blur, max(12, otsu), 255, cv2.THRESH_BINARY)[1]
    r = ROI
    roi = mask[r["y"]:r["y"] + r["height"], r["x"]:r["x"] + r["width"]].copy()
    image_roi = frame[r['y']:r['y'] + r['height'], r['x']:r['x'] + r['width']]
    if background is not None:
        # A fixed empty-scene sample retains stationary gestures. A continuously
        # adapting background model would eventually absorb a held hand.
        difference = cv2.absdiff(cv2.GaussianBlur(image_roi, (5, 5), 0),
                                 cv2.GaussianBlur(background, (5, 5), 0))
        foreground = (difference.max(axis=2) >= background_threshold).astype(np.uint8) * 255
        roi = cv2.bitwise_and(roi, foreground)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    roi = cv2.morphologyEx(roi, cv2.MORPH_OPEN, kernel)
    contours = cv2.findContours(roi.copy(), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[-2]
    contour = max(contours, key=cv2.contourArea) if contours else None
    area = float(cv2.contourArea(contour)) if contour is not None else 0
    coverage = float(np.count_nonzero(roi) / roi.size * 100)
    result = {"area": round(area), "coverage": round(coverage, 1), "hand_found": False,
              "background_used": background is not None,
              "brightness": round(float(cv2.cvtColor(image_roi, cv2.COLOR_BGR2GRAY).mean()), 1),
              "reason": "no_contour" if contour is None else "small_contour", "bbox": None}
    crop = None
    # A mostly white ROI can be background matching the palm sample, even
    # with scattered black holes. Do not feed that background to the CNN.
    # This conservative guard also asks an oversized hand to move farther away.
    if coverage > MAX_MASK_COVERAGE:
        result["reason"] = "background_filled"
    elif contour is not None and area >= min_area:
        x, y, w, h = cv2.boundingRect(contour)
        # Exclude unrelated blobs inside the bounding rectangle, but preserve
        # internal holes and finger gaps instead of filling the whole contour.
        _, components = cv2.connectedComponents(roi, connectivity=8)
        point_x, point_y = contour[0, 0]
        component = int(components[point_y, point_x])
        clean = (components == component).astype(np.uint8) * 255
        crop = clean[y:y+h, x:x+w]
        delta = abs(w-h)
        a, b = delta//2, delta-delta//2
        crop = cv2.copyMakeBorder(crop, a if w>h else 0, b if w>h else 0,
                                 a if h>w else 0, b if h>w else 0, cv2.BORDER_CONSTANT, value=0)
        crop = cv2.resize(crop, (50, 50))
        touches = sum((x == 0, y == 0, x + w >= r['width'], y + h >= r['height']))
        result.update(hand_found=True, reason="ok", edge_touches=touches,
                      bbox={"x": x, "y": y, "width": w, "height": h})
    return result, roi, crop
