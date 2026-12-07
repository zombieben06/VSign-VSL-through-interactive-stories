# VSign – Chuyện kể bằng tay

**Khám phá ngôn ngữ ký hiệu Việt Nam qua truyện tương tác.**

Web dùng React, Vite và Framer Motion. Mô hình AI chạy ngay trong trình duyệt. Logo gốc và trọng số CNN được kế thừa từ bản VSign 3.3 Blue Family.

## 1. Chạy local trên Windows

Giải nén toàn bộ ZIP vào một thư mục mới. Mở thư mục **VSign-4.5-storybook** (thư mục có `package.json` và `dist/index.html`).

### Chạy ngay bản đã build (không cần npm install)

Nếu đã cài Node.js, nhấp đúp `START_VSIGN.bat` hoặc mở PowerShell trong thư mục trên:

```powershell
npm start
```

Mở **http://localhost:5173/** bằng Chrome hoặc Edge. Giữ cửa sổ terminal mở.
Không mở trực tiếp `dist/index.html` bằng file:// vì trình duyệt hạn chế tài nguyên mô hình và camera. Nếu không có npm nhưng có Node.js, dùng `node scripts/serve-dist.mjs`.

### Chạy mã nguồn để chỉnh sửa

Khuyến nghị Node.js 20 hoặc 22 LTS.

```powershell
npm ci
npm run dev
```

Mở địa chỉ Local in ra (mặc định http://localhost:5173/). Sau khi sửa mã:

```powershell
npm test
npm run build
npm run preview
```

Bản chạy sẵn nằm trong `dist/`. `npm start` luôn phục vụ bản build, còn `npm run dev` có hot reload từ `src/` và `public/`. Nếu bạn sửa source mà chạy `npm start`, cần build lại.

Nếu PowerShell chặn npm.ps1, dùng `npm.cmd ci` và `npm.cmd run dev`, hoặc Git Bash. Nếu cổng 5173 đã được dùng, đóng VSign cũ bằng Ctrl+C. Với bản build local có thể dùng `$env:PORT=5174; npm start`. Không cần bắt buộc chạy `npm audit fix --force`.

## 2. Luồng demo dành cho ban giám khảo

1. Trang chủ → **Bắt đầu hành trình** hoặc **Dùng thử không cần tài khoản**. Nhập tên: nhân vật chính trong mọi câu chuyện sẽ mang tên bạn (tên dài thì lấy tên gọi, ví dụ “Nguyễn Văn Thắng” → “Thắng”).
2. Chọn avatar, miền học → mở chương **Một ngày ở nhà**.
3. Đến cảnh có ký hiệu, xem video mẫu QIPEDC (0,5× / 0,75× / 1×, lặp) → **Thực hành cùng AI** → **Bật camera & AI**. Vòng % trên khung camera cho biết độ chính xác. Giữ điểm từ 80% trong 0,8 giây liên tục để hoàn thành.
4. Cuối truyện, ôn ba ký hiệu trong cùng một khung video rồi bấm **Hoàn thành bài học**. Trong tab **Kiểm tra**, chọn chủ đề đã học, thời gian mỗi câu và 5, 10, 15 hoặc 20 câu. VSign xoay vòng từ đã học qua bốn dạng câu hỏi có video.
5. Không có camera: dùng **Demo mô phỏng** (kết quả lưu riêng, không tính là AI thật).

Không cần máy chủ AI: mọi mô hình chạy trong trình duyệt.

## 3. Điểm mới của 4.5

- **Kiểm tra:** chọn đáp án xong bài **không tự chuyển** – xem lại video thoải mái rồi bấm “Câu tiếp” (hoặc Enter). Đồng hồ chỉ chạy khi đang trả lời, dừng khi đã chọn và khi video còn đang tải.
- **Mọi câu kiểm tra đều có video:** 4 dạng – Xem video → chọn từ · Video này là từ…? Đúng/Sai · Cho từ → chọn 1 trong 4 video · Tình huống → chọn video ký hiệu. Chữ đáp án trong góc video được che; dạng câu hỏi được trộn đều. Bỏ dạng chỉ toàn chữ.
- **Tiến độ không còn trắng màn hình:** dữ liệu cũ chứa từ/truyện đã gỡ được tự dọn khi mở app; mỗi trang có lớp bảo vệ lỗi riêng, gặp sự cố chỉ hiện thẻ “Tải lại / Về thư viện” và các tab khác vẫn dùng bình thường.
- **Tủ đồ mới:** 51 món (trước 23) chia 4 độ hiếm Thường · Hiếm · Sử thi · Huyền thoại; vẽ lại toàn bộ mũ, phụ kiện, khăn, huy hiệu; thêm nhóm *Sau lưng* (ba lô có quai trước ngực, ba lô gấu, áo choàng, cánh bướm, ba lô tên lửa, cánh thiên thần), áo hoạ tiết (dâu tây, sóng biển, cầu vồng, ngân hà) và 4 bối cảnh mới. Ô thử đồ đặt nhân vật chính giữa bục; thẻ vật phẩm phóng to đúng vị trí đeo.
- **AI chấm thoáng hơn:** vẫn 3 thanh (Hình tay · Vị trí · Chuyển động), nới ngưỡng ~25%. Mô phỏng nhiễu mạnh: đúng từ qua 70% tăng 93,8% → 98,6%; từ khác vẫn dưới 10%.

## 3z. Điểm mới của 4.4

- **100% mục từ có video gắn sẵn**: từ điển chỉ giữ 129 mục có video QIPEDC phát trực tiếp trong ứng dụng (222 tệp theo vùng). Không còn nút mở video ở trang ngoài; video tải chậm thì có nút “Tải lại video” ngay trong khung. Ba từ trong truyện không có video QIPEDC được thay: Cảm ơn → **Lễ phép**, Xin phép → **Nhận**, Bình tĩnh → **Tha thứ**.
- **AI chấm 100% từ vựng theo chính video mẫu**: điểm mốc MediaPipe Holistic của từng video QIPEDC được nén thành mẫu so khớp (`public/ai/sign-refs.json`, 209 video). Khi luyện, chuỗi điểm mốc bàn tay + vai/mũi (MoveNet) từ camera được so khớp theo thời gian (DTW) với mẫu, chấm Hình dạng tay, Vị trí, Chuyển động. Không còn chế độ “Tự luyện”.
- **Kiểm chứng**: phát chính video QIPEDC “chào” (W00489) qua đúng pipeline trình duyệt → 96% cho “Xin chào”, các từ khác 9–64%. `npm test` mô phỏng 209 video: đúng từ qua 70% ở 99,5% lượt, từ khác chỉ 3,2%.
- **Ngưỡng qua màn 70%** (giữ 0,8 giây), cấu hình tại `src/data/config.js`.
- **Câu hỏi cuối truyện có thêm bước camera**: chọn đáp án xong → ký hiệu đáp án trước camera, AI chấm và hiển thị %, không cần đạt ngưỡng (có thể bỏ qua).
- **Mascot**: hai cánh tay dang ra tự nhiên hơn khi đứng, không còn khép sát người.

## 3a. Điểm mới của 4.3

- **Từ điển có video ngay trong ứng dụng**: 146 mục từ, 126 mục phát được video QIPEDC (217 tệp video theo miền Bắc/Trung/Nam), tăng từ 26 mục ở bản trước. Danh mục ánh xạ được sinh tự động bằng `scripts/build-qipedc-catalog.py`. Mục nào QIPEDC chỉ có từ gần nghĩa thì ghi rõ “Video mục … (gần nghĩa)” và không dùng làm đáp án trong bài kiểm tra. Video Vimeo của Từ điển NNKH bị nguồn chặn nhúng nên vẫn chỉ là liên kết “Biến thể khác”.
- **Mô tả đầy đủ hơn**: 85 mục có mô tả hình dạng tay, vị trí, hướng lòng tay, chuyển động (thêm từ các trang mục từ 2006 của Từ điển NNKH). Mục nguồn chỉ có video thì hiển thị nghĩa (Giải nghĩa từ của QIPEDC) và gợi ý quan sát.
- **Truyện chỉ còn chủ đề hội thoại**: bỏ “Hộp quà bí mật” và “Mật mã bảng chữ”. 56/59 từ trong truyện có video phát trực tiếp.
- **Nhân vật chính mang tên người học** thay cho “Vi”.
- **Tay mascot mềm mại**: ống tay áo liền một nét cong qua khuỷu, bàn tay chibi tròn, không lộ khớp đốt.
- **Phông tiêu đề Nunito**: hiển thị dấu tiếng Việt chuẩn (sửa lỗi lệch dấu nặng của Baloo 2).
- **Mục Kiểm tra** trên thanh điều hướng: chủ đề, thời gian/câu, số câu, 4 dạng câu hỏi, đồng hồ đếm ngược, XP thưởng theo hệ số thời gian, xem lại câu sai kèm video, lịch sử 20 lượt.
- **Bối cảnh vẽ lại chi tiết**: núi xa, rặng cây, mây đổ bóng, nhà 2.5D có ngói, gạch, khói bếp; phòng có giấy dán tường, ốp tường, sàn gỗ, tia nắng qua cửa sổ; ban đêm có trăng, sao lấp lánh, đèn phát sáng; cờ bay, bướm, vịt bơi, hơi nồi canh.

## 3b. Điểm mới của 4.2

- **Mascot Vi dựng lại bằng rig khớp phân cấp**: Vai → Cánh tay trên → Khuỷu tay → Cẳng tay → Cổ tay → Bàn tay → 5 ngón (mỗi ngón 2 đốt). Cổ tay luôn nằm trong ống tay áo, ngón cái hướng vào trong. Áo mũ trùm chuyển sắc vàng → xanh dương, có mầm cây. Có các hoạt họa: thở, chớp mắt tự nhiên, vẫy chào khi xuất hiện, gãi đầu khi suy nghĩ, nhảy ăn mừng, ngón tay co duỗi. Tất cả do một vòng `requestAnimationFrame` điều khiển và tự dừng khi Vi ra khỏi màn hình.
- **AI chấm Độ chính xác 0–100% theo thời gian thực** ngay trên khung camera: vòng % kèm vòng giữ ổn định, thanh từng tiêu chí và gợi ý cụ thể. Hoàn thành khi đạt ≥ 80% và giữ 0,8 giây (cấu hình được). Dùng model có sẵn (MediaPipe + mẫu landmark + CNN 3.3) cho chữ/số; từ VSL được chấm theo mô tả âm vị chuẩn, có thêm MoveNet để đo vị trí. Chi tiết trong `docs/AI_INTEGRATION.md`.
- **Bỏ sơ đồ “hướng dẫn 3 bước”**: hiển thị video mẫu. Nếu miền đang học chưa có video thì tự phát mẫu của miền khác (có ghi chú). Nếu nguồn chỉ cho xem trên trang gốc thì có nút mở video gốc, kèm mô tả âm vị.
- **Giọng đọc chỉ dùng giọng tiếng Việt thật** (ưu tiên Edge HoaiMy/NamMinh, Google, Apple Linh). Thiết bị không có giọng Việt thì không đọc, và Cài đặt có hướng dẫn cài giọng.
- **Biểu tượng từ vựng sinh động** thay cho chữ cái đầu (màu sắc hiển thị bằng mẫu màu thật).
- **Bối cảnh 2.5D**: tia nắng, hạt bụi nắng, đom đóm ban đêm, lá rơi, cây đung đưa, đổ bóng chiều sâu và tăng độ tương phản.

## 3b. Những gì có từ 4.1

- 20 Micro Story hội thoại (bản 4.1 có 22), 10 chủ đề, 10 Story Challenge, Story Review, XP, sao, trang phục, nhiệm vụ ngày, tiến độ riêng từng miền.
- Logo Blue Family, mascot SVG nhiều lớp với 5 ngón mỗi bàn tay, khớp tay/cổ tay, thở nhẹ, chớp mắt, vẫy tay, suy nghĩ, ăn mừng; bối cảnh có chiều sâu, parallax, chuyển trang.
- AI local: MediaPipe Hand Landmarker (21 điểm mốc/tay, tối đa 2 tay), MediaPipe Hands TFJS lite dự phòng CPU trong Web Worker, bộ so khớp landmark 3D từ 48 biến thể ảnh mẫu, CNN gốc TensorFlow.js là tín hiệu phụ cho A–F và 0–9; ghép chuỗi và xác nhận nhãn ổn định.
- 86 mục từ VSL theo 8 nhóm chủ đề; 64 mục có mô tả từ tài liệu nguồn tại thời điểm build, 26 mục có liên kết MP4 QIPEDC (48 liên kết video theo các biến thể). Mục còn thiếu ghi rõ trạng thái.
- Video MP4, Vimeo, YouTube; tốc độ 0.5×, 0.75×, 1×, lặp, phát lại; đối chiếu miền Bắc, Trung, Nam (so sánh trong Pro Max).

## 4. Chỉnh sửa nội dung

| Vị trí | Nội dung |
| --- | --- |
| `public/brand/logo-vsign.png` | Logo gốc, thay ảnh giữ tên tệp |
| `src/art/Mascot.jsx` | Nhân vật chính (mang tên người học) và các lớp SVG |
| `src/lib/hero.js` | Quy tắc lấy tên gọi cho nhân vật |
| `src/pages/Quiz.jsx` | Mục Kiểm tra |
| `scripts/build-sign-refs.mjs`, `src/ai/ref-scorer.js` | Sinh mẫu AI từ điểm mốc video QIPEDC và bộ chấm theo video |
| `scripts/build-qipedc-catalog.py` | Sinh `src/data/qipedc-catalog.js` (ánh xạ từ ↔ video QIPEDC) |
| `src/art/Scene.jsx`, `StoryProps.jsx` | Bối cảnh và vật phẩm trong cốt truyện |
| `src/data/stories.js` | Nội dung, lời dẫn, ký hiệu từng cảnh |
| `src/data/vocabulary.js` | Mục từ, nghĩa, ngữ cảnh, mẫu chuỗi ký tự |
| `src/data/sign-sources.js` | Dữ liệu âm vị, nguồn chính thức, biến thể |
| `public/videos/manifest.json` | Thêm/chỉnh video MP4, Vimeo, YouTube |
| `src/ai/hand-local.js` | MediaPipe, tiền xử lý ảnh và CNN |
| `public/ai/` | Model TF.js, WASM, MediaPipe .task đã đóng gói |
| `model-original/` | Tệp H5/SQLite và tài liệu nguồn 3.3; không cần chạy Python |

Xem thêm `docs/AI_INTEGRATION.md`, `public/videos/README.md` và `docs/QA.md`.

## 5. Deploy lên Vercel (tùy chọn)

Không cần backend hay biến môi trường cho AI.

- Push mã nguồn lên GitHub (không push node_modules; giữ `public/ai/`).
- Import repo vào Vercel. Framework preset Vite, Build Command `npm run build`, Output Directory `dist`.
- Website HTTPS có thể xin quyền camera. Hash Router hỗ trợ các liên kết trang nội bộ khi tải lại.

Các model được phục vụ từ chính website; lần đầu tải có thể chậm. Video QIPEDC hoặc provider bên ngoài cần internet. Gói học, tài khoản, XP và thanh toán vẫn là **prototype localStorage**, chưa phải dịch vụ tài khoản/thanh toán production.

## 6. Độ chính xác, nguồn và quyền riêng tư

Từ vựng được tóm tắt từ [QIPEDC Bộ GD&ĐT](https://qipedc.moet.gov.vn/dictionary), [Từ điển NNKH Việt Nam](https://tudienngonngukyhieu.com), [TT 17/2020/TT-BGDĐT](https://congbao.chinhphu.vn/van-ban/thong-tu-so-17-2020-tt-bgddt-31603.htm). Mỗi mô tả hiển thị địa phương và nguồn riêng. Thiếu dữ liệu ở Hà Nội/Đà Nẵng/TP.HCM không được tự gán từ tỉnh khác. Ví dụ màu hồng có nguồn Hải Phòng và Bình Dương; không gọi chúng là Hà Nội hoặc TP.HCM.

CNN 3.3 được chuyển đổi lại đúng kiến trúc và trọng số. Trong test ảnh mẫu CNN cũ bị lệch miền ảnh; vì vậy 4.1 ưu tiên khoảng cách hình học 3D giữa landmark thật và bộ mẫu tham chiếu, CNN là kiểm tra phụ. Chọn tập chữ hoặc số theo loại nhiệm vụ, không ép nhãn theo đáp án hiện tại. Đây là prototype nhận diện ký tự, không phải điểm đúng chuẩn VSL, không đảm bảo độ chính xác với mọi tay, ánh sáng, hoặc camera. Chưa phân loại nghĩa các từ động VSL, biểu cảm hay ngữ pháp. Muốn chấm từ vựng theo miền cần dataset VSL và mô hình phù hợp đã đánh giá trên người ký độc lập.

Camera chỉ mở khi người dùng bấm bật; khung hình và kết quả landmarks được xử lý local. Không ghi âm, không ghi hình, không lưu hoặc gửi ảnh camera. Dừng track khi đóng bảng luyện. Website có thể tải video từ nhà cung cấp ngoài; tiến độ, lựa chọn gói và hồ sơ lưu trong trình duyệt.

Xem `docs/THIRD_PARTY.md` để biết nguồn và giấy phép của tài sản/mô hình bên thứ ba.
