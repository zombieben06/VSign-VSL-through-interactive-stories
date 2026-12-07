#!/usr/bin/env python3
"""Sinh src/data/qipedc-catalog.js từ danh mục QIPEDC công khai.

Nguồn danh mục: danh sách 4.362 video của https://qipedc.moet.gov.vn/dictionary
(tên mục + mã video W/D, hậu tố B/T/N = Bắc/Trung/Nam) và phần "Giải nghĩa từ"
đã được cộng đồng thu thập lại (scripts/data/qipedc-index.json, qipedc-meta.json).
Ứng dụng chỉ phát trực tiếp video từ máy chủ QIPEDC, không sao chép video.

  python3 scripts/build-qipedc-catalog.py
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = json.loads((ROOT / 'scripts/data/qipedc-index.json').read_text(encoding='utf-8'))
META = json.loads((ROOT / 'scripts/data/qipedc-meta.json').read_text(encoding='utf-8'))

# id ứng dụng → tên mục QIPEDC trùng từ (cùng một ký hiệu).
EXACT = {
    'xin-chao': 'chào', 'tam-biet': 'tạm biệt', 'bo': 'bố', 'co-giao': 'cô giáo', 'ban': 'bạn',
    'choi': 'chơi', 'xin-loi': 'xin lỗi', 'giup-do': 'giúp đỡ', 'di': 'đi', 'buoi-sang': 'buổi sáng',
    'buoi-toi': 'buổi tối', 'danh-rang': 'đánh răng', 'doc-sach': 'đọc sách', 'ngac-nhien': 'ngạc nhiên',
    'com': 'cơm', 'sua': 'sữa', 'chia-se': 'chia sẻ', 'di-hoc': 'đi học', 'tuan': 'tuần', 'mau-do': 'màu đỏ',
    'mau-xanh-da-troi': 'màu xanh da trời', 'mau-xanh-la': 'màu xanh lá cây', 'mau-trang': 'màu trắng',
    'mau-den': 'màu đen', 'qua-tao': 'quả táo', 'qua-chuoi': 'quả chuối', 'qua-cam': 'quả cam',
    'an-uong': 'ăn uống', 'ong-noi': 'ông nội', 'ong-ngoai': 'ông ngoại', 'em-trai': 'em trai',
    'em-gai': 'em gái', 'noi-gian': 'nổi giận', 'rua-tay': 'rửa tay', 'lam-viec': 'làm việc',
    'buoi-chieu': 'buổi chiều', 'chuc-mung': 'chúc mừng',
    # Mục QIPEDC ghi rõ “giống/như” → cùng ký hiệu.
    'me': 'má (giống: mẹ)', 'dep': 'đẹp đẽ (như đẹp)',
}
# id → mục QIPEDC gần nghĩa nhất (khác chữ). Giao diện ghi rõ “Video mục …”.
RELATED = {
    'vui': 'vui mừng', 'thich': 'thích thú', 'cho-doi': 'đợi', 'gap': 'gặp gỡ', 'khoe': 'sức khỏe',
    'ngu': 'giấc ngủ', 'ngu-ngon': 'ngon giấc', 'thuong': 'thương yêu', 'yeu-thuong': 'thương yêu',
    'gian': 'giận dỗi', 'tuc-gian': 'giận dữ', 'so': 'lo sợ', 'mac-ao': 'mặc quần áo', 'ten': 'tên là gì?',
    'ngon': 'ngon miệng', 'gio': 'mấy giờ?', 'cung-nhau': 'cùng / với (giới từ)', 'hen-gap-lai': 'hẹn',
    'anh-trai': 'anh hai, anh cả', 'chi-gai': 'chị', 'hoc': 'học tập', 'hoc-bai': 'học tập',
    'trai-cay': 'quả', 'ban-than': 'thân thiết', 'buon': 'buồn thảm', 'ong': 'ông bà', 'ba': 'ông bà',
}
# Từ mới bổ sung vào từ điển: (id, từ, mục QIPEDC, chủ đề truyện, nhóm từ điển, tình huống, nghĩa dự phòng)
NEW = [
    ('buoi-trua', 'Buổi trưa', 'buổi trưa', 'thoi-gian', 'time', 'Mặt trời lên cao, cả nhà nghỉ ăn trưa.', 'Khoảng thời gian giữa ngày.'),
    ('chieu-toi', 'Chiều tối', 'chiều tối', 'thoi-gian', 'time', 'Đèn đường vừa bật, bạn trên đường về nhà.', 'Khoảng thời gian cuối chiều, đầu tối.'),
    ('ban-ngay', 'Ban ngày', 'ban ngày', 'thoi-gian', 'time', 'Trời sáng rõ, bạn ra sân chơi.', 'Khoảng thời gian trời sáng trong một ngày.'),
    ('mau-cam', 'Màu cam', 'màu cam', 'mau-sac', 'color', 'Bạn tô quả cam trong tranh.', 'Màu giống màu vỏ quả cam chín.'),
    ('mau-nau', 'Màu nâu', 'màu nâu', 'mau-sac', 'color', 'Bạn tô chú gấu bông.', 'Màu giống màu đất, màu gỗ.'),
    ('chai-nuoc', 'Chai nước', 'chai nước', 'do-an', 'food', 'Trời nắng, bạn thấy khát.', 'Chai đựng nước uống.'),
    ('qua', 'Quà', 'quà', 'do-an', 'object', 'Bạn nhận được một hộp có nơ xinh.', 'Vật tặng cho người khác.'),
    ('sach', 'Sách', 'sách', 'truong-hoc', 'school', 'Bạn chọn một cuốn trên giá thư viện.', 'Quyển gồm nhiều trang giấy in chữ.'),
    ('thong-cam', 'Thông cảm', 'thông cảm', 'giao-tiep', 'feeling', 'Bạn của bạn đến muộn vì kẹt xe.', 'Hiểu và chia sẻ với hoàn cảnh của người khác.'),
    ('rua-mat', 'Rửa mặt', 'rửa mặt', 'hoat-dong', 'action', 'Vừa thức dậy, bạn ra bồn nước.', 'Làm sạch mặt bằng nước.'),
    ('thay-giao', 'Thầy giáo', 'thầy giáo', 'truong-hoc', 'school', 'Người dạy môn thể dục bước vào sân.', 'Người đàn ông làm nghề dạy học.'),
    ('lop', 'Lớp', 'lớp', 'truong-hoc', 'school', 'Bạn chỉ vào phòng học của mình.', 'Lớp học.'),
    ('vao-lop', 'Vào lớp', 'vào lớp', 'truong-hoc', 'school', 'Trống vừa đánh, cả trường xếp hàng.', 'Bắt đầu giờ học.'),
    ('san-truong', 'Sân trường', 'sân trường', 'truong-hoc', 'school', 'Giờ ra chơi, cả lớp ùa ra ngoài.', 'Khoảng sân rộng trong trường học.'),
    ('cap-sach', 'Cặp sách', 'cặp sách', 'truong-hoc', 'school', 'Bạn chuẩn bị sách vở để đi học.', 'Túi, cặp đựng sách vở.'),
    ('but', 'Bút', 'bút', 'truong-hoc', 'school', 'Bạn cần thứ để viết bài.', 'Đồ dùng để viết.'),
    ('cham-hoc', 'Chăm học', 'chăm học', 'truong-hoc', 'school', 'Ngày nào bạn cũng ôn bài đầy đủ.', 'Siêng năng học tập.'),
    ('hoc-gioi', 'Học giỏi', 'học giỏi', 'truong-hoc', 'school', 'Bạn được cô khen trước lớp.', 'Có kết quả học tập tốt.'),
    ('do-choi', 'Đồ chơi', 'đồ chơi', 'ban-be', 'object', 'Bạn mang chiếc ô tô nhỏ tới lớp.', 'Vật dùng để chơi.'),
    ('tro-choi', 'Trò chơi', 'trò chơi', 'ban-be', 'action', 'Cả nhóm bàn nên chơi gì.', 'Hoạt động vui chơi có luật.'),
    ('bup-be', 'Búp bê', 'búp bê', 'ban-be', 'object', 'Em gái ôm món đồ chơi hình em bé.', 'Đồ chơi hình người.'),
    ('cau-truot', 'Cầu trượt', 'cầu trượt', 'ban-be', 'object', 'Ở công viên có một máng trượt dài.', 'Đồ chơi để trượt từ trên cao xuống.'),
    ('da-bong', 'Đá bóng', 'đá bóng', 'ban-be', 'action', 'Chiều nào các bạn cũng ra sân với quả bóng.', 'Chơi bóng bằng chân.'),
    ('chay', 'Chạy', 'chạy', 'hoat-dong', 'action', 'Sắp muộn học, bạn phải nhanh chân.', 'Di chuyển nhanh bằng chân.'),
    ('boi', 'Bơi', 'bơi', 'hoat-dong', 'action', 'Mùa hè bạn xuống hồ bơi.', 'Di chuyển trong nước.'),
    ('mua', 'Múa', 'múa', 'hoat-dong', 'action', 'Bạn biểu diễn trong ngày hội.', 'Chuyển động cơ thể theo nhịp điệu.'),
    ('ban-chai-danh-rang', 'Bàn chải đánh răng', 'bàn chải đánh răng', 'hoat-dong', 'object', 'Bạn lấy đồ để làm sạch răng.', 'Bàn chải dùng để chải răng.'),
    ('khan-mat', 'Khăn mặt', 'khăn mặt', 'hoat-dong', 'object', 'Rửa mặt xong, bạn lau khô.', 'Khăn dùng để lau mặt.'),
    ('bo-me', 'Bố mẹ', 'bố mẹ', 'gia-dinh', 'family', 'Bạn giới thiệu hai người đã sinh ra mình.', 'Cha và mẹ.'),
    ('ong-ba', 'Ông bà', 'ông bà', 'gia-dinh', 'family', 'Cuối tuần bạn về thăm quê.', 'Ông và bà.'),
    ('anh-chi-em', 'Anh chị em', 'anh chị em', 'gia-dinh', 'family', 'Bạn kể về những người cùng nhà.', 'Anh, chị và em trong gia đình.'),
    ('nhan', 'Nhận', 'nhận', 'giao-tiep', 'action', 'Bác thủ thư đưa cho bạn cuốn sách vừa mượn.', 'Lấy, cầm lấy cái được trao cho mình.'),
    ('tha-thu', 'Tha thứ', 'tha thứ', 'cam-xuc', 'feeling', 'Bạn của bạn đã biết lỗi và xin lỗi bạn.', 'Bỏ qua lỗi lầm cho người khác.'),
    ('kinh-trong', 'Kính trọng', 'kính trọng', 'giao-tiep', 'feeling', 'Bạn cúi chào thầy hiệu trưởng.', 'Tôn trọng và quý mến người trên.'),
    ('le-phep', 'Lễ phép', 'lễ phép', 'giao-tiep', 'feeling', 'Bạn khoanh tay chào người lớn.', 'Có thái độ kính trọng với người lớn.'),
    ('chao-mung', 'Chào mừng', 'chào mừng', 'chao-hoi', 'greeting', 'Lớp đón một bạn mới.', 'Đón chào với niềm vui.'),
    ('hoan-ho', 'Hoan hô', 'hoan hô', 'chao-hoi', 'greeting', 'Đội của bạn vừa ghi bàn.', 'Reo lên để khen ngợi, cổ vũ.'),
    ('vo-tay', 'Vỗ tay', 'vỗ tay', 'chao-hoi', 'greeting', 'Bạn khen tiết mục văn nghệ.', 'Đập hai lòng bàn tay vào nhau.'),
    ('de-thuong', 'Dễ thương', 'dễ thương', 'cam-xuc', 'feeling', 'Bạn nhìn thấy một chú mèo con.', 'Có vẻ đáng yêu.'),
    ('dung-cam', 'Dũng cảm', 'dũng cảm', 'cam-xuc', 'feeling', 'Bạn dám lên bảng trả lời.', 'Không sợ khó khăn, nguy hiểm.'),
    ('than-thien', 'Thân thiện', 'thân thiện', 'cam-xuc', 'feeling', 'Bạn mới luôn mỉm cười với mọi người.', 'Tử tế, dễ gần.'),
    ('gioi', 'Giỏi', 'giỏi', 'cam-xuc', 'feeling', 'Bạn giải được bài toán khó.', 'Có khả năng làm tốt.'),
    ('banh-mi', 'Bánh mì', 'bánh mì', 'do-an', 'food', 'Bữa sáng của bạn là một ổ bánh nóng giòn.', 'Bánh làm từ bột mì nướng.'),
    ('qua-chanh', 'Quả chanh', 'quả chanh', 'do-an', 'food', 'Mẹ vắt quả chua làm nước uống.', 'Quả có vị chua.'),
    ('qua-buoi', 'Quả bưởi', 'quả bưởi', 'do-an', 'food', 'Tết Trung thu có quả to tròn, nhiều múi.', 'Quả to, nhiều múi.'),
    ('keo', 'Kẹo', 'kẹo', 'do-an', 'food', 'Bạn được thưởng món ngọt nhỏ.', 'Món ăn ngọt nhỏ.'),
    ('trung', 'Trứng', 'trứng', 'do-an', 'food', 'Bà rán món ăn cho bữa sáng.', 'Trứng gà, trứng vịt.'),
    ('rau', 'Rau', 'rau', 'do-an', 'food', 'Mẹ nhắc ăn thêm món màu xanh.', 'Cây, lá dùng làm thức ăn.'),
    ('coc', 'Cốc', 'cốc', 'do-an', 'object', 'Bạn rót nước để uống.', 'Đồ dùng để uống.'),
    ('bat', 'Bát', 'bát', 'do-an', 'object', 'Bạn xới cơm cho bà.', 'Đồ dùng để đựng cơm, canh.'),
    ('dua', 'Đũa', 'đũa', 'do-an', 'object', 'Bạn chuẩn bị đồ gắp thức ăn cho cả nhà.', 'Đồ dùng để gắp thức ăn.'),
    ('thia', 'Thìa', 'thìa', 'do-an', 'object', 'Em bé cần đồ để xúc cháo.', 'Đồ dùng để xúc thức ăn.'),
    ('hoa', 'Hoa', 'hoa', 'thien-nhien', 'nature', 'Trong vườn có những bông nhiều màu.', 'Bộ phận đẹp, có màu của cây.'),
    ('la-cay', 'Lá cây', 'lá cây', 'thien-nhien', 'nature', 'Gió thổi bay những chiếc lá vàng.', 'Lá của cây.'),
    ('may', 'Mây', 'mây', 'thien-nhien', 'nature', 'Trên trời có những đám trắng bồng bềnh.', 'Đám hơi nước trên bầu trời.'),
    ('trang', 'Trăng', 'trăng', 'thien-nhien', 'nature', 'Đêm Trung thu, trời sáng vằng vặc.', 'Mặt trăng.'),
    ('sao', 'Sao', 'sao', 'thien-nhien', 'nature', 'Bầu trời đêm lấp lánh.', 'Ngôi sao trên trời.'),
    ('con-meo', 'Con mèo', 'con mèo', 'thien-nhien', 'nature', 'Một chú mèo con chui ra từ bụi hoa.', 'Con vật nuôi kêu meo meo.'),
    ('con-cho', 'Con chó', 'con chó', 'thien-nhien', 'nature', 'Chú cún vẫy đuôi chào bạn.', 'Con vật nuôi trông nhà.'),
    ('cong-vien', 'Công viên', 'công viên', 'thien-nhien', 'nature', 'Cuối tuần cả nhà đi dạo.', 'Nơi có cây xanh để vui chơi, nghỉ ngơi.'),
    ('xe-dap', 'Xe đạp', 'xe đạp', 'thien-nhien', 'object', 'Bạn đạp xe tới trường.', 'Xe hai bánh đạp bằng chân.'),
    ('o-to', 'Ô tô', 'ô tô', 'thien-nhien', 'object', 'Cả nhà đi về quê bằng xe bốn bánh.', 'Xe có động cơ, nhiều chỗ ngồi.'),
    ('den-do', 'Đèn đỏ', 'đèn đỏ', 'thien-nhien', 'object', 'Bạn dừng lại ở ngã tư.', 'Tín hiệu giao thông báo dừng lại.'),
]

REGION = {'B': 'bac', 'T': 'trung', 'N': 'nam'}


def codes(label):
    found = INDEX.get(label)
    if not found:
        raise SystemExit(f'Không có mục QIPEDC: {label}')
    return sorted(found, key=lambda c: ('BTN'.find(c[-1]) if c[-1] in 'BTN' else 9, c))


def meaning(cs):
    for c in cs:
        d = (META.get(c) or {}).get('desc', '').strip()
        if d:
            return re.sub(r'\s+', ' ', d.replace('naỳ', 'này'))
    return ''


out = {'exact': {}, 'related': {}, 'meaning': {}, 'words': []}
for i, label in EXACT.items():
    cs = codes(label); out['exact'][i] = {'label': label, 'codes': cs}
    if meaning(cs): out['meaning'][i] = meaning(cs)
for i, label in RELATED.items():
    cs = codes(label); out['related'][i] = {'label': label, 'codes': cs}
for i, word, label, theme, topic, situation, fallback in NEW:
    cs = codes(label)
    out['exact'][i] = {'label': label, 'codes': cs}
    out['meaning'][i] = meaning(cs) or fallback
    out['words'].append({'id': i, 'word': word, 'theme': theme, 'topic': topic, 'situation': situation})

js = ('// Tự sinh bởi scripts/build-qipedc-catalog.py – không sửa tay.\n'
      '// Nguồn: danh mục video công khai QIPEDC (Bộ GD&ĐT). Video phát trực tiếp từ qipedc.moet.gov.vn.\n'
      f"export const QIPEDC_EXACT={json.dumps(out['exact'], ensure_ascii=False)};\n"
      f"export const QIPEDC_RELATED={json.dumps(out['related'], ensure_ascii=False)};\n"
      f"export const QIPEDC_MEANING={json.dumps(out['meaning'], ensure_ascii=False)};\n"
      f"export const QIPEDC_NEW_WORDS={json.dumps(out['words'], ensure_ascii=False)};\n")
(ROOT / 'src/data/qipedc-catalog.js').write_text(js, encoding='utf-8')
n = sum(len(v['codes']) for v in out['exact'].values()) + sum(len(v['codes']) for v in out['related'].values())
print(f"exact {len(out['exact'])} · related {len(out['related'])} · new words {len(NEW)} · video files {n}")
