"""Load legacy Keras H5 without compiling its old optimizer."""
import json
import os
from pathlib import Path
import numpy as np

os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
os.environ.setdefault("TF_NUM_INTRAOP_THREADS", "2")
os.environ.setdefault("TF_NUM_INTEROP_THREADS", "2")


def load_cnn_model(path):
    import tf_keras as keras
    path = Path(path)
    if not path.is_file():
        raise FileNotFoundError(f"Không tìm thấy model: {path.name}")
    try:
        model = keras.models.load_model(str(path), compile=False)
        method = "tf_keras / legacy H5"
    except Exception as direct_error:
        import h5py
        with h5py.File(path, "r") as f:
            raw = f.attrs.get("model_config")
        if raw is None:
            raise ValueError("H5 không có model_config.") from direct_error
        if isinstance(raw, bytes):
            try:
                raw = raw.decode("utf-8")
            except UnicodeDecodeError:
                raw = raw.decode("latin-1")
        config = json.loads(raw)
        # Rebuild from the artifact's own architecture, never guess layers or classes.
        model = keras.models.model_from_json(json.dumps(config))
        model.load_weights(str(path))
        method = "tf_keras / model_config + weights"
    if tuple(model.input_shape[1:]) != (50, 50, 1):
        raise ValueError(f"Model cần input {model.input_shape}, project yêu cầu 50×50×1.")
    warm = np.asarray(model(np.zeros((1, 50, 50, 1), np.float32), training=False))
    if warm.ndim != 2 or not np.isfinite(warm).all():
        raise ValueError("Model trả kết quả không hợp lệ khi warm-up.")
    return model, method
