/** Rewards – vật phẩm cho Mascot. slot quyết định chỗ đeo. price = XP cần đổi (0 = chỉ nhận qua bài học). */
export const RARITY = {
  common: { label: 'Thường', ring: '#C9D6EA', from: '#F4F8FF', to: '#E4EDFB', text: '#4C617B' },
  rare: { label: 'Hiếm', ring: '#6FA6FF', from: '#E6F1FF', to: '#C9DEFF', text: '#2459B7' },
  epic: { label: 'Sử thi', ring: '#A98BFF', from: '#F2ECFF', to: '#DCCDFF', text: '#5D48C9' },
  legend: { label: 'Huyền thoại', ring: '#FFC23D', from: '#FFF8DA', to: '#FFE2A0', text: '#A86A00' },
};
const r = (rarity, item) => ({ rarity, ...item });
export const SHOP_ITEMS = [
  // Trang phục (màu thân + hoạ tiết)
  r('common', { id: 'outfit-sky', slot: 'outfit', name: 'Áo khoác bầu trời', price: 0, color: '#6FA8FF', owned: true }),
  r('common', { id: 'outfit-mint', slot: 'outfit', name: 'Áo bạc hà', price: 60, color: '#5ED1A0' }),
  r('common', { id: 'outfit-peach', slot: 'outfit', name: 'Áo đào', price: 60, color: '#FFA98F' }),
  r('rare', { id: 'outfit-lilac', slot: 'outfit', name: 'Áo oải hương', price: 90, color: '#B19CFF' }),
  r('rare', { id: 'outfit-sun', slot: 'outfit', name: 'Áo nắng mai', price: 120, color: '#FFCF4D' }),
  r('rare', { id: 'outfit-strawberry', slot: 'outfit', name: 'Áo dâu tây', price: 140, color: '#FF6F8E', top: '#7DDBA0', cuff: '#C8F5D8', pattern: 'dots' }),
  r('epic', { id: 'outfit-ocean', slot: 'outfit', name: 'Áo sóng biển', price: 180, color: '#2FA3D6', top: '#BFEFFF', pattern: 'waves' }),
  r('epic', { id: 'outfit-rainbow', slot: 'outfit', name: 'Áo cầu vồng', price: 220, color: '#9C8AF2', top: '#FFE38C', pattern: 'rainbow' }),
  r('legend', { id: 'outfit-galaxy', slot: 'outfit', name: 'Áo dải ngân hà', price: 300, color: '#3A3F9E', top: '#B9A6FF', cuff: '#FFE38C', pattern: 'stars' }),
  // Mũ
  r('common', { id: 'cap-blue', slot: 'hat', name: 'Mũ lưỡi trai ngôi sao', price: 80 }),
  r('common', { id: 'beret-red', slot: 'hat', name: 'Mũ nồi họa sĩ', price: 90 }),
  r('rare', { id: 'party-hat', slot: 'hat', name: 'Mũ tiệc sinh nhật', price: 100 }),
  r('rare', { id: 'hat-sleep', slot: 'hat', name: 'Mũ ngủ trăng sao', price: 110 }),
  r('rare', { id: 'chef-hat', slot: 'hat', name: 'Mũ đầu bếp nhí', price: 110 }),
  r('epic', { id: 'leaf-crown', slot: 'hat', name: 'Vòng hoa mùa xuân', price: 150 }),
  r('epic', { id: 'umbrella-hat', slot: 'hat', name: 'Mũ ô cầu vồng', price: 160 }),
  r('epic', { id: 'bunny-ears', slot: 'hat', name: 'Bờm tai thỏ', price: 170 }),
  r('legend', { id: 'wizard-hat', slot: 'hat', name: 'Mũ phù thủy nhí', price: 260 }),
  r('legend', { id: 'crown-paper', slot: 'hat', name: 'Vương miện hoàng gia', price: 280 }),
  // Phụ kiện mặt & tóc
  r('common', { id: 'bow-yellow', slot: 'accessory', name: 'Nơ chấm bi vàng', price: 50 }),
  r('common', { id: 'flower-clip', slot: 'accessory', name: 'Kẹp tóc đôi hoa', price: 60 }),
  r('rare', { id: 'glasses-round', slot: 'accessory', name: 'Kính tròn gọng vàng', price: 90 }),
  r('rare', { id: 'star-clip', slot: 'accessory', name: 'Kẹp tóc ngôi sao', price: 100 }),
  r('epic', { id: 'heart-glasses', slot: 'accessory', name: 'Kính trái tim', price: 150 }),
  r('epic', { id: 'headphones', slot: 'accessory', name: 'Tai nghe giai điệu', price: 170 }),
  r('legend', { id: 'blush-sparkle', slot: 'accessory', name: 'Má hồng lấp lánh', price: 220 }),
  // Khăn & vòng cổ
  r('common', { id: 'apron-scarf', slot: 'neck', name: 'Khăn bandana xanh', price: 70 }),
  r('common', { id: 'scarf-red', slot: 'neck', name: 'Khăn len đỏ', price: 80 }),
  r('rare', { id: 'bowtie', slot: 'neck', name: 'Nơ cổ lịch lãm', price: 100 }),
  r('epic', { id: 'flower-lei', slot: 'neck', name: 'Vòng hoa nhiệt đới', price: 160 }),
  r('legend', { id: 'medal-gold', slot: 'neck', name: 'Huy chương vàng', price: 250 }),
  // Sau lưng
  r('common', { id: 'backpack', slot: 'back', name: 'Ba lô dã ngoại', price: 110 }),
  r('rare', { id: 'teddy-pack', slot: 'back', name: 'Ba lô gấu bông', price: 150 }),
  r('epic', { id: 'hero-cape', slot: 'back', name: 'Áo choàng siêu nhân', price: 200 }),
  r('epic', { id: 'butterfly-wings', slot: 'back', name: 'Cánh bướm pha lê', price: 230 }),
  r('legend', { id: 'rocket-pack', slot: 'back', name: 'Ba lô tên lửa', price: 280 }),
  r('legend', { id: 'angel-wings', slot: 'back', name: 'Đôi cánh thiên thần', price: 320 }),
  // Huy hiệu
  r('common', { id: 'star-badge', slot: 'badge', name: 'Huy hiệu ngôi sao', price: 60 }),
  r('common', { id: 'book-badge', slot: 'badge', name: 'Huy hiệu mọt sách', price: 60 }),
  r('common', { id: 'gloves-badge', slot: 'badge', name: 'Huy hiệu yêu thương', price: 60 }),
  r('common', { id: 'basket', slot: 'badge', name: 'Huy hiệu đi chợ', price: 60 }),
  r('rare', { id: 'heart-badge', slot: 'badge', name: 'Huy hiệu trái tim đỏ', price: 90 }),
  r('epic', { id: 'rainbow-badge', slot: 'badge', name: 'Huy hiệu cầu vồng', price: 130 }),
  // Bối cảnh
  r('common', { id: 'bg-park', slot: 'backdrop', name: 'Công viên', price: 0, scene: 'park', owned: true }),
  r('common', { id: 'bg-school', slot: 'backdrop', name: 'Sân trường', price: 80, scene: 'school' }),
  r('rare', { id: 'bg-garden', slot: 'backdrop', name: 'Đồi hoa', price: 100, scene: 'garden' }),
  r('rare', { id: 'bg-library', slot: 'backdrop', name: 'Thư viện ấm áp', price: 120, scene: 'library' }),
  r('epic', { id: 'bg-sunset', slot: 'backdrop', name: 'Hoàng hôn bên hồ', price: 160, scene: 'park', time: 'evening' }),
  r('epic', { id: 'bg-festival', slot: 'backdrop', name: 'Ngày hội', price: 160, scene: 'festival' }),
  r('legend', { id: 'bg-night', slot: 'backdrop', name: 'Đêm sao', price: 200, scene: 'bedroom', time: 'night' }),
  r('legend', { id: 'bg-lantern', slot: 'backdrop', name: 'Phố đèn lồng', price: 220, scene: 'festival', time: 'night' }),
];

export const SLOT_LABELS = { outfit: 'Trang phục', hat: 'Mũ & bờm', accessory: 'Phụ kiện', neck: 'Khăn & vòng cổ', back: 'Sau lưng', badge: 'Huy hiệu', backdrop: 'Bối cảnh' };
export const ITEM_BY_ID = Object.fromEntries(SHOP_ITEMS.map((i) => [i.id, i]));
export const DEFAULT_EQUIP = { outfit: 'outfit-sky', hat: null, accessory: null, neck: null, back: null, badge: null, backdrop: 'bg-park' };

export const BADGES = [
  { id: 'first-story', name: 'Trang đầu tiên', desc: 'Hoàn thành Micro Story đầu tiên', test: (s) => s.microDone >= 1 },
  { id: 'five-stories', name: 'Người kể chuyện', desc: 'Hoàn thành 5 Micro Story', test: (s) => s.microDone >= 5 },
  { id: 'first-challenge', name: 'Dũng cảm', desc: 'Vượt qua Story Challenge đầu tiên', test: (s) => s.challengesDone >= 1 },
  { id: 'review', name: 'Nhà thông thái', desc: 'Hoàn thành Story Review', test: (s) => s.reviewsDone >= 1 },
  { id: 'streak3', name: 'Đều đặn', desc: 'Học 3 ngày liên tiếp', test: (s) => s.bestStreak >= 3 },
  { id: 'stars15', name: 'Sao sáng', desc: 'Thu thập 15 sao', test: (s) => s.stars >= 15 },
];

export const PLANS = [
  { id: 'free', name: 'Free', monthly: 0, yearly: 0, tagline: 'Trải nghiệm và làm quen với VSign' },
  { id: 'pro', name: 'Pro', monthly: 49000, yearly: 399000, tagline: 'Học trọn vẹn một miền', badge: 'Phổ biến', perks: ['Học toàn bộ nội dung của một miền.', 'Mở khóa đầy đủ Storybook và thử thách.', 'Kiểm tra đến 20 câu và mở toàn bộ trò chơi.', 'Không giới hạn lượt luyện camera local.', 'Theo dõi tiến độ và ôn tập cá nhân hóa.'] },
  { id: 'promax', name: 'Pro Max', monthly: 89000, yearly: 699000, tagline: 'Học và so sánh nhiều miền', badge: 'Gói cao cấp', perks: ['Toàn bộ quyền lợi Pro.', 'Học tất cả các miền VSign hỗ trợ.', 'Lưu tiến độ riêng cho từng miền.', 'So sánh biến thể vùng miền và luyện tập tổng hợp.'] },
];

export const PLAN_TABLE = [
  ['Phạm vi vùng miền', '1 miền', '1 miền', 'Nhiều miền'],
  ['Bài học cơ bản', 'Có giới hạn', 'Đầy đủ', 'Đầy đủ'],
  ['Chủ đề học', 'Một số chủ đề cơ bản', 'Toàn bộ chủ đề', 'Toàn bộ chủ đề'],
  ['Story Challenge', 'Cơ bản', 'Đầy đủ', 'Đầy đủ'],
  ['Số câu mỗi bài kiểm tra', '5 câu', '5–20 câu', '5–20 câu'],
  ['Trò chơi', 'Nối thẻ đồng nghĩa', 'Cả 3 trò chơi', 'Cả 3 trò chơi'],
  ['AI local · chữ/số, theo dõi tay', '20 lượt camera/ngày', 'Không giới hạn', 'Không giới hạn'],
  ['Theo dõi tiến độ', 'Cơ bản', 'Chi tiết', 'Chi tiết'],
  ['Ôn tập cá nhân hóa', 'Cơ bản', 'Có', 'Có'],
  ['So sánh cách ký giữa các miền', 'Không', 'Không', 'Có'],
  ['Chuyển đổi giữa các miền khi học', 'Không', 'Không', 'Có'],
];

export const formatVND = (n) => `${n.toLocaleString('vi-VN')}đ`;
