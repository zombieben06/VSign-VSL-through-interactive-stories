import {MEANINGS,SIGN_NOTES,VIDEOS,topicOf,variantsFor} from './sign-sources.js';
import {QIPEDC_NEW_WORDS} from './qipedc-catalog.js';
import {personalizeTree} from '../lib/hero.js';
/**
 * Vocabulary + SignVideos + PracticeCriteria.
 *
 * QUAN TRỌNG về độ chính xác VSL:
 *  - Prototype KHÔNG tự mô tả hay tự tạo animation cách ký hiệu.
 *  - Video mẫu chính thức được đọc từ public/videos/<miền>/<id>.mp4 (bộ dữ liệu đã kiểm duyệt).
 *  - `expertNote` để trống cho tới khi chuyên gia VSL bổ sung hướng dẫn chuyên môn.
 *  - `verifiedRegions` liệt kê các miền đã có video được xác thực. Rỗng = chưa có dữ liệu.
 */
const raw = [
  // Gia đình
  ['xin-chao', 'Xin chào', 'Lời chào khi gặp ai đó.', 'gia-dinh', 'Bạn vừa gặp cô giáo ở cổng trường vào buổi sáng.'],
  ['cam-on', 'Cảm ơn', 'Bày tỏ lòng biết ơn khi được giúp đỡ hay nhận quà.', 'gia-dinh', 'Bạn được bạn cùng lớp cho mượn bút chì.'],
  ['tam-biet', 'Tạm biệt', 'Lời chào khi chia tay.', 'gia-dinh', 'Giờ tan học, bạn chia tay các bạn để về nhà.'],
  ['bo', 'Bố', 'Người cha trong gia đình.', 'gia-dinh', 'Bạn muốn giới thiệu người đàn ông đang nấu ăn trong bếp là cha mình.'],
  ['me', 'Mẹ', 'Người mẹ trong gia đình.', 'gia-dinh', 'Bạn muốn gọi người mẹ đang tưới cây ngoài vườn.'],
  ['an', 'Ăn', 'Hành động ăn, dùng bữa.', 'gia-dinh', 'Đến giờ trưa, bạn rủ em cùng dùng bữa.'],
  // Trường học
  ['co-giao', 'Cô giáo', 'Người phụ nữ dạy học.', 'truong-hoc', 'Bạn muốn nói về người đang đứng giảng bài trên bục.'],
  ['ban', 'Bạn', 'Người bạn, người cùng trang lứa.', 'truong-hoc', 'Bạn giới thiệu cậu bé ngồi cạnh mình trong lớp.'],
  ['hoc', 'Học', 'Hành động học tập.', 'truong-hoc', 'Mẹ hỏi buổi tối nay bạn sẽ làm gì với sách vở.'],
  ['choi', 'Chơi', 'Vui chơi, tham gia trò chơi.', 'truong-hoc', 'Chuông ra chơi reo, bạn rủ cả nhóm ra sân.'],
  ['xin-loi', 'Xin lỗi', 'Nhận lỗi khi làm điều chưa đúng.', 'truong-hoc', 'Bạn lỡ va vào một bạn khác làm rơi sách.'],
  ['vui', 'Vui', 'Cảm giác vui vẻ, hạnh phúc.', 'truong-hoc', 'Bạn được điểm tốt và muốn kể cảm xúc của mình.'],
  // Bạn bè
  ['ten', 'Tên', 'Tên gọi của một người.', 'ban-be', 'Có bạn mới vào lớp, bạn muốn hỏi bạn ấy được gọi là gì.'],
  ['thich', 'Thích', 'Yêu thích điều gì đó.', 'ban-be', 'Bạn muốn nói mình rất mê môn vẽ.'],
  ['giup-do', 'Giúp đỡ', 'Hỗ trợ người khác.', 'ban-be', 'Một bạn đang bê chồng sách nặng, bạn muốn hỗ trợ.'],
  ['di', 'Đi', 'Di chuyển, đi đến nơi nào đó.', 'ban-be', 'Xe buýt tới rồi, bạn rủ các bạn lên xe.'],
  ['dep', 'Đẹp', 'Có vẻ ngoài dễ nhìn, cuốn hút.', 'ban-be', 'Bạn ngắm cánh đồng hoa và muốn khen.'],
  ['cho-doi', 'Chờ đợi', 'Đợi ai đó hoặc điều gì đó.', 'ban-be', 'Bạn của bạn chưa buộc xong dây giày, bạn bảo cả nhóm dừng lại.'],
  // Chào hỏi
  ['khoe', 'Khỏe', 'Có sức khỏe tốt.', 'chao-hoi', 'Lâu ngày gặp lại bà, bạn muốn hỏi thăm sức khỏe của bà.'],
  ['gap', 'Gặp', 'Gặp gỡ ai đó.', 'chao-hoi', 'Bạn kể rằng hôm qua đã tình cờ thấy thầy giáo cũ.'],
  ['hen-gap-lai', 'Hẹn gặp lại', 'Lời chào chia tay, mong gặp lại.', 'chao-hoi', 'Buổi sinh hoạt kết thúc, bạn muốn nói sẽ còn gặp nhau tuần sau.'],
  ['buoi-sang', 'Buổi sáng', 'Khoảng thời gian đầu ngày.', 'chao-hoi', 'Mặt trời vừa mọc, bạn chào cả nhà.'],
  ['buoi-toi', 'Buổi tối', 'Khoảng thời gian cuối ngày.', 'chao-hoi', 'Bạn hẹn bạn thân gọi video sau bữa cơm, lúc trời đã tối.'],
  ['ngu-ngon', 'Chúc ngủ ngon', 'Lời chúc trước khi đi ngủ.', 'chao-hoi', 'Đã đến giờ lên giường, bạn chào bố mẹ.'],
  // Hoạt động thường ngày
  ['thuc-day', 'Thức dậy', 'Tỉnh giấc sau khi ngủ.', 'hoat-dong', 'Chuông báo thức reo lúc 6 giờ sáng.'],
  ['danh-rang', 'Đánh răng', 'Vệ sinh răng miệng.', 'hoat-dong', 'Sau bữa sáng, mẹ nhắc bạn làm sạch răng.'],
  ['mac-ao', 'Mặc áo', 'Mặc quần áo vào người.', 'hoat-dong', 'Trời trở lạnh, bạn nhắc em khoác thêm đồ.'],
  ['tam', 'Tắm', 'Làm sạch cơ thể bằng nước.', 'hoat-dong', 'Đá bóng về người đầy mồ hôi, bạn cần làm sạch người.'],
  ['doc-sach', 'Đọc sách', 'Đọc một cuốn sách.', 'hoat-dong', 'Bạn ngồi bên cửa sổ, mở cuốn truyện yêu thích.'],
  ['ngu', 'Ngủ', 'Nghỉ ngơi, chìm vào giấc ngủ.', 'hoat-dong', 'Em bé dụi mắt, ngáp liên tục.'],
  // Cảm xúc
  ['ngac-nhien', 'Ngạc nhiên', 'Bất ngờ trước điều không đoán trước.', 'cam-xuc', 'Mở cửa ra, bạn thấy cả lớp tổ chức sinh nhật cho mình.'],
  ['so', 'Sợ', 'Cảm giác lo lắng, hoảng hốt.', 'cam-xuc', 'Trời bỗng có sấm sét rất to.'],
  ['thuong', 'Thương', 'Tình cảm yêu thương.', 'cam-xuc', 'Bạn ôm chú mèo nhỏ và muốn nói tình cảm của mình.'],
  ['buon', 'Buồn', 'Cảm giác không vui.', 'cam-xuc', 'Chuyến dã ngoại bị hủy vì trời mưa.'],
  ['gian', 'Giận', 'Cảm giác bực bội, không hài lòng.', 'cam-xuc', 'Ai đó lấy đồ chơi của bạn mà không hỏi.'],
  ['binh-tinh', 'Bình tĩnh', 'Giữ tâm trạng ổn định.', 'cam-xuc', 'Bạn của bạn đang rất hoảng vì lạc mất mẹ trong siêu thị.'],
  // Đồ ăn & thức uống
  ['com', 'Cơm', 'Món cơm, bữa cơm.', 'do-an', 'Bạn muốn xin thêm một bát món chính trong bữa tối.'],
  ['nuoc', 'Nước', 'Nước uống.', 'do-an', 'Chạy bộ xong, bạn thấy rất khát.'],
  ['trai-cay', 'Trái cây', 'Các loại quả ăn được.', 'do-an', 'Ở chợ, bạn chỉ vào quầy cam, táo, chuối.'],
  ['banh', 'Bánh', 'Các loại bánh.', 'do-an', 'Bạn muốn món ngọt có cắm nến trong tiệc sinh nhật.'],
  ['sua', 'Sữa', 'Sữa để uống.', 'do-an', 'Mỗi sáng, em bé được uống một cốc thức uống màu trắng.'],
  ['ngon', 'Ngon', 'Món ăn có vị hấp dẫn.', 'do-an', 'Bạn nếm món canh bà nấu và muốn khen.'],
  // Giao tiếp xã hội
  ['lam-on', 'Làm ơn', 'Lời đề nghị lịch sự.', 'giao-tiep', 'Bạn muốn nhờ cô thủ thư lấy giúp cuốn sách trên cao.'],
  ['xin-phep', 'Xin phép', 'Hỏi ý kiến trước khi làm gì đó.', 'giao-tiep', 'Bạn muốn ra khỏi lớp một lát trong giờ học.'],
  ['khong-sao', 'Không sao', 'Trấn an rằng mọi việc vẫn ổn.', 'giao-tiep', 'Bạn của bạn xin lỗi vì đến muộn năm phút.'],
  ['chia-se', 'Chia sẻ', 'Cùng dùng, cùng cho nhau.', 'giao-tiep', 'Bạn có hai chiếc bánh và bạn ngồi cạnh không mang theo đồ ăn.'],
  ['cung-nhau', 'Cùng nhau', 'Làm việc gì đó với nhau.', 'giao-tiep', 'Cả nhóm chuẩn bị dọn sạch sân trường.'],
  ['ong','Ông','Người ông trong gia đình.','gia-dinh','Bố của mẹ đang kể chuyện cho bạn.'],
  ['ba','Bà','Người bà trong gia đình.','gia-dinh','Bạn muốn ôm mẹ của bố.'],
  ['ong-noi','Ông nội','Bố của bố.','gia-dinh','Bạn thăm người cha của bố mình.'],
  ['ba-noi','Bà nội','Mẹ của bố.','gia-dinh','Bạn mang hoa tặng mẹ của bố.'],
  ['ong-ngoai','Ông ngoại','Bố của mẹ.','gia-dinh','Người cha của mẹ đang tưới cây.'],
  ['ba-ngoai','Bà ngoại','Mẹ của mẹ.','gia-dinh','Người mẹ của mẹ nấu canh cho bạn.'],
  ['anh-trai','Anh trai','Người con trai lớn tuổi hơn mình trong gia đình.','gia-dinh','Bạn giới thiệu người anh lớn đang đọc sách.'],
  ['chi-gai','Chị gái','Người con gái lớn tuổi hơn mình trong gia đình.','gia-dinh','Bạn muốn giới thiệu chị lớn của mình.'],
  ['em-trai','Em trai','Người em trai trong gia đình.','gia-dinh','Bạn giới thiệu cậu bé nhỏ tuổi hơn mình.'],
  ['em-gai','Em gái','Người em gái trong gia đình.','gia-dinh','Bạn giới thiệu cô em nhỏ đang chơi.'],
  ['an-com','Ăn cơm','Dùng một bữa cơm.','do-an','Mâm cơm đã dọn xong, bạn mời cả nhà.'],
  ['an-uong','Ăn uống','Dùng thức ăn và đồ uống.','do-an','Cả nhóm nghỉ trưa dùng bữa, uống nước.'],
  ['qua-tao','Quả táo','Loại quả táo.','do-an','Bạn chọn một quả táo đỏ trong giỏ.'],
  ['qua-cam','Quả cam','Loại quả có múi, thường có vị chua ngọt.','do-an','Bạn vắt loại quả màu cam lấy nước.'],
  ['qua-chuoi','Quả chuối','Loại quả chuối.','do-an','Bạn muốn xin một quả trong nải chuối.'],
  ['di-hoc','Đi học','Đi đến nơi học tập.','truong-hoc','Sáng nay bạn đeo cặp và tới lớp.'],
  ['hoc-bai','Học bài','Ôn và học nội dung bài.','truong-hoc','Bạn mở sách giáo khoa ôn bài cho ngày mai.'],
  ['ban-than','Bạn thân','Người bạn có quan hệ gần gũi.','ban-be','Bạn có một người bạn rất hiểu mình.'],
  ['chuc-mung','Chúc mừng','Mừng với niềm vui hoặc thành công của người khác.','chao-hoi','Na vừa chiến thắng cuộc thi vẽ.'],
  ['noi-gian','Nổi giận','Trở nên tức giận.','cam-xuc','Bạn bực tức vì đồ chơi bị ném đi.'],
  ['tuc-gian','Tức giận','Trạng thái khó chịu, giận dữ.','cam-xuc','Vi phát hiện tranh của mình bị xé.'],
  ['yeu-thuong','Yêu thương','Quan tâm và có tình cảm với người khác.','cam-xuc','Bạn muốn bày tỏ tình cảm với gia đình.'],
  ['cam-xuc','Cảm xúc','Trạng thái tình cảm của con người.','cam-xuc','Bạn muốn nói về những trạng thái vui buồn của mình.'],
  ['rua-tay','Rửa tay','Làm sạch bàn tay.','hoat-dong','Trước bữa ăn, Vi đến bồn nước.'],
  ['lam-viec','Làm việc','Thực hiện công việc.','hoat-dong','Bố đang thực hiện nhiệm vụ của mình.'],
  ['hom-nay','Hôm nay','Ngày hiện tại.','thoi-gian','Bạn nói về ngày đang diễn ra.'],
  ['hom-qua','Hôm qua','Ngày ngay trước ngày hiện tại.','thoi-gian','Bạn kể chuyện đã làm vào ngày trước.'],
  ['ngay-mai','Ngày mai','Ngày ngay sau ngày hiện tại.','thoi-gian','Bạn hẹn gặp vào ngày kế tiếp.'],
  ['gio','Giờ','Đơn vị thời gian, cũng dùng để chỉ thời điểm.','thoi-gian','Bạn nhìn đồng hồ và hỏi thời điểm.'],
  ['tuan','Tuần','Khoảng thời gian bảy ngày.','thoi-gian','Cô hẹn cả lớp bảy ngày nữa.'],
  ['buoi-chieu','Buổi chiều','Khoảng thời gian sau buổi trưa.','thoi-gian','Tan học, mặt trời đã xế.'],
  ['mau-hong','Màu hồng','Màu hồng.','mau-sac','Na muốn chiếc nơ hồng nhạt.'],
  ['mau-do','Màu đỏ','Màu đỏ.','mau-sac','Chiếc đèn tín hiệu đang sáng màu đỏ.'],
  ['mau-vang','Màu vàng','Màu vàng.','mau-sac','Vi tô mặt trời màu vàng.'],
  ['mau-xanh-la','Màu xanh lá cây','Màu xanh của lá cây.','mau-sac','Vi tô lá cây trong tranh.'],
  ['mau-trang','Màu trắng','Màu trắng.','mau-sac','Mây trắng bồng bềnh.'],
  ['mau-den','Màu đen','Màu đen.','mau-sac','Bạn chọn bút màu đen để viết.'],
  ['mau-xanh-da-troi','Màu xanh da trời','Màu xanh của bầu trời.','mau-sac','Vi nhìn bầu trời trong xanh.'],
  ['mau-tim','Màu tím','Màu tím.','mau-sac','Na tô một bông hoa màu tím.'],
];

/** Một số ký hiệu cần đạt nhiều lượt hơn – ví dụ cấu hình riêng. */
const PASS_OVERRIDES = { 'hen-gap-lai': 3, 'ngu-ngon': 3, 'binh-tinh': 3 };

export const CRITERIA = [
  { id: 'handshape', label: 'Hình dạng tay' },
  { id: 'location', label: 'Vị trí' },
  { id: 'palm', label: 'Hướng lòng bàn tay' },
  { id: 'movement', label: 'Chuyển động' },
  { id: 'expression', label: 'Biểu cảm / phi thủ công' },
];

// Từ bổ sung 4.3: có video QIPEDC chính thức, nghĩa lấy từ phần “Giải nghĩa từ” của QIPEDC.
const extra = QIPEDC_NEW_WORDS.map((w) => [w.id, w.word, MEANINGS[w.id], w.theme, w.situation]);
// Chỉ giữ mục từ có video QIPEDC phát trực tiếp trong ứng dụng (100% có video mẫu và AI chấm theo video).
const ALL_VSL = [...raw, ...extra].map(([id, word, meaning, themeId, situation]) => ({
  id,
  word,
  meaning,
  dictMeaning: MEANINGS[id] || '',
  themeId,
  situation,
  criteria: CRITERIA.map((c) => c.id),
  requiredPasses: PASS_OVERRIDES[id] ?? null,
  kind:'vsl', topic:topicOf(id), notes:SIGN_NOTES[id]||[], videos:VIDEOS[id]||[],
  verifiedRegions: [], // chỉ dùng cho việc kiểm duyệt nội bộ sau này
  expertNote: '',
}));
export const VSL_VOCABULARY = ALL_VSL.filter((v) => v.videos.some((c) => c.type === 'mp4'));
export const REFERENCE_URL=(token)=>`${import.meta.env?.BASE_URL || '/'}legacy-signs/${/^\d$/.test(token)?'number-'+token:token}.png`;
const labels=[...'ABCDEF0123456789'];
const legacy=labels.map(token=>({
  id:'legacy-'+token.toLowerCase(),word:token,meaning:/^\d$/.test(token)?'Mẫu chữ số '+token+' của CNN 3.3':'Mẫu chữ cái '+token+' của CNN 3.3',
  themeId:/^\d$/.test(token)?'gia-dinh':'truong-hoc',kind:'legacy',topic:'symbols',sequence:[token],
  situation:/^\d$/.test(token)?'Vi cần biểu thị số '+token+' theo mẫu luyện nhận diện.':'Vi cần đánh vần chữ '+token+' theo mẫu luyện nhận diện.',
  requiredPasses:2,referenceImage:REFERENCE_URL(token),criteria:[],verifiedRegions:[],
}));
const seq=(id,word,tokens,themeId,situation)=>({id,word,meaning:'Chuỗi ký tự theo thứ tự · mẫu CNN 3.3',themeId,kind:'sequence',topic:'symbols',sequence:tokens.split(''),situation,requiredPasses:tokens.length,criteria:[],verifiedRegions:[]});
export const AI_PRACTICE=[
  ...legacy,
  seq('seq-abc','A · B · C','ABC','truong-hoc','Ba chữ đầu trên bảng chữ cái của cô Hoa.'),
  seq('seq-def','D · E · F','DEF','truong-hoc','Ba chữ ngay sau A, B, C.'),
  seq('seq-bed','B · E · D','BED','truong-hoc','Đánh vần từ tiếng Anh chỉ chiếc giường.'),
  seq('seq-123','1 · 2 · 3','123','gia-dinh','Đếm lần lượt ba món quà đầu tiên.'),
  seq('seq-407','4 · 0 · 7','407','gia-dinh','Mã gồm bốn, không và bảy.'),
  seq('seq-5689','5 · 6 · 8 · 9','5689','gia-dinh','Đánh mã gồm năm, sáu, tám, chín.'),
];
personalizeTree(VSL_VOCABULARY);personalizeTree(AI_PRACTICE);
export const VOCABULARY=[...VSL_VOCABULARY,...AI_PRACTICE];

export const SIGN_BY_ID = Object.fromEntries(VOCABULARY.map((s) => [s.id, s]));
export const getSign = (id) => SIGN_BY_ID[id];

/** Đường dẫn video mẫu theo miền – thay bằng URL CDN/backend khi triển khai thật. */
export const signVideoUrl = (signId, region = 'bac') => variantsFor(signId,region).video?.url || '';
