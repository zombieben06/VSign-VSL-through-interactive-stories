# Kiểm thử bản 4.5

## Bổ sung ở 4.5 (28/11/2026)

- `npm test` + `npm run build`: pass. Bộ chấm theo video (ngưỡng mới): đúng từ qua 70% 99,5% (trung vị 96%), từ khác 9,4%; với nhiễu điểm mốc ×3: đúng từ 98,6%, từ khác 4,4%.
- Tiến độ với dữ liệu cũ (chèn `cam-on`, `hop-qua-bi-mat` vào localStorage): trang Tiến độ hiển thị đầy đủ, quay lại Thư viện bình thường, 0 lỗi console.
- Kiểm tra (desktop 1440 + mobile 390, video giả lập qua route): 10/10 câu mỗi lượt; cả 4 dạng xuất hiện xen kẽ; sau khi chọn đáp án câu hỏi đứng yên ≥ 3,8 giây, đồng hồ đứng yên; Enter/“Câu tiếp” chuyển câu, đồng hồ đặt lại. 0 lỗi console.
- Tủ đồ: chụp đủ 7 nhóm trên desktop + nhóm Sau lưng trên mobile; nhân vật thử đồ nằm giữa bục, ba lô/quai/cánh hiển thị; 0 lỗi console.

## Bản 4.4

## Bổ sung ở 4.4 (27/11/2026)

- `npm test`: 129/129 mục từ và 59/59 từ trong truyện có video QIPEDC và mẫu AI cho cả 3 vùng; bộ chấm theo video: đúng từ qua 70% ở 99,5% lượt mô phỏng, từ khác 3,2%.
- Kiểm thử pipeline thật: phát video QIPEDC W00489 (“chào”) trong Chromium, chạy MediaPipe Hand Landmarker (GPU) + MoveNet từng khung → 96% cho mẫu “chào”; má 64%, bạn 40%, tạm biệt 48%, lễ phép 40%, bố 23%, xin lỗi 9%, sách 43%.
- Luồng câu hỏi cuối truyện: chọn đáp án → “Ký hiệu cùng AI” → chấm % (Demo 45% vẫn qua) → kết quả hiển thị “Ký hiệu đáp án: 45%”. 0 lỗi console.
- Lưu ý môi trường kiểm thử: WebGL phần mềm chỉ xử lý ~1 khung/giây khi dùng camera giả, nên không đo được tốc độ thực; máy có GPU chạy 15–30 khung/giây.

## Bản 4.3

## Bổ sung ở 4.3 (27/11/2026)

- `npm test`: 146 mục từ, 85 có mô tả, 217 liên kết MP4 QIPEDC, 20 truyện, 56/59 từ trong truyện có video; 47/59 từ trong truyện chấm % được; CNN, hình dạng tay, lòng bàn tay vẫn PASS.
- Kiểm thử trình duyệt (Chromium, 1440×900 và 390×844): Thư viện, Chủ đề, Story Detail, Từ điển và modal chi tiết, Kiểm tra (thiết lập → 10 câu → kết quả), Tiến độ, Tủ đồ, Hồ sơ, Bảng giá, Story Player và Camera Practice. 0 lỗi console/page, không tràn ngang trên mobile.
- Kiểm tra bài kiểm tra: đồng hồ chỉ chạy khi video đã sẵn sàng (tối đa chờ 6 giây); video lỗi tự chuyển câu hỏi sang dạng đọc nghĩa; XP = 4 × hệ số thời gian cho mỗi câu đúng, +15 khi ≥ 80%, +30 khi đúng hết.
- Mascot: 7 tư thế, khung động 60 fps, không lộ khớp.
- Bối cảnh: 14 bối cảnh × 3 thời điểm (ngày, chiều, đêm) đã chụp và rà soát bố cục.
- Môi trường kiểm thử không truy cập được qipedc.moet.gov.vn, nên video hiển thị thẻ dự phòng; trên máy có internet video phát trực tiếp.

## Bản 4.2

## Bổ sung ở 4.2 (27/11/2026)

- `npm test` thêm `scripts/check-scorer.mjs`: 16/16 ảnh mẫu đúng nhóm hình dạng tay, 4/4 lòng bàn tay hướng ra trước; 42/59 từ VSL trong truyện có mục tiêu âm vị đo được (số còn lại dùng Tự luyện). Kiểm tra thêm file MoveNet.
- Camera giả (Chromium `--use-file-for-fake-video-capture`) phát ảnh chữ A trong truyện “Mật mã bảng chữ”: Độ chính xác tăng lên 87–92%, giữ 0,8 giây thì tự qua A sang B; giữ A khi mục tiêu là B thì về 0%.
- MoveNet chạy trong trình duyệt (CPU fallback), vòng vùng mục tiêu được vẽ trên khung.
- Regression trên bản build `dist`: thư viện, chủ đề, Story Detail, Từ điển (modal), Tiến độ, Cửa hàng, Cài đặt giọng đọc, Bảng giá, luồng thực hành AI. 0 lỗi console/page.
- Mobile 390px: thư viện, Story Detail, cảnh ký hiệu, bảng thực hành không tràn ngang. Đã sửa khung camera trên mobile: tỉ lệ 16:9 cộng chiều cao tối thiểu từng đẩy khung rộng hơn màn hình, nay dùng 4:3.


## Kiểm thử tự động

Chạy `npm test`. Đã chạy thành công:

- Dữ liệu, ID và liên kết nội bộ: 86 mục từ VSL; 64 có mô tả; 48 liên kết MP4; 22 Micro Story, 10 chủ đề và 10 Challenge; 16 lớp chữ/số xuất hiện trong truyện.
- Keras 2 ↔ TF.js: cùng kiến trúc đầu vào (50,50,1), 44 nhãn; sai khác xác suất cực đại trên bốn fixture xác định là 7.45e-8.
- Bộ landmark: thử giữ lại từng biến thể xoay từ 48 mẫu tham chiếu, so với các biến thể còn lại: 45 khớp, 3 từ chối, 0 nhận nhầm được chấp nhận. Các biến thể là từ cùng 16 ảnh, không phải tập kiểm định độc lập.
- Vite production build tạo đầy đủ file JS/CSS, worker, WASM, model và asset logo.
- Chạy HTTP server độc lập từ dist (Node, không dùng npm dependencies): index, logo, JS worker, toàn bộ model và WASM phản hồi HTTP 200; WASM đúng MIME application/wasm; yêu cầu Range nhận 206; trang QA không đi kèm public.

## Kiểm tra trên trình duyệt

- Trang chủ, khách không tài khoản, thiết lập vùng, mở Story Detail và cảnh truyện.
- Hộp quà bí mật: mở bảng luyện trong cảnh, chuyển Demo, nhấn đạt/chưa đạt, kiểm tra tiến độ chuỗi đúng và tự chuyển sang cảnh tiếp.
- Từ điển: mở “Bố” và thực sự phát MP4 QIPEDC; 0.5× và 0.75× hoạt động, bật/tắt lặp hoạt động; xem fallback “Màu hồng”; thử so sánh Bắc/Trung/Nam với gói Pro Max mô phỏng.
- Kiểm tra HEAD 48 URL MP4 QIPEDC: 48/48 phản hồi HTTP 200 với Content-Type video/mp4 tại thời điểm kiểm tra; dịch vụ nguồn có thể thay đổi.
- Trình duyệt thử nghiệm không hỗ trợ WebGL. Đã kiểm tra đường CPU thực: cả model detector + landmark lite tải local; chạy trong Web Worker; TensorFlow.js CNN tải đủ 44 lớp. Với 16 ảnh mẫu có sẵn: phát hiện 21 landmarks cho 16/16, tách mask cho 16/16; CNN độc lập dự đoán đúng 6/16 nếu thử cả hai hướng ảnh; so khớp landmark + CNN dự đoán đúng 16/16 trên các ảnh cùng nguồn. Đây chỉ là **smoke test** kiểm tra đường chạy, không phải accuracy của người ký mới.

Tệp `scripts/browser-check.html` là trang kiểm thử nội bộ đã dùng với Vite dev; không xuất hiện trong website hoặc thư mục public. Khi cần duy trì, tạm sao chép file này vào public rồi mở qua Vite dev. Xóa khỏi public trước khi build.

## Giới hạn cần test trên máy trình diễn

- Không có webcam vật lý của bạn trong môi trường kiểm thử, nên trước buổi demo kiểm tra Chrome/Edge với webcam thật, các quyền camera, độ sáng, góc tay và độ trễ. WebGL thông thường sử dụng Hand Landmarker; CPU Worker là dự phòng đã kiểm tra.
- Nhận diện từ vựng VSL có chuyển động chưa được huấn luyện/đánh giá. Theo dõi tay và tự luyện vẫn hoạt động; không gắn điểm AI cho nghĩa của từ này.
- Video Vimeo/YouTube có thể giới hạn embed hoặc tốc độ theo từng video. Cấu hình riêng trong manifest với video có quyền sử dụng.
- Tài khoản, XP, gói dịch vụ và thanh toán là prototype cục bộ. Không dùng bản này để xử lý thanh toán hoặc quản lý tài khoản thực cho trẻ em.
