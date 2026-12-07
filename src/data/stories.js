/**
 * Stories + StoryScenes + LearningTasks + Challenges + Reviews.
 * Mỗi cảnh: { bg, time, cast[], mascot{pose,mood}, text, sign?, prompt? }
 *  - sign: ký hiệu mục tiêu → câu chuyện tạm dừng để học & luyện.
 * Cảnh "sign-review" cuối truyện chiếu lại các ký hiệu theo thứ tự đã gặp.
 */
import { personalizeTree } from '../lib/hero.js';

const micro = (o) => ({ kind: 'micro', ...o, signs: o.scenes.filter((s) => s.sign).map((s) => s.sign) });

export const MICRO_STORIES = [
  micro({
    id: 'mot-ngay-o-nha', themeId: 'gia-dinh', title: 'Một ngày ở nhà', cover: 'home-out',
    description: 'Vi đi học về, gặp bố mẹ và đón ông bà tới chơi.',
    reward: { item: 'flower-clip' },
    scenes: [
      { bg: 'home-out', time: 'day', cast: [], mascot: { pose: 'present', mood: 'happy' }, text: 'Tan học rồi! Vi tung tăng về nhà, trong cặp là bức tranh vẽ cả gia đình.' },
      { bg: 'home-in', time: 'day', cast: ['bo', 'me'], mascot: { pose: 'idle', mood: 'happy' }, text: 'Vừa mở cửa, bố mẹ đã mỉm cười chào Vi.', sign: 'xin-chao', prompt: 'Vi muốn chào lại bố mẹ. Cùng Vi thực hiện ký hiệu “Xin chào” nhé!' },
      { bg: 'home-in', time: 'day', cast: ['ong', 'ba'], mascot: { pose: 'present', mood: 'surprised' }, text: 'Ding dong! Ông bà tới thăm và tặng Vi một chiếc kẹp tóc hình bông hoa. Vi khoanh tay, đón quà bằng hai tay.', sign: 'le-phep', prompt: 'Vi thật “Lễ phép” khi nhận quà của ông bà. Cùng thực hiện ký hiệu nhé!' },
      { bg: 'home-out', time: 'evening', cast: ['ong', 'ba'], mascot: { pose: 'idle', mood: 'encourage' }, text: 'Chiều muộn, Vi theo ông bà ra tận cổng.', sign: 'tam-biet', prompt: 'Ông bà chuẩn bị về. Hãy giúp Vi nói “Tạm biệt”.' },
      { type: 'sign-review', bg: 'home-in', time: 'evening' },
    ],
  }),
  micro({
    id: 'bua-com-gia-dinh', themeId: 'gia-dinh', title: 'Bữa cơm gia đình', cover: 'dining',
    description: 'Mùi canh thơm lừng, Vi đi gọi cả nhà vào ăn.',
    reward: { item: 'apron-scarf' },
    scenes: [
      { bg: 'dining', time: 'evening', cast: [], mascot: { pose: 'think', mood: 'thinking' }, text: 'Nồi canh chua đã sôi. Vi được giao nhiệm vụ gọi mọi người vào bàn.' },
      { bg: 'home-in', time: 'evening', cast: ['bo'], mascot: { pose: 'present', mood: 'happy' }, text: 'Bố đang sửa chiếc đèn bàn ở phòng khách.', sign: 'bo', prompt: 'Vi gọi “Bố” trước tiên. Ký hiệu “Bố” thế nào nhỉ?' },
      { bg: 'garden', time: 'evening', cast: ['me'], mascot: { pose: 'present', mood: 'happy' }, text: 'Mẹ vẫn đang tưới mấy chậu hoa ngoài hiên.', sign: 'me', prompt: 'Tiếp theo là “Mẹ”. Cùng thực hành nhé!' },
      { bg: 'dining', time: 'evening', cast: ['bo', 'me'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Cả nhà đã ngồi quanh mâm cơm nóng hổi.', sign: 'an-uong', prompt: 'Vi mời cả nhà cùng “Ăn uống” thật ngon miệng.' },
      { type: 'sign-review', bg: 'dining', time: 'evening' },
    ],
  }),
  micro({
    id: 'buoi-hoc-dau-tien', themeId: 'truong-hoc', title: 'Buổi học đầu tiên', cover: 'school',
    description: 'Ngày đầu tới lớp mới, Vi làm quen cô giáo và bạn bè.',
    reward: { item: 'cap-blue' },
    scenes: [
      { bg: 'school', time: 'day', cast: [], mascot: { pose: 'idle', mood: 'surprised' }, text: 'Sân trường rộng quá! Vi hơi hồi hộp trong ngày đầu tiên.' },
      { bg: 'classroom', time: 'day', cast: ['cogiao'], mascot: { pose: 'present', mood: 'happy' }, text: 'Cô Hoa đón Vi ở cửa lớp với nụ cười hiền.', sign: 'co-giao', prompt: 'Vi muốn giới thiệu với mẹ đây là “Cô giáo” của mình.' },
      { bg: 'classroom', time: 'day', cast: ['bin'], mascot: { pose: 'present', mood: 'happy' }, text: 'Cậu bé ngồi cạnh chìa ra một hộp bút màu.', sign: 'ban', prompt: 'Đây là “Bạn” mới của Vi. Cùng ký hiệu nào!' },
      { bg: 'classroom', time: 'day', cast: ['cogiao', 'bin'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Cô mở sách, cả lớp sẵn sàng cho bài đầu tiên.', sign: 'di-hoc', prompt: 'Vi khoe với mẹ: hôm nay mình “Đi học” thật vui!' },
      { type: 'sign-review', bg: 'school', time: 'day' },
    ],
  }),
  micro({
    id: 'gio-ra-choi', themeId: 'truong-hoc', title: 'Giờ ra chơi', cover: 'park',
    description: 'Tiếng trống vang lên, cả lớp ùa ra sân.',
    reward: { item: 'star-badge' },
    scenes: [
      { bg: 'school', time: 'day', cast: ['bin', 'na'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Tùng tùng tùng! Giờ ra chơi đến rồi.', sign: 'choi', prompt: 'Vi rủ Bin và Na cùng “Chơi”.' },
      { bg: 'park', time: 'day', cast: ['na'], castMoods: { na: 'sad' }, mascot: { pose: 'sad', mood: 'sad' }, text: 'Đang chạy, Vi lỡ va vào Na làm rơi quả bóng.', sign: 'xin-loi', prompt: 'Vi cần nói “Xin lỗi” với Na.' },
      { bg: 'park', time: 'day', cast: ['bin', 'na'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Na cười xòa rồi chuyền bóng lại. Cả nhóm cười vang.', sign: 'vui', prompt: 'Vi thấy thật “Vui”!' },
      { type: 'sign-review', bg: 'park', time: 'day' },
    ],
  }),
  micro({
    id: 'nguoi-ban-moi', themeId: 'ban-be', title: 'Những người bạn mới', cover: 'park',
    description: 'Trong công viên, Vi gặp Na – cô bạn mê vẽ tranh.',
    reward: { item: 'glasses-round' },
    scenes: [
      { bg: 'park', time: 'day', cast: ['na'], mascot: { pose: 'think', mood: 'thinking' }, text: 'Một cô bé đang ngồi vẽ bên hồ. Vi muốn làm quen.', sign: 'ten', prompt: 'Vi hỏi “Tên” của bạn ấy.' },
      { bg: 'park', time: 'day', cast: ['na'], mascot: { pose: 'present', mood: 'happy' }, text: 'Cô bé tên là Na. Na khoe bức tranh những chú vịt.', sign: 'thich', prompt: 'Vi rất “Thích” bức tranh này!' },
      { bg: 'park', time: 'day', cast: ['na'], mascot: { pose: 'idle', mood: 'encourage' }, text: 'Gió thổi bay mấy tờ giấy vẽ của Na.', sign: 'giup-do', prompt: 'Vi chạy tới “Giúp đỡ” Na nhặt lại.' },
      { type: 'sign-review', bg: 'park', time: 'day' },
    ],
  }),
  micro({
    id: 'chuyen-di-ky-thu', themeId: 'ban-be', title: 'Chuyến đi kỳ thú', cover: 'road',
    description: 'Cả nhóm lên xe buýt vàng tới đồi hoa.',
    reward: { item: 'backpack' },
    scenes: [
      { bg: 'road', time: 'day', cast: ['bin'], mascot: { pose: 'idle', mood: 'encourage' }, text: 'Bin vẫn đang loay hoay buộc dây giày.', sign: 'cho-doi', prompt: 'Vi bảo cả nhóm “Chờ đợi” Bin một chút.' },
      { bg: 'road', time: 'day', cast: ['bin', 'na'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Xe buýt vàng đã tới bến!', sign: 'di', prompt: 'Vi rủ mọi người “Đi” nào!' },
      { bg: 'garden', time: 'day', cast: ['bin', 'na'], mascot: { pose: 'present', mood: 'surprised' }, text: 'Đồi hoa trải dài tới tận chân trời.', sign: 'dep', prompt: 'Cảnh thật “Đẹp”!' },
      { type: 'sign-review', bg: 'garden', time: 'day' },
    ],
  }),
  micro({
    id: 'gap-hang-xom', themeId: 'chao-hoi', title: 'Gặp cô hàng xóm', cover: 'street',
    description: 'Trên đường đi chợ, Vi gặp lại cô Lan.',
    reward: { item: 'bow-yellow' },
    scenes: [
      { bg: 'street', time: 'day', cast: ['lan'], mascot: { pose: 'present', mood: 'happy' }, text: 'Cô Lan hàng xóm vừa đi du lịch xa về.', sign: 'khoe', prompt: 'Vi hỏi thăm cô có “Khỏe” không.' },
      { bg: 'street', time: 'day', cast: ['lan'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Cô Lan kể đã mong được gặp Vi từ lâu.', sign: 'gap', prompt: 'Vi cũng rất vui được “Gặp” cô!' },
      { bg: 'street', time: 'evening', cast: ['lan'], mascot: { pose: 'idle', mood: 'encourage' }, text: 'Trời đã muộn, hai cô cháu phải chia tay.', sign: 'hen-gap-lai', prompt: 'Vi nói “Hẹn gặp lại” cô Lan.' },
      { type: 'sign-review', bg: 'street', time: 'evening' },
    ],
  }),
  micro({
    id: 'loi-chuc-trong-ngay', themeId: 'chao-hoi', title: 'Lời chúc trong ngày', cover: 'bedroom',
    description: 'Từ sáng sớm tới tối muộn, Vi gửi lời chúc tới cả nhà.',
    reward: { item: 'crown-paper' },
    scenes: [
      { bg: 'bedroom', time: 'day', cast: [], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Nắng sớm chiếu qua cửa sổ.', sign: 'buoi-sang', prompt: 'Vi chào “Buổi sáng” cả nhà.' },
      { bg: 'home-in', time: 'night', cast: ['bo', 'me'], mascot: { pose: 'present', mood: 'happy' }, text: 'Sau bữa cơm, cả nhà quây quần xem ảnh cũ.', sign: 'buoi-toi', prompt: 'Một “Buổi tối” thật ấm áp.' },
      { bg: 'bedroom', time: 'night', cast: ['me'], mascot: { pose: 'idle', mood: 'happy' }, text: 'Mẹ đắp chăn cho Vi.', sign: 'ngu-ngon', prompt: 'Vi “Chúc ngủ ngon” mẹ.' },
      { type: 'sign-review', bg: 'bedroom', time: 'night' },
    ],
  }),
  micro({
    id: 'buoi-sang-ban-ron', themeId: 'hoat-dong', title: 'Buổi sáng bận rộn', cover: 'bedroom',
    description: 'Chuông reo! Vi cần chuẩn bị thật nhanh.',
    reward: { item: 'scarf-red' },
    scenes: [
      { bg: 'bedroom', time: 'day', cast: [], mascot: { pose: 'cheer', mood: 'surprised' }, text: 'Reng reng! Đồng hồ chỉ 6 giờ, Vi bật dậy chạy ra bồn nước.', sign: 'rua-mat', prompt: 'Việc đầu tiên mỗi sáng: “Rửa mặt” cho tỉnh táo!' },
      { bg: 'home-in', time: 'day', cast: ['me'], mascot: { pose: 'present', mood: 'happy' }, text: 'Mẹ nhắc Vi vệ sinh răng miệng.', sign: 'danh-rang', prompt: 'Vi đi “Đánh răng”.' },
      { bg: 'bedroom', time: 'day', cast: ['em'], mascot: { pose: 'idle', mood: 'encourage' }, text: 'Trời se lạnh, bé Su vẫn mặc áo cộc.', sign: 'mac-ao', prompt: 'Vi nhắc Su “Mặc áo” ấm.' },
      { type: 'sign-review', bg: 'bedroom', time: 'day' },
    ],
  }),
  micro({
    id: 'buoi-toi-yen-binh', themeId: 'hoat-dong', title: 'Buổi tối yên bình', cover: 'home-in',
    description: 'Đá bóng về, Vi tắm rửa rồi đọc truyện cho em.',
    reward: { item: 'hat-sleep' },
    scenes: [
      { bg: 'home-in', time: 'evening', cast: ['me'], mascot: { pose: 'sad', mood: 'sad' }, text: 'Đá bóng về, tay Vi lấm lem bùn đất.', sign: 'rua-tay', prompt: 'Trước khi chạm vào đồ ăn, Vi phải “Rửa tay” thật sạch.' },
      { bg: 'bedroom', time: 'night', cast: ['em'], mascot: { pose: 'present', mood: 'happy' }, text: 'Bé Su mang tới cuốn truyện về chú cá voi.', sign: 'doc-sach', prompt: 'Hai chị em cùng “Đọc sách”.' },
      { bg: 'bedroom', time: 'night', cast: ['em'], mascot: { pose: 'idle', mood: 'happy' }, text: 'Su ngáp dài, mắt díp lại.', sign: 'ngu', prompt: 'Đến giờ “Ngủ” rồi.' },
      { type: 'sign-review', bg: 'bedroom', time: 'night' },
    ],
  }),
  micro({
    id: 'khu-vuon-bi-mat', themeId: 'cam-xuc', title: 'Khu vườn bí mật', cover: 'garden',
    description: 'Sau bụi hồng có một bí mật nhỏ đang chờ Vi.',
    reward: { item: 'leaf-crown' },
    scenes: [
      { bg: 'garden', time: 'day', cast: [], mascot: { pose: 'cheer', mood: 'surprised' }, text: 'Một chú mèo con trắng muốt chui ra từ bụi hồng!', sign: 'ngac-nhien', prompt: 'Vi vô cùng “Ngạc nhiên”.' },
      { bg: 'garden', time: 'evening', cast: [], mascot: { pose: 'sad', mood: 'sad' }, text: 'Đoàng! Tiếng sấm làm mèo con run rẩy.', sign: 'so', prompt: 'Mèo con đang “Sợ”.' },
      { bg: 'garden', time: 'evening', cast: [], mascot: { pose: 'present', mood: 'happy' }, text: 'Vi ôm mèo con vào lòng vỗ về.', sign: 'thuong', prompt: 'Vi rất “Thương” chú mèo.' },
      { type: 'sign-review', bg: 'garden', time: 'evening' },
    ],
  }),
  micro({
    id: 'ngay-mua', themeId: 'cam-xuc', title: 'Ngày mưa', cover: 'home-in',
    description: 'Chuyến dã ngoại bị hủy, nhưng ngày mưa vẫn có điều hay.',
    reward: { item: 'umbrella-hat' },
    scenes: [
      { bg: 'home-in', time: 'evening', cast: ['bin'], castMoods: { bin: 'sad' }, mascot: { pose: 'sad', mood: 'sad' }, text: 'Mưa to quá, chuyến dã ngoại bị hủy.', sign: 'buon', prompt: 'Vi thấy “Buồn”.' },
      { bg: 'home-in', time: 'evening', cast: ['bin'], mascot: { pose: 'think', mood: 'thinking' }, text: 'Bin giành lấy tờ giấy vẽ của Vi.', sign: 'gian', prompt: 'Vi hơi “Giận” Bin.' },
      { bg: 'home-in', time: 'evening', cast: ['bin'], castMoods: { bin: 'sad' }, mascot: { pose: 'idle', mood: 'encourage' }, text: 'Bin cúi đầu xin lỗi vì đã giành giấy vẽ. Hai bạn quyết định cùng vẽ chung.', sign: 'tha-thu', prompt: 'Vi mỉm cười “Tha thứ” cho Bin.' },
      { type: 'sign-review', bg: 'home-in', time: 'evening' },
    ],
  }),
  micro({
    id: 'chuyen-di-cho', themeId: 'do-an', title: 'Chuyến đi chợ', cover: 'market',
    description: 'Vi theo bà đi chợ sáng.',
    reward: { item: 'basket' },
    scenes: [
      { bg: 'market', time: 'day', cast: ['ba'], mascot: { pose: 'present', mood: 'happy' }, text: 'Quầy hoa quả đầy cam, táo và chuối. Những quả táo đỏ mọng nhất!', sign: 'qua-tao', prompt: 'Vi muốn mua “Quả táo”.' },
      { bg: 'market', time: 'day', cast: ['ba'], mascot: { pose: 'sad', mood: 'thinking' }, text: 'Trời nắng gắt, Vi thấy khát khô cổ.', sign: 'chai-nuoc', prompt: 'Vi xin bà một “Chai nước”.' },
      { bg: 'dining', time: 'day', cast: ['ba'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Về nhà, bà nấu nồi cơm thơm phức.', sign: 'com', prompt: 'Vi mời bà ăn “Cơm”.' },
      { type: 'sign-review', bg: 'market', time: 'day' },
    ],
  }),
  micro({
    id: 'tiec-sinh-nhat', themeId: 'do-an', title: 'Tiệc sinh nhật', cover: 'party',
    description: 'Sinh nhật Na – có bánh kem và rất nhiều bóng bay.',
    reward: { item: 'party-hat' },
    scenes: [
      { bg: 'party', time: 'day', cast: ['na', 'bin'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Na và Bin ôm tới một hộp thắt nơ hồng thật to.', sign: 'qua', prompt: 'Vi reo lên: “Quà” của mình đây sao?' },
      { bg: 'party', time: 'day', cast: ['em'], mascot: { pose: 'present', mood: 'happy' }, text: 'Bé Su đòi uống thức uống màu trắng.', sign: 'sua', prompt: 'Su muốn uống “Sữa”.' },
      { bg: 'party', time: 'day', cast: ['na'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Vi nếm thử miếng bánh đầu tiên.', sign: 'ngon', prompt: 'Bánh thật “Ngon”!' },
      { type: 'sign-review', bg: 'party', time: 'day' },
    ],
  }),
  micro({
    id: 'o-thu-vien', themeId: 'giao-tiep', title: 'Ở thư viện', cover: 'library',
    description: 'Vi tìm cuốn sách về các vì sao.',
    reward: { item: 'book-badge' },
    scenes: [
      { bg: 'library', time: 'day', cast: ['thuthu'], mascot: { pose: 'think', mood: 'thinking' }, text: 'Cuốn truyện về những vì sao nằm trên kệ cao nhất.', sign: 'sach', prompt: 'Vi chỉ cho bác thủ thư cuốn “Sách” mình cần.' },
      { bg: 'library', time: 'day', cast: ['thuthu'], mascot: { pose: 'present', mood: 'happy' }, text: 'Bác thủ thư lấy cuốn sách xuống và trao cho Vi.', sign: 'nhan', prompt: 'Vi lễ phép “Nhận” sách bằng hai tay.' },
      { bg: 'library', time: 'day', cast: ['bin'], castMoods: { bin: 'sad' }, mascot: { pose: 'idle', mood: 'encourage' }, text: 'Bin tới muộn vì xe đạp bị tuột xích, cậu rối rít xin lỗi.', sign: 'thong-cam', prompt: 'Vi mỉm cười “Thông cảm” với Bin.' },
      { type: 'sign-review', bg: 'library', time: 'day' },
    ],
  }),
  micro({
    id: 'ngay-tinh-nguyen', themeId: 'giao-tiep', title: 'Ngày tình nguyện', cover: 'school',
    description: 'Cả lớp cùng dọn dẹp sân trường.',
    reward: { item: 'gloves-badge' },
    scenes: [
      { bg: 'school', time: 'day', cast: ['bin', 'na'], mascot: { pose: 'cheer', mood: 'celebrate' }, text: 'Sân trường đầy lá vàng sau cơn gió.', sign: 'cung-nhau', prompt: 'Cả lớp “Cùng nhau” dọn dẹp.' },
      { bg: 'school', time: 'day', cast: ['cogiao'], mascot: { pose: 'present', mood: 'encourage' }, text: 'Cô Hoa đang bê thùng rác nặng.', sign: 'giup-do', prompt: 'Vi chạy tới “Giúp đỡ” cô.' },
      { bg: 'park', time: 'day', cast: ['na'], mascot: { pose: 'present', mood: 'happy' }, text: 'Giờ nghỉ, Na quên mang đồ ăn.', sign: 'chia-se', prompt: 'Vi “Chia sẻ” bánh với Na.' },
      { type: 'sign-review', bg: 'park', time: 'day' },
    ],
  }),
  micro({
    id:'lich-cua-vi',themeId:'thoi-gian',title:'Một ngày của Vi',cover:'home-in',
    description:'Từ ban ngày rực nắng tới chiều tối lên đèn, Vi kể lại một ngày thật vui.',reward:{item:'book-badge'},
    scenes:[
      {bg:'park',time:'day',cast:['bin'],mascot:{pose:'present',mood:'happy'},text:'Trời trong xanh, nắng vàng trải khắp sân chơi.',sign:'ban-ngay',prompt:'Vi kể với Bin: “Ban ngày” là lúc mình thích chạy nhảy nhất!'},
      {bg:'dining',time:'day',cast:['me'],mascot:{pose:'think',mood:'thinking'},text:'Mặt trời lên cao, bụng Vi bắt đầu réo ùng ục.',sign:'buoi-trua',prompt:'Đã tới “Buổi trưa”, Vi chạy về ăn cơm cùng mẹ.'},
      {bg:'street',time:'evening',cast:['na'],mascot:{pose:'cheer',mood:'happy'},text:'Đèn đường vừa bật, Na vẫy tay chào Vi trên đường về.',sign:'chieu-toi',prompt:'Trời đã “Chiều tối”, hai bạn hẹn mai gặp lại.'},
      {type:'sign-review',bg:'dining',time:'day'},
    ],
  }),
  micro({
    id:'dong-ho-nang',themeId:'thoi-gian',title:'Một vòng đồng hồ',cover:'street',
    description:'Theo chân ánh nắng qua buổi chiều, giờ hẹn và một tuần.',reward:{item:'hat-sleep'},
    scenes:[
      {bg:'school',time:'evening',cast:['cogiao'],mascot:{pose:'present',mood:'happy'},text:'Mặt trời xế, các bạn chuẩn bị ra về.',sign:'buoi-chieu',prompt:'Giờ đã là “Buổi chiều”.'},
      {bg:'home-in',time:'evening',cast:['bo'],mascot:{pose:'think',mood:'thinking'},text:'Vi nhìn chiếc đồng hồ vì muốn biết lúc nào có bữa tối.',sign:'gio',prompt:'Học từ “Giờ” trong tình huống này.'},
      {bg:'home-out',time:'day',cast:['me'],mascot:{pose:'cheer',mood:'happy'},text:'Mẹ hẹn tuần sau cả nhà cùng đi dã ngoại.',sign:'tuan',prompt:'Cùng học ký hiệu “Tuần”.'},
      {type:'sign-review',bg:'home-out',time:'day'},
    ],
  }),
  micro({
    id:'hop-but-mau',themeId:'mau-sac',title:'Hộp bút màu của Na',cover:'classroom',
    description:'Nâu, đỏ, cam – ba màu ấm áp cho bức tranh mùa thu.',reward:{item:'bow-yellow'},
    scenes:[
      {bg:'classroom',time:'day',cast:['na'],mascot:{pose:'present',mood:'happy'},text:'Na muốn tô chú gấu bông ôm hũ mật.',sign:'mau-nau',prompt:'Chú gấu có bộ lông “Màu nâu” ấm áp.'},
      {bg:'garden',time:'day',cast:['na'],mascot:{pose:'cheer',mood:'happy'},text:'Bông hoa đỏ nở trong nắng.',sign:'mau-do',prompt:'Học “Màu đỏ”.'},
      {bg:'park',time:'day',cast:['bin'],mascot:{pose:'present',mood:'surprised'},text:'Vi vẽ thêm một giỏ cam chín mọng.',sign:'mau-cam',prompt:'Những quả cam có “Màu cam” tươi rói.'},
      {type:'sign-review',bg:'classroom',time:'day'},
    ],
  }),
  micro({
    id:'buc-tranh-bau-troi',themeId:'mau-sac',title:'Bức tranh bầu trời',cover:'park',
    description:'Pha màu để hoàn thiện bức tranh tặng cô Hoa.',reward:{item:'flower-clip'},
    scenes:[
      {bg:'garden',time:'day',cast:['na'],mascot:{pose:'present',mood:'happy'},text:'Cả nhóm bắt đầu từ những tán cây xanh.',sign:'mau-xanh-la',prompt:'Chọn “Màu xanh lá cây”.'},
      {bg:'park',time:'day',cast:['bin'],mascot:{pose:'cheer',mood:'happy'},text:'Vi tô phần bầu trời xanh trong veo.',sign:'mau-xanh-da-troi',prompt:'Học “Màu xanh da trời”.'},
      {bg:'garden',time:'day',cast:['na'],mascot:{pose:'present',mood:'happy'},text:'Cô Hoa thích những đám mây trắng.',sign:'mau-trang',prompt:'Cùng ký hiệu “Màu trắng”.'},
      {type:'sign-review',bg:'classroom',time:'day'},
    ],
  }),
];

/** Story Challenge – mỗi chủ đề một thử thách dài hơn, dùng ký hiệu của các Micro Story trong chủ đề. */
export const CHALLENGES = [
  { themeId: 'gia-dinh', title: 'Ngày Chủ nhật của cả nhà', bg: 'park', intro: 'Cả nhà Vi đi dã ngoại. Hãy giúp Vi giao tiếp suốt chuyến đi!' },
  { themeId: 'truong-hoc', title: 'Hội thao của lớp', bg: 'school', intro: 'Ngày hội thể thao bắt đầu. Vi cần nhớ thật nhiều ký hiệu!' },
  { themeId: 'ban-be', title: 'Chuyến cắm trại', bg: 'garden', intro: 'Nhóm bạn dựng lều trên đồi hoa.' },
  { themeId: 'chao-hoi', title: 'Một ngày ở khu phố', bg: 'street', intro: 'Vi đi một vòng khu phố, gặp gỡ mọi người.' },
  { themeId: 'hoat-dong', title: 'Kỳ nghỉ ở nhà bà', bg: 'bedroom', intro: 'Một ngày trọn vẹn ở nhà bà ngoại.' },
  { themeId: 'cam-xuc', title: 'Buổi diễn kịch', bg: 'classroom', intro: 'Vi đóng vai nhân vật có thật nhiều cảm xúc.' },
  { themeId: 'do-an', title: 'Đầu bếp nhí', bg: 'dining', intro: 'Cuộc thi nấu ăn nhí bắt đầu!' },
  { themeId: 'giao-tiep', title: 'Hội chợ sách', bg: 'library', intro: 'Hội chợ sách đông vui, cần thật lịch sự.' },
  { themeId: 'thoi-gian', title: 'Hẹn bạn ngày mai', bg: 'park', intro: 'Vi cần ghi lại những lịch hẹn đúng ngày và thời điểm.' },
  { themeId: 'mau-sac', title: 'Triển lãm tranh', bg: 'classroom', intro: 'Cùng Vi tìm màu phù hợp cho từng bức tranh nhé!' },
].map((c) => ({ ...c, kind: 'challenge', id: `thu-thach-${c.themeId}` }));

/** Story Review – bối cảnh mới, trộn nhiều chủ đề. */
export const REVIEW = {
  id: 'ngay-hoi-giao-luu',
  kind: 'review',
  title: 'Ngày hội giao lưu',
  bg: 'festival',
  intro: 'Ghé ba gian của ngày hội để nhận diện động tác, tìm hai video cùng ký hiệu và chọn cách giao tiếp phù hợp.',
};

personalizeTree(MICRO_STORIES);
personalizeTree(CHALLENGES);
personalizeTree(REVIEW);

export const STORY_BY_ID = Object.fromEntries(MICRO_STORIES.map((s) => [s.id, s]));
export const CHALLENGE_BY_ID = Object.fromEntries(CHALLENGES.map((c) => [c.id, c]));
export const storiesOfTheme = (themeId) => MICRO_STORIES.filter((s) => s.themeId === themeId);
export const challengeOfTheme = (themeId) => CHALLENGES.find((c) => c.themeId === themeId);
export const storiesWithSign = (signId) => MICRO_STORIES.filter((s) => s.signs.includes(signId));
export const signsOfTheme = (themeId) => [...new Set(storiesOfTheme(themeId).flatMap((s) => s.signs))];
