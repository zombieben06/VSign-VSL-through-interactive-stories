# Nguồn và giấy phép

- **Logo, ảnh mẫu chữ/số, model gốc**: được lấy từ dự án VSign 3.3 Blue Family do người dùng cung cấp. H5 SHA-256: 98adfad75a4e384fdb0f30cc3ddc054a7076a538922f1078c0545cc1a3226363. Giấy phép MIT và trích dẫn gốc đi kèm trong model-original/LICENSE và citation.cff (Harsh Gupta, 2019). Chỉ đưa 16 lớp cũ A–F, 0–9 vào bài học; các nhãn gốc khác được giữ trong bảng lớp để tránh thay đổi chỉ mục của mạng.
- **MediaPipe Tasks Vision**: Google, Apache 2.0; gói npm @mediapipe/tasks-vision@0.10.22-rc.20250304. Runtime và model hand landmarker tải từ [Google AI Edge](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) và URL phân phối chính thức [hand_landmarker.task](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task). Model SHA-256 fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1. Apache license kèm bên cạnh runtime. Tham khảo điều khoản phân phối từ nguồn nếu phát hành lại thương mại.
- **TensorFlow.js**: Google, Apache 2.0, 4.22.0. [Giấy phép](https://github.com/tensorflow/tfjs/blob/master/LICENSE). CNN được chuyển đổi từ trọng số gốc, không huấn luyện lại bằng bộ dữ liệu mới.
- **MediaPipe Hands TFJS lite**: fallback CPU dùng @tensorflow-models/hand-pose-detection 2.0.1, [detector lite/1](https://tfhub.dev/mediapipe/tfjs-model/handpose_3d/detector/lite/1) và [landmark lite/1](https://tfhub.dev/mediapipe/tfjs-model/handpose_3d/landmark/lite/1), [hướng dẫn mã nguồn](https://github.com/tensorflow/tfjs-models/tree/master/hand-pose-detection). Bộ 48 đặc trưng hình học được trích từ 16 ảnh mẫu Blue Family qua detector pretrained, không phải bộ dữ liệu đánh giá độc lập.
- **MoveNet SinglePose Lightning v4** (Google, Apache 2.0; [TF Hub](https://tfhub.dev/google/movenet/singlepose/lightning/4)): bản graph TF.js đóng gói lại trong gói npm `@vladmandic/human` 3.3.6 (MIT, kèm `public/ai/movenet/LICENSE-human-MIT.txt`). Dùng để đo vị trí tay so với mặt/vai khi chấm từ VSL.
- React, Framer Motion, Lucide, Tailwind, Vite, Vimeo player và font: dependency công khai trong package.json/package-lock.json. Be Vietnam Pro và Nunito sử dụng SIL Open Font License, được phân phối thông qua Fontsource.
- **QIPEDC / Bộ Giáo dục và Đào tạo**: video liên kết trực tiếp từ https://qipedc.moet.gov.vn/dictionary và mã video công khai trong danh mục. Video nguyên bản không được sao chép vào ZIP. Tôn trọng quyền sử dụng và nguồn video.
- **Từ điển Ngôn ngữ Ký hiệu Việt Nam**: https://tudienngonngukyhieu.com. Các trường âm vị là tóm tắt riêng từ từng trang mục từ, ghi địa phương thực tế. Chưa khẳng định đủ nguồn cho mọi tỉnh hoặc đạt chuẩn giảng dạy.
- **Thông tư 17/2020/TT-BGDĐT**: [Công báo](https://congbao.chinhphu.vn/van-ban/thong-tu-so-17-2020-tt-bgddt-31603.htm), quy định chuẩn quốc gia về NNKH. Mục từ đối chiếu văn bản ghi rõ trang Công báo.

Phần minh họa giao diện, Vi và bối cảnh là SVG vẽ riêng cho dự án (Vi được dựng lại với rig khớp phân cấp ở bản 4.2). Vi không diễn ký hiệu VSL. Video Vimeo của Từ điển NNKH bị giới hạn tên miền nhúng nên ứng dụng chỉ dẫn liên kết tới trang gốc, không tải hay sao chép video.

## Bổ sung 4.3

- **Video QIPEDC**: ứng dụng phát trực tiếp `https://qipedc.moet.gov.vn/videos/<mã>.mp4`, không sao chép video. Danh mục mã video ↔ tên mục và phần “Giải nghĩa từ” (`scripts/data/qipedc-index.json`, `qipedc-meta.json`) được đối chiếu từ danh sách công khai của trang QIPEDC do cộng đồng thu thập lại (dự án mã nguồn mở SignBridgeNative và bộ siêu dữ liệu QIPEDC trên GitHub). Bản quyền video và nội dung thuộc QIPEDC – Bộ GD&ĐT.
- **Mô tả âm vị bổ sung** tóm tắt (không chép nguyên văn) từ các trang mục từ của Từ điển NNKH Việt Nam (tudienngonngukyhieu.com). Mỗi mô tả có liên kết tới trang gốc.
- **Nunito** (SIL OFL 1.1) qua Fontsource, giấy phép tại `public/licenses/Nunito-OFL.txt`.

## Bổ sung 4.4

- **Điểm mốc video QIPEDC** (`scripts/data/qipedc-landmarks.json`, `public/ai/sign-refs.json`): rút gọn từ các tệp điểm mốc MediaPipe Holistic do dự án mã nguồn mở VSL-Project (GitHub kineeart/VSL-Project) trích từ video QIPEDC. Chỉ dùng toạ độ điểm mốc, không chứa hình ảnh. Video gốc thuộc QIPEDC – Bộ GD&ĐT.
