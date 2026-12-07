# Kiến trúc AI local của VSign 4.5

Không có endpoint, API key, Python server, hay cài đặt địa chỉ máy chủ để nhận diện.

## Pipeline

1. Camera (getUserMedia, video được phản chiếu cho người học).
2. Hand Landmarker pretrained (MediaPipe Tasks Vision WASM). Tối đa hai bàn tay, mỗi tay có 21 điểm. Khi WebGL không khả dụng hoặc graph Tasks Vision không chạy được, tải hai graph MediaPipe Hands lite TFJS đã đóng gói, chạy CPU trong Web Worker (dự phòng CPU trực tiếp nếu Worker không khả dụng).
3. Chỉ với nhiệm vụ ký tự: lấy vùng một tay từ landmark, ước lượng màu từ lòng bàn tay, lọc vùng gần bàn tay và thành phần liên thông, kiểm tra chất lượng vùng tách. Đệm vuông, resize mask trắng/đen 50×50, intensity 0–255.
4. Ưu tiên so khớp đặc trưng landmark 3D: chuẩn hóa về tọa độ lòng bàn tay, độ co ngón, khoảng cách đầu ngón. 48 mẫu được tạo từ 16 ảnh tham chiếu 3.3 (ảnh gốc, xoay +10°, -10°), không phải 48 người ký độc lập. Tìm nhãn gần nhất trong tập chữ A–F hoặc tập số 0–9 tương ứng với loại nhiệm vụ. CNN Blue Family (đúng trọng số và 44 lớp gốc) là tín hiệu phụ trên ảnh tách vùng nếu CNN đồng ý với landmark.
5. Từ chối nếu khoảng cách pose vượt ngưỡng hoặc nhãn gần nhất và gần thứ hai quá sát nhau (xem pose-features.js). CNN phụ dùng ≥72% và chênh top 1/top 2 ≥10 điểm phần trăm. Cần giữ cùng nhãn ít nhất 650ms và 3 khung; sau mỗi lần phải hạ tay khỏi khung rồi mới nhận tiếp. Không buộc kết quả trùng ký tự mục tiêu.
6. Kiểm tra nhãn và vị trí chuỗi hiện tại. Nếu đúng, mở ô tiếp theo. Hết chuỗi → confetti và tiếp tục cảnh. Không gán độ tin cậy CNN cho vị trí, hướng lòng tay, chuyển động hay biểu cảm.

## Ngưỡng chấm 4.5 (thoáng hơn)

`DEFAULT_KNOTS` trong `src/ai/ref-scorer.js` (khoảng cách → điểm, các mốc cho 100% · 85% · 45% · 0%):
shape `[0.065, 0.13, 0.2, 0.3]`, move `[0.75, 1.4, 2.2, 3.0]`, loc `[0.2, 0.4, 0.6, 0.85]`. Sau khi đổi, chạy `node scripts/build-sign-refs.mjs` để ghi lại `calibration` trong `public/ai/sign-refs.json`, rồi `npm test`.

## Chấm theo video mẫu (từ bản 4.4 – áp dụng cho mọi từ VSL)

1. **Mẫu**: mỗi video QIPEDC đã có điểm mốc MediaPipe Holistic (60 khung; bàn tay 21 điểm, mũi, hai vai) – nguồn: bộ điểm mốc công khai của dự án VSL-Project (GitHub). `scripts/build-sign-refs.mjs` lật gương, quy đổi tỉ lệ 16:9, chọn tay chính (tay chuyển động nhiều hơn), rồi nén thành 16 khung đặc trưng → `public/ai/sign-refs.json` (437 KB, 209 video).
2. **Đặc trưng mỗi khung** (`src/ai/ref-scorer.js`, dùng chung cho build và trình duyệt):
   - Hình dạng tay (16 chiều, bất biến tỉ lệ/xoay): độ duỗi 5 ngón, độ thẳng 5 ngón, khoảng cách đầu ngón, bề rộng lòng tay, mặt lòng/mu bàn tay so với camera.
   - Vị trí: tâm bàn tay so với tâm vai, chia bề rộng vai; độ cao so với mũi; trục ngang lật theo tay phải/trái thật (xác định bằng cổ tay của MoveNet).
   - Chuyển động: quỹ đạo tâm bàn tay chuẩn hoá theo cỡ bàn tay, cùng tổng quãng đường.
3. **So khớp**: bộ đệm 4,2 giây khung camera; thử các cửa sổ 1,3 / 2,1 / 3,2 / 4,2 giây; DTW căn chỉnh thời gian; điểm = 50% hình dạng + 30% vị trí + 20% chuyển động (chưa thấy vai: 70% hình dạng + 30% chuyển động). Ký hiệu hai tay mà chỉ thấy một tay: tối đa 62%.
4. **Ngưỡng hoàn thành** là từ 80% liên tục trong 0,8 giây. Bước camera ở câu hỏi cuối truyện chỉ chấm điểm.
5. **Kiểm chứng**: (a) phát video QIPEDC W00489 qua đúng pipeline MediaPipe + MoveNet trong trình duyệt → 96% với chính nó, 9–64% với 7 từ khác; (b) `scripts/check-refs.mjs` mô phỏng nhiễu/co giãn trên 209 mẫu: đúng từ qua 70% ở 99,5%, từ khác 3,2%. Đây chưa phải số đo trên người học thật; nên thu thập dữ liệu người dùng để hiệu chỉnh mốc `DEFAULT_KNOTS`.

Bộ chấm theo mô tả âm vị (`sign-scorer.js`) vẫn được giữ làm dự phòng khi thiếu mẫu.

## Chấm Độ chính xác 0–100% (bản 4.2)

Bảng Camera Practice hiển thị vòng đo % ngay trên khung camera, thanh từng tiêu chí và phản hồi cụ thể. Cấu hình trong `src/data/config.js` → `practice.accuracyThreshold` (mặc định 0.8) và `practice.holdMs` (mặc định 800 ms): đạt ngưỡng **liên tục** trong khoảng giữ thì tự hoàn thành.

- **Chữ/số (A–F, 0–9)** – `symbolAccuracy` trong `src/ai/sign-scorer.js`: khoảng cách đặc trưng landmark 3D tới mẫu của **đúng ký tự mục tiêu**. d ≤ 0.10 → 100%, 0.20 → 80% (ngưỡng nhận của bộ so khớp cũ), 0.30 → 45%, ≥ 0.38 → 0%. Nếu tay giống ký tự khác hơn rõ rệt thì điểm bị chặn ở 60%. CNN 3.3 chỉ cộng 5 điểm khi đồng ý (≥ 72%), không kéo điểm xuống vì miền ảnh khác.
- **Từ vựng VSL** – `PhonologyScorer`: chuyển mô tả âm vị chuẩn (TT 17/2020, Từ điển NNKH) thành mục tiêu đo được bằng `parseSpec`, rồi chấm 4 tiêu chí:
  - Hình dạng tay (35%): độ duỗi 5 ngón, độ xòe, độ chụm từ 21 điểm mốc 3D, so với nguyên mẫu xòe/khép/nắm/chỉ trỏ/hai ngón/khum/chụm.
  - Hướng lòng bàn tay (20%): pháp tuyến lòng bàn tay (theo tay trái/phải) so với hướng ra trước, về phía người, ngửa, úp, ngang, vào nhau.
  - Vị trí (30%): khoảng cách đầu ngón/lòng tay tới vùng mục tiêu (trán, má, miệng, cằm, cổ, ngực…) tính từ 17 điểm cơ thể của **MoveNet Lightning** (`public/ai/movenet/`). Khi mô hình cơ thể sẵn sàng mà chưa thấy mặt và vai, điểm tối đa là 70%.
  - Chuyển động (15%): quỹ đạo lòng bàn tay trong 2 giây (vẫy, đưa ra trước, xuống, lên, xoay vòng, gõ nhịp, giữ yên).
  - Ký hiệu hai tay mà chỉ thấy một tay: tối đa 60%. Điểm được làm mượt (EMA) để vòng đo không nhảy.
- Mô tả lấy từ mục gần nghĩa (ví dụ “cô” cho “cô giáo”) được đánh dấu `noScore` và không dùng để chấm %, vì ký hiệu thật có thể khác.
- Tiêu chí nào nguồn không mô tả rõ thì **không chấm** và trọng số được chia lại. Từ chưa có mô tả âm vị dùng chế độ *Tự luyện* (không hiển thị %).
- Kiểm chứng: `npm test` chạy `scripts/check-scorer.mjs` (cần ImageMagick): 16/16 ảnh mẫu được xếp đúng nhóm hình dạng tay, 4/4 ảnh lòng bàn tay hướng ra trước. Đây là kiểm tra đường chạy và quy ước toạ độ, **không phải** độ chính xác trên người ký độc lập.

Giới hạn: đây là bộ chấm theo luật dựa trên mô tả chuẩn, chưa phải mô hình học sâu hiểu nghĩa từ VSL; chưa chấm biểu cảm khuôn mặt. Muốn chấm chuẩn cần dữ liệu người ký bản ngữ theo miền và mô hình chuỗi thời gian.

## Phân chia nguồn kết quả

- **AI local**: ghi kết quả phân loại pose/CNN thật trong bài chữ/số. Lượt không chắc chắn không tính sai.
- **Theo dõi VSL + tự luyện**: MediaPipe vẫn tìm tay; người dùng tự đối chiếu. Không có điểm nhận diện từ VSL.
- **Demo mô phỏng**: nút đạt/chưa đạt minh họa luồng game, lưu counter riêng. Không đưa vào điểm thành thạo AI.

Nâng cấp lên schema hồ sơ 2: giữ XP, ký hiệu đã học, truyện/quiz, nhưng các lượt cũ vốn trộn Demo với AI được lưu lại dưới priorPractice, không tính như AI ở v4.1.

## Tệp mô hình

- `public/ai/mediapipe/hand_landmarker.task`: model float16/1 của Google AI Edge.
- `public/ai/mediapipe/wasm/`: runtime phiên bản đúng với @mediapipe/tasks-vision.
- `public/ai/cnn/model.json`, `weights.bin`, `labels.json`: TFJS LayersModel với 44 lớp gốc; 16 lớp mục tiêu được đưa vào câu chuyện.
- `public/ai/hand-tfjs/`: graph detector + landmark lite. `public/ai/pose-templates.json`: mẫu đặc trưng 3D. `scripts/create-pose-templates.mjs` có thể tạo lại mẫu khi thay ảnh (ImageMagick, Node).
- `model-original/`: nguồn H5/SQLite. `scripts/export_legacy_model.py` chỉ cần khi chuyển đổi một model H5 tương thích mới. Không phải dependency runtime.

## Thử khi nhận diện chưa tốt

- Dùng Chrome/Edge mới trên localhost hoặc HTTPS, kiểm tra quyền camera, tránh tab nền.
- Đặt camera ổn định, ánh sáng đều, nền tương phản; một bàn tay không bị che khuất, đủ gần. Không đưa mặt hay bàn tay thứ hai vào vùng ký tự.
- Đối chiếu ảnh gốc. Nếu dùng tay ngược với hướng mẫu, thử nút Đảo mẫu ở bảng luyện. Hạ tay khỏi khung sau mỗi ký tự.
- Có thể dùng Demo nếu thiết bị không hỗ trợ WASM/WebGL hoặc camera.

Model 3.3 là mô hình ảnh tĩnh cũ, không có đảm bảo tổng quát trên thiết bị/cá nhân mới. Kết quả phép thử trên mẫu gốc chỉ là smoke test của pipeline, không dùng làm số liệu accuracy. Với ứng dụng VSL chuẩn cần thu dữ liệu từ người ký bản ngữ theo miền, annotation âm vị/nonmanual, mô hình chuỗi thời gian, kiểm tra theo người ký tách biệt.
