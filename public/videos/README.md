# Video mẫu VSL

Mặc định trình phát đọc video QIPEDC trực tiếp từ danh mục đã đối chiếu trong src/data/sign-sources.js. Khi mất mạng hoặc không có clip, hiển thị hướng dẫn 3 bước với mô tả nguồn và trạng thái thiếu dữ liệu. Không hiển thị giả video hay ký hiệu được chứng nhận.

## Thêm video của đội

Đặt tệp MP4 được phép sử dụng tại `public/videos/bac/xin-chao.mp4`, rồi sửa `manifest.json`:

```json
{
  "xin-chao": {
    "bac": {
      "type": "mp4",
      "url": "videos/bac/xin-chao.mp4",
      "locale": "Hà Nội",
      "source": "VSign · video do đội kiểm duyệt"
    }
  }
}
```

Các loại khác: `type: "youtube"` và `url` là link YouTube hợp lệ (hoặc 11 ký tự video ID); `type: "vimeo"` và `url` là link Vimeo hợp lệ hoặc ID số. Chỉ dùng video đúng từ, đúng địa phương và có quyền nhúng. Các thuộc tính `sourceUrl`, `note` tùy chọn. Miền `bac`, `trung`, `nam` hoặc `common` (không ghi rõ miền). Không ghi tên một thành phố nếu chỉ biết vùng miền chung. Nếu muốn dùng clip tùy chỉnh cho câu hỏi nhận diện, đặt `quizSafe: true` **chỉ khi clip không hiển thị tên từ và không tiết lộ đáp án**.

Tốc độ MP4 hoạt động 0.5×, 0.75×, 1×. Với YouTube/Vimeo nếu chủ video không cho phép tốc độ/nhúng, giao diện báo hạn chế hoặc tự hiển thị hướng dẫn 3 bước.

Sau chỉnh sửa nếu chạy bản build, dùng npm run build. Khi chạy npm run dev, reload là đủ.
