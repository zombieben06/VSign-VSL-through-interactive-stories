/** Themes – thứ tự quyết định chủ đề nào thuộc gói Free (xem LEARNING_CONFIG.plans.free.themeLimit). */
export const THEMES = [
  { id: 'gia-dinh', title: 'Gia đình', blurb: 'Những khoảnh khắc ấm áp bên bố mẹ, ông bà.', cover: 'home-out', tint: '#FFE4DE', accent: '#F2674E' },
  { id: 'truong-hoc', title: 'Trường học', blurb: 'Buổi học đầu tiên và giờ ra chơi rộn ràng.', cover: 'school', tint: '#DDEBFF', accent: '#3B7DEB' },
  { id: 'ban-be', title: 'Bạn bè', blurb: 'Làm quen bạn mới và những chuyến đi chung.', cover: 'road', tint: '#DDF7EA', accent: '#2FB67A' },
  { id: 'chao-hoi', title: 'Chào hỏi', blurb: 'Hỏi thăm, chúc nhau một ngày tốt lành.', cover: 'street', tint: '#FFF3C9', accent: '#F5AE13' },
  { id: 'hoat-dong', title: 'Hoạt động thường ngày', blurb: 'Từ lúc thức dậy cho tới khi chúc ngủ ngon.', cover: 'bedroom', tint: '#ECE8FF', accent: '#7C67E3' },
  { id: 'cam-xuc', title: 'Cảm xúc', blurb: 'Gọi tên niềm vui, nỗi buồn và sự ngạc nhiên.', cover: 'garden', tint: '#FFE9F0', accent: '#E0577C' },
  { id: 'do-an', title: 'Đồ ăn & thức uống', blurb: 'Đi chợ, nấu ăn và bữa tiệc sinh nhật.', cover: 'market', tint: '#FFF0DC', accent: '#E8892B' },
  { id: 'giao-tiep', title: 'Giao tiếp xã hội', blurb: 'Lịch sự, chia sẻ và làm việc cùng nhau.', cover: 'library', tint: '#E3F4F7', accent: '#2A9BB0' },
  { id: 'thoi-gian', title: 'Thời gian', blurb: 'Hẹn nhau ngày mai, nhớ lại hôm qua.', cover: 'home-in', tint: '#DDEBFF', accent: '#456BCC' },
  { id: 'mau-sac', title: 'Màu sắc', blurb: 'Tô màu cho bức tranh của cả nhóm.', cover: 'garden', tint: '#FDE8FC', accent: '#A45EAE' },
];

export const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t]));
