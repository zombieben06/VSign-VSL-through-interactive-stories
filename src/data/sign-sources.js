/**
 * Factual, concise paraphrases of public sign references. Unknown fields stay
 * null. A regional video and a textual reference may be different recordings;
 * display both provenances rather than asserting that they match.
 */
import {QIPEDC_EXACT,QIPEDC_RELATED,QIPEDC_MEANING,QIPEDC_NEW_WORDS} from './qipedc-catalog.js';
export const QIPEDC='https://qipedc.moet.gov.vn/dictionary';
export const NATIONAL='https://congbao.chinhphu.vn/van-ban/thong-tu-so-17-2020-tt-bgddt-31603.htm';
const PARTS=[
  'https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2020/6/31603/31697-1-2020671-67217-2020-tt-bgddt.pdf',
  'https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2020/6/31603/31700-1-2020673-67417-2020-tt-bgddt.pdf',
];
const td=(locale,slug,handshape,location,palm,movement,expression=null,zone='chest')=>({
  locale, source:'Từ điển NNKH Việt Nam',url:'https://tudienngonngukyhieu.com/tu-ngu/'+slug,
  region:['Hà Nội','Hải Phòng'].includes(locale)?'bac':['Huế','Đà Nẵng'].includes(locale)?'trung':['Bình Dương','Cần Thơ','TP.HCM'].includes(locale)?'nam':'other',
  handshape,location,palm,movement,expression,zone,
});
const std=(part,page,handshape,location,palm,movement,expression=null,zone='chest',note=null)=>({
  locale:'Chuẩn quốc gia (2020)',source:`TT 17/2020/TT-BGDĐT · Công báo tr. ${page}`,url:PARTS[part-1]+'#page='+ (part===1?page-44:page),region:'common',
  handshape,location,palm,movement,expression,zone,note,
});
const BD='Bình Dương', HP='Hải Phòng', CT='Cần Thơ', HN='Hà Nội', HUE='Huế', LD='Lâm Đồng', HCM='TP.HCM';

export const SIGN_NOTES={
  ngu:[td(BD,'ngu-1774','Bàn tay phải áp lên má','Má phải','Áp lòng bàn tay vào má','Áp tay vào má, đầu nghiêng sang phải','Mắt nhắm','cheek')],
  'xin-chao':[
    std(1,70,'Tay phải duỗi, các ngón khép','Bên phải ngang mặt','Ra ngoài','Vẫy sang hai bên 2 lần',null,'face','Mục “chào” trong chuẩn quốc gia.'),
    td(BD,'chao-2470','Tay phải giơ lên','Ngang đầu bên phải','Ra trước','Vẫy nhẹ 2 lần',null,'face'),
    td(HP,'chao-2472','Tay phải khép','Chếch trên trán',null,'Đặt tay lên trán',null,'forehead'),
  ],
  'cam-on':[
    std(1,66,'Tay phải chụm ngón rồi xòe','Trước miệng','Ban đầu hướng vào; kết thúc ngửa','Đưa tay ra trước và đồng thời xòe',null,'mouth'),
    td(LD,'cam-on-2424','Tay phải chụm đầu ngón','Trước miệng','Ngửa ở cuối động tác','Từ từ mở tay hướng ra trước',null,'mouth'),
    td(BD,'cam-on-2427','Tay phải khép','Trước miệng','Hướng về miệng','Đưa tay về phía trước','Hơi cúi đầu','mouth'),
  ],
  'tam-biet':[td(BD,'tam-biet-3235','Giơ tay phải','Phía trước, tay nâng cao','Ra trước','Vẫy qua lại',null,'face')],
  bo:[std(1,60,'Tay phải dạng chữ b (bảng chữ VSL)','Đầu ngón sát cằm','Về phía người ký','Chạm đầu ngón vào cằm',null,'chin')],
  me:[
    std(2,21,'Tay phải duỗi khép, đầu ngón chỉ lên','Má phải','Sang trái','Đưa bàn tay sát má phải',null,'cheek'),
    td(BD,'me-685','Tay phải khép','Má phải','Áp lòng tay vào má','Áp bàn tay vào má',null,'cheek'),
  ],
  ban:[std(1,56,'Hai tay khum, trái trên phải','Trước ngực','Hướng vào nhau','Đặt hai bàn tay vào vị trí mô tả')],
  'hoc-bai':[std(2,10,'Hai tay duỗi, ngón khép và hướng lên','Hai tay sát nhau trước ngực','Về phía người','Hai tay đồng thời xoay một vòng ngược chiều kim đồng hồ')],
  'xin-loi':[
    td(BD,'xin-loi-4249','Hai tay chắp, sau đó hai tay duỗi khép','Trước thân, tay phải trên lòng trái','Chắp rồi trái ngửa, phải úp','Nhích tay chắp; tay phải vuốt ra ngoài'),
    td(CT,'xin-loi-3018','Tay phải lần lượt dạng chữ X và L','Theo mẫu chữ cái',null,'Chuyển từ X sang L','Gật đầu'),
    td(LD,'xin-loi-3019','Hai tay chắp','Trước ngực rồi ngang bụng','Tay phải úp ở cuối','Trái giữ nguyên, phải phất xuống'),
  ],
  vui:[
    td(HCM,'vui-4495','Hai tay xòe, ngón chỉ lên','Gần thái dương, rộng ngang vai','Hai lòng tay hướng vào nhau','Lắc bàn tay','Cười tươi','face'),
    td(CT,'vui-4236','Hai tay xòe rộng','Ngang ngực','Ban đầu úp, xoay lên','Lật cổ tay rồi vẫy hướng lên'),
  ],
  thich:[td(BD,'thich-4175','Các ngón tay phải chạm cổ','Cổ',null,'Vuốt nhẹ 2 lần',null,'neck')],
  'giup-do':[
    td(LD,'giup-do-2664','Tay trái gập, tay phải duỗi khép','Cánh tay trái ngang ngực; khuỷu trái','Tay trái úp','Dùng lòng tay phải vỗ khuỷu trái hai lần'),
    td(BD,'giup-do-2665','Tay trái gập khuỷu, tay phải đặt lên khuỷu trái','Trước thân, khuỷu trái','Trái hướng vào thân; phải áp khuỷu','Vỗ 2 lần'),
  ],
  dep:[td(BD,'dep-3897','Tay phải duỗi khép','Má phải','Áp mặt lòng vào má','Vuốt xuống','Biểu cảm phù hợp','cheek')],
  'cho-doi':[td(HN,'cho-doi-2519','Hai bàn tay xòe','Tay trái trên vai phải, tay phải ở trên tay trái','Hướng xuống','Hạ trái, đẩy phải ra trước',null,'shoulder')],
  khoe:[td(BD,'khoe-4011','Tay phải nắm','Khuỷu tay phải gập',null,'Gồng cánh tay',null,'shoulder')],
  gap:[
    td(HN,'gap-2639','Hai nắm tay, ngón trỏ vươn thẳng lên','Từ ngang vai đến giữa ngực',null,'Kéo hai tay vào giữa, nắm tay chạm nhau'),
    td(HCM,'gap-4271','Hai tay cấu hình chữ D','Hai bên, hướng về giữa',null,'Hai gốc ngón trỏ gặp nhau'),
    td(BD,'gap-2640','Hai tay nắm, duỗi ngón trỏ','Hai bên tới giữa ngực',null,'Hai đầu ngón trỏ chạm nhau'),
  ],
  'buoi-sang':[
    std(1,61,'Hai tay nắm rồi mở xòe','Bắt chéo trước ngực','Hướng ra ngoài','Đưa chéo lên trên, mở các ngón'),
    td(HN,'buoi-sang-890','Tay trái ngang, phải ngoài tay trái','Trước ngực','Tay trái hướng vào thân','Phải hất từ dưới lên và sang phải'),
    td(HUE,'buoi-sang-892','Chữ B rồi hai bàn tay khép','Trước mặt','Ra trước','Tách hai tay sang hai bên',null,'face'),
    td(CT,'buoi-sang-889','Hai tay dạng chữ S','Từ dưới lên, bắt chéo trước mặt',null,'Tách hai tay về hai phía',null,'face'),
  ],
  'buoi-toi':[
    td(HP,'buoi-toi-897','Chữ B; sau đó mở rồi chụm ngón',null,null,'Chụm dần các ngón'),
    td(HUE,'buoi-toi-896','Chữ B rồi hai tay khép','Từ hai bên đến trước mặt','Về phía mặt','Đưa hai tay vào chạm nhau',null,'face'),
    td(CT,'buoi-toi-894','Hai tay giơ rồi chụm các ngón','Cao hơn vai đến trước mặt','Hai lòng bàn tay hướng nhau','Đưa vào, cổ tay bắt chéo',null,'face'),
  ],
  'thuc-day':[std(2,50,'Ngón cái và trỏ phải chạm nhau, các ngón còn lại nắm','Trước mắt phải','Sang trái','Tách ngón cái và trỏ','Nhắm rồi mở mắt','face')],
  'mac-ao':[std(2,20,'Hai tay nắm','Trước hai vai','Hướng vào thân','Hai tay đi theo cung tròn vào gần nhau giữa ngực',null,'shoulder')],
  'ngac-nhien':[std(2,26,'Hai tay khum','Song song trước hai mắt','Về phía người ký','Cùng đẩy hai tay ra trước',null,'face')],
  buon:[
    std(1,61,'Tay phải nắm','Sát ngực','Vào trong','Xoay một vòng thuận chiều kim đồng hồ','Nét mặt buồn'),
    td(HP,'buon-3817',null,'Hai tay trước ngực','Vào người',null,'Đầu nghiêng, mặt buồn'),
    td(LD,'buon-3818','Tay phải nắm, cái hướng lên','Giữa ngực',null,'Xoa hai vòng','Nét mặt buồn'),
  ],
  'noi-gian':[std(2,32,'Hai tay khum xòe','Trước bụng đến ngang vai','Hướng vào người','Nâng đồng thời hai tay lên vai')],
  'binh-tinh':[
    td(HCM,'binh-tinh-7184','Dạng chữ B','Trước ngực đến ngang bụng trên','Úp xuống','Hạ nhẹ 2 lần'),
    td(HCM,'binh-tinh-4284','Tay phải duỗi khép','Trên ngực đến bụng','Vào người','Vuốt xuống nhẹ','Vẻ đang kiềm chế'),
  ],
  com:[
    td(HP,'com-3357','Tay phải dạng chữ C, rồi duỗi ngón','Về phía miệng',null,'Xoay một vòng, đưa lên miệng',null,'mouth'),
    td(HUE,'com-3358','Tay phải khép, đầu ngón hơi chụm','Trước cổ, đầu ngón hướng xuống',null,'Hất vào miệng 2 lần',null,'mouth'),
    td(BD,'com-3359',null,'Trước miệng','Về miệng','Cử động ngón tay',null,'mouth'),
  ],
  nuoc:[std(2,32,'Tay phải khum xòe','Trước ngực','Ngửa','Đưa sang hai bên hai lần')],
  ngon:[td(HCM,'ngon-3410','Tay trái co út và áp út; trỏ và giữa giữ thẳng, cái chỉ lên','Ngay miệng',null,'Quẹt tay sang trái',null,'mouth')],
  'xin-phep':[
    td(BD,'xin-phep-4250','Hai tay chắp; sau đó đưa tay phải ra','Trước thân','Tay phải hướng sang trái sau khi chắp','Nhích nhẹ; đưa tay phải từ trái sang phải'),
    td(CT,'xin-phep-3020',null,'Khoanh tay trước ngực',null,'Khoanh tay','Cúi đầu'),
  ],
  'khong-sao':[td(HCM,'khong-sao-4002','Hai tay xòe','Trước ngực','Về phía ngực','Hai tay ra vào ngược chiều 2 lần, chạm các đầu ngón')],
  'chia-se':[td(HCM,'chia-se-4310','Hai bàn tay thẳng khép, chéo nhau','Tay trái trước ngực; tay phải trên lòng trái','Trái ngửa, phải hơi sang trái','Tay phải nhấc hạ như cắt nhẹ trong lòng trái nhiều lần','Cúi nhẹ đầu, biểu cảm đồng cảm')],
  'an-com':[
    td(HP,'an-com-2301','Tay trái khép; phải nắm với trỏ và giữa duỗi','Trái ngang ngực; phải từ lòng trái lên miệng','Trái ngửa, ngón tay phải chĩa xuống','Gấp hai ngón, đưa lên miệng 2 lần',null,'mouth'),
    td(HUE,'an-com-2302','Trái khép; phải hơi chụm','Trước ngực đến miệng','Trái ngửa','Chạm đầu ngón vào lòng trái rồi đưa tay phải lên miệng 2 lần',null,'mouth'),
    td(CT,'an-com-2300','Tay phải xòe','Trước miệng',null,'Lần lượt các đầu ngón chạm môi',null,'mouth'),
  ],
  'di-hoc':[
    td(CT,'di-hoc-3099','Phải nắm, trỏ và giữa chĩa xuống; đổi chữ H','Tiến về trước, sau đó trán phải',null,'Hai ngón tạo bước đi, rồi đặt chữ H lên trán',null,'forehead'),
    td(BD,'di-hoc-3101','Tay phải nắm, trỏ chỉ xuống, rồi chụm ngón','Trước thân đến trán giữa',null,'Hất trỏ ra trước, sau đó đặt đầu ngón lên trán',null,'forehead'),
  ],
  'hom-nay':[
    td(HN,'hom-nay-925','Hai tay duỗi khép song song mặt đất',null,'Úp rồi ngửa','Lật cả hai bàn tay ngửa lên'),
    td(HCM,'hom-nay-926','Hai tay khép, dựng đứng','Trên vai, trước mặt, rồi hạ ra trước','Ngửa ở tư thế cuối','Bắt chéo trước mặt; tách ra hai bên rồi hạ xuống',null,'face'),
    td(HP,'hom-nay-927','Hai tay khép','Trước ngực','Ngửa','Hạ nhẹ hai tay'),
  ],
  'hom-qua':[
    td(HN,'hom-qua-932','Hai tay úp; phải đổi nắm với cái duỗi lên','Trước người tới sau vai','Trái giữ úp','Nhấn hai tay xuống; tay phải hất qua sau vai',null,'shoulder'),
    td(HCM,'hom-qua-934','Hai tay khép dựng đứng','Cao hơn vai, bắt chéo trước mặt','Không nêu rõ','Hạ phải và phất trái ra sau vai trái',null,'shoulder'),
    td(HP,'hom-qua-933','Hai tay khép rồi phải nắm, cái duỗi','Trước ngực tới phía sau vai phải','Ngửa ở đầu','Hạ hai tay; đẩy phải qua vai',null,'shoulder'),
  ],
  'ngay-mai':[
    td(HN,'ngay-mai-997','Tay phải nắm, trỏ chỉ lên; sau đó khép','Từ trái sang phải, rồi cạnh má phải',null,'Vẽ cung từ trái sang phải; kéo tay khép từ gần thái dương ra ngoài',null,'cheek'),
    td(BD,'ngay-mai-999','Tay trái gập ngang; tay phải nâng lên','Trước ngực rồi cao trước mặt','Trái hướng vào người','Phải đi từ dưới qua tay trái và lên chếch sang phải',null,'face'),
  ],
  gio:[std(2,2,'Trái nắm, phải dạng chữ đ','Trước ngực, trỏ phải ở cổ tay trái','Cả hai tay hướng xuống','Chạm ngón trỏ vào cổ tay trái',null,'wrist')],
  'mau-hong':[
    td(HP,'mau-hong-435','Chữ M rồi chữ H bằng tay phải','Ngực trái đến phải; sau đó má phải','M ban đầu hướng vào người','Đưa M sang phải, ngón hướng xuống; đặt H ở má và xoay 1 vòng',null,'cheek'),
    td(BD,'mau-hong-300','Nắm tay phải, duỗi ngón trỏ lên','Giữa miệng',null,'Kéo ngón trỏ xuống',null,'mouth'),
  ],
  'mau-do':[td(BD,'mau-do-298','Nắm tay phải, trỏ chỉ lên','Sống mũi',null,'Kéo ngón trỏ xuống',null,'nose')],
  'mau-vang':[
    td(HN,'mau-vang-334','Tay phải dạng chữ V',null,null,'Lắc về phía phải'),
    td(BD,'mau-vang-335','Nắm tay phải, ngón út duỗi',null,null,'Đẩy chéo sang phải'),
  ],
  'mau-trang':[
    td(HP,'mau-trang-313','Chữ M; sau đó nắm tay, ngón trỏ và giữa duỗi','Ngực trái sang phải; bắp tay trái','M hướng vào người ở đầu','Quét M ngang ngực, đổi hướng ngón xuống; quẹt hai ngón lên bắp tay'),
    td(BD,'mau-trang-329','Các ngón tay phải chạm cằm','Cằm','Úp xuống','Hất tay ra ngoài một lần',null,'chin'),
  ],
  'mau-den':[
    td(BD,'mau-den-296','Nắm tay phải, ngón trỏ duỗi','Chân mày phải',null,'Quẹt dọc đường chân mày',null,'face'),
    td(BD,'mau-den-297','Tay phải hơi nắm, trỏ và giữa duỗi','Tóc','Úp xuống','Vuốt xuống',null,'forehead'),
  ],
  'mau-xanh-da-troi':[td(LD,'mau-xanh-da-troi-314','Trái khép; phải dùng trỏ và giữa, rồi xòe','Lòng tay trái, thái dương phải, và phía trên đầu','Trái ngửa; phải úp ở đầu, ra trước ở cuối','Lướt trỏ/giữa khỏi lòng trái; nhích ngón khi cái ở thái dương; kéo tay qua đầu từ trái sang phải','Mắt nhìn theo tay','forehead')],
  'qua-tao':[td(HP,'qua-tao-2029','Trái xòe cong, phải chạm cái và trỏ','Trước người, lòng tay trái','Trái ngửa','Đặt đầu ngón cái/trỏ phải vào lòng trái rồi kéo ra')],
  'qua-cam':[std(2,34,'Tay phải khum','Trước ngực','Úp','Chụm các ngón tay')],
  'ban-than':[std(1,57,'Hai tay nắm, ngón cái choãi','Đặt sát trước ngực','Hướng vào nhau','Hai tay dịch từ trong ra ngoài 3 lần')],
};

const suffix={B:'bac',T:'trung',N:'nam'};
const label={bac:'Miền Bắc',trung:'Miền Trung',nam:'Miền Nam',common:'Không ghi vùng'};
const toClip=(id,code,related)=>{
  const region=suffix[code.at(-1)]||'common';
  return{region,locale:label[region],code,type:'mp4',url:'https://qipedc.moet.gov.vn/videos/'+code+'.mp4',source:'QIPEDC · Bộ GD&ĐT',sourceUrl:QIPEDC,
    note:related?`Video mục “${related}” (gần nghĩa)`:id==='xin-chao'?'Mục “chào”':null,related:!!related,quizSafe:!related};
};
const qipedc=Object.fromEntries([
  ...Object.entries(QIPEDC_EXACT).map(([id,{codes,label:l}])=>[id,codes.map(c=>toClip(id,c,null)).map(v=>/[(（]giống|như /.test(l)?{...v,note:`Mục “${l}”`}:v)]),
  ...Object.entries(QIPEDC_RELATED).filter(([id])=>!QIPEDC_EXACT[id]).map(([id,{codes,label:l}])=>[id,codes.map(c=>toClip(id,c,l))]),
]);
export const MEANINGS=QIPEDC_MEANING;
/**
 * Video Vimeo nhúng chính thức từ trang mục từ của Từ điển NNKH Việt Nam (tudienngonngukyhieu.com).
 * [vimeoId, địa phương, slug trang nguồn]. Địa phương được ghi đúng theo nguồn, không tự gán vùng khác.
 */
const TD_CLIPS={
 'cam-on':[['661109343','Lâm Đồng','cam-on-2424']],
 me:[['661690158','Bình Dương','me-685']],
 an:[['657527257','Bình Dương','an-2320']],
 vui:[['658373202','TP.HCM','vui-4495'],['658373142','Cần Thơ','vui-4236']],
 thich:[['661547190','Bình Dương','thich-4175']],
 dep:[['662231279','Bình Dương','dep-3897']],
 'cho-doi':[['663681100','Hà Nội','cho-doi-2519']],
 khoe:[['661718408','Bình Dương','khoe-4011']],
 gap:[['661751075','Hà Nội','gap-2639'],['661751126','TP.HCM','gap-4271']],
 buon:[['661122205','Hải Phòng','buon-3817']],
 'binh-tinh':[['707097775','TP.HCM','binh-tinh-7184']],
 banh:[['661098291','Huế','banh-3279']],
 'xin-phep':[['658384434','Bình Dương','xin-phep-4250']],
 'khong-sao':[['661718874','TP.HCM','khong-sao-4002']],
 'hom-nay':[['661756005','Hà Nội','hom-nay-925']],
 'hom-qua':[['661756185','Hà Nội','hom-qua-932']],
 'ngay-mai':[['661717781','Hà Nội','ngay-mai-997']],
 'buoi-chieu':[['661112891','Huế','buoi-chieu-886']],
 'mau-hong':[['661689278','Hải Phòng','mau-hong-435'],['661689266','Bình Dương','mau-hong-300']],
 'mau-vang':[['661689474','Hà Nội','mau-vang-334']],
 ngu:[['661718463','Bình Dương','ngu-1774']],
};
const regionOfLocale=(l)=>['Hà Nội','Hải Phòng'].includes(l)?'bac':['Huế','Đà Nẵng','Lâm Đồng'].includes(l)?'trung':['Bình Dương','Cần Thơ','TP.HCM'].includes(l)?'nam':'common';
const tudien=Object.fromEntries(Object.entries(TD_CLIPS).map(([id,list])=>[id,list.map(([vid,locale,slug])=>({
  // Video Vimeo của từ điển bị giới hạn tên miền nhúng → hiển thị dạng liên kết tới trang gốc.
  region:regionOfLocale(locale),locale,type:'link',vimeo:vid,url:'https://tudienngonngukyhieu.com/tu-ngu/'+slug,source:'Từ điển NNKH Việt Nam',sourceUrl:'https://tudienngonngukyhieu.com/tu-ngu/'+slug,quizSafe:false,
}))]));
export const VIDEOS=Object.fromEntries([...new Set([...Object.keys(qipedc),...Object.keys(tudien)])].map(id=>[id,[...(qipedc[id]||[]),...(tudien[id]||[])]]));
export function variantsFor(id,region='bac'){
  const notes=SIGN_NOTES[id]||[],clips=VIDEOS[id]||[];
  const regional=notes.filter(n=>n.region===region);
  const standard=notes.find(n=>n.region==='common');
  const local=regional[0]||standard||notes[0]||null;
  const playable=clips.filter(v=>v.type!=='link');
  const exact=playable.find(v=>v.region===region)||playable.find(v=>v.region==='common');
  const any=exact||playable[0]||null;
  return {notes:regional.length?regional:local?[local]:[],note:local,video:any?{...any,otherRegion:!exact}:null,
    otherNotes:notes.filter(n=>n.region!==region&&n.region!=='common'),
    matched:!!regional.length,standard,clips,links:clips.filter(v=>v.type==='link')};
}
export const DICTIONARY_TOPICS=[
 ['family','Gia đình · Quan hệ'],['greeting','Chào hỏi'],['food','Ẩm thực · Món ăn'],['school','Trường học · Giáo dục'],['feeling','Cảm xúc · Tính chất'],['action','Hành động'],['time','Thời gian'],['color','Màu sắc'],['nature','Thiên nhiên · Con vật'],['object','Đồ vật · Phương tiện'],
].map(([id,title])=>({id,title}));
const groups={
 family:'bo me ong ba anh em ong-noi ba-noi ong-ngoai ba-ngoai anh-trai chi-gai em-trai em-gai', greeting:'xin-chao cam-on tam-biet xin-loi gap hen-gap-lai ngu-ngon lam-on xin-phep khong-sao chuc-mung',
 food:'an an-com com nuoc trai-cay banh sua ngon qua-tao qua-cam qua-chuoi an-uong', school:'co-giao ban hoc hoc-bai ban-than di-hoc doc-sach',
 feeling:'vui thich dep khoe ngac-nhien so thuong buon gian noi-gian binh-tinh tuc-gian yeu-thuong cam-xuc', action:'choi ten giup-do di cho-doi thuc-day danh-rang mac-ao tam ngu chia-se cung-nhau rua-tay lam-viec',
 time:'buoi-sang buoi-toi hom-nay hom-qua ngay-mai gio tuan buoi-chieu', color:'mau-hong mau-do mau-xanh-la mau-vang mau-trang mau-den mau-xanh-da-troi mau-tim',
};
const NEW_TOPIC=Object.fromEntries(QIPEDC_NEW_WORDS.map(w=>[w.id,w.topic]));
export const topicOf=(id)=>NEW_TOPIC[id]||Object.keys(groups).find(k=>groups[k].split(' ').includes(id))||'action';

Object.assign(SIGN_NOTES,{
 an:[td(BD,'an-2320','Tay phải chụm các ngón','Trước miệng',null,'Đưa các đầu ngón lên trước miệng',null,'mouth')],
 ba:[td(CT,'ba-595','Tay phải nắm, cái và trỏ chạm nhau','Quanh miệng',null,'Đưa tay lên miệng rồi di chuyển qua lại',null,'mouth')],
 banh:[td(HUE,'banh-3279','Tay phải nắm, cái chạm trỏ','Cạnh mép miệng phải',null,'Chạm và mở hai ngón hai lần',null,'mouth')],
 'ong-noi':[td(BD,'ong-noi-695','Tay phải nắm, sau đó dạng chữ N','Dưới cằm, rồi trước ngực',null,'Kéo tay từ cằm xuống, đổi sang N',null,'chin')],
 'ba-noi':[
  td(HP,'ba-noi-609','Tay phải nắm lỏng, cái và trỏ gặp nhau rồi dạng N','Hai bên gò má, cằm, trước ngực',null,'Vuốt từ gò má xuống cằm, đặt chữ N',null,'cheek'),
  td(CT,'ba-noi-608','Tay phải nắm, cái chạm trỏ, rồi chữ N','Trước miệng',null,'Lắc qua lại trước miệng rồi đổi N',null,'mouth')],
 'ong-ngoai':[td(BD,'ong-ngoai-694','Tay phải nắm rồi dạng N','Dưới cằm',null,'Kéo xuống, chuyển N và đẩy ra ngoài',null,'chin')],
 'ba-ngoai':[
  td(HUE,'ba-ngoai-603','Cái và trỏ tay phải rồi dạng N','Hai cánh mũi, khóe miệng',null,'Vuốt xuống hai khóe miệng, đổi N và đưa ra trước',null,'nose'),
  td(CT,'ba-ngoai-602','Tay phải nắm, cái và trỏ chạm, sau đó chữ N','Trước miệng',null,'Đưa tay qua lại trước miệng rồi chuyển N',null,'mouth')],
 'anh-trai':[td(HCM,'anh-trai-591','Tay phải nắm, trỏ và giữa duỗi','Dưới cằm','Úp','Quét từ trái sang phải',null,'chin')],
 'chi-gai':[td(BD,'chi-gai-633','Phải khép; rồi cái và trỏ nắm nhẹ','Trên đầu, sau đó dái tai phải','Úp ban đầu','Nâng tay cao; chuyển sang giữ dái tai',null,'face')],
 'em-trai':[td(BD,'em-trai-668','Tay phải khép','Ngực trái rồi cằm','Hướng xuống lúc đầu','Đưa tay từ ngực lên chạm cằm',null,'chin')],
 'em-gai':[td(BD,'em-gai-665','Phải khép rồi nắm','Trước bụng, sau đó dái tai phải','Úp lúc đầu','Đưa tay lên, giữ dái tai',null,'face')],
 'an-uong':[td(HCM,'an-uong-4352','Tay phải chụm rồi dạng chữ C','Trước miệng','C nằm ngang ban đầu','Đưa ngón chụm lên miệng, đổi sang C và dựng C thẳng','Ngửa đầu theo tay','mouth')],
 'tuc-gian':[td(BD,'tuc-gian-4214',null,'Các ngón tay phải chạm ngực','Ngửa','Hất mạnh lên','Nét mặt diễn cảm')],
 'yeu-thuong':[td(HP,'yeu-thuong-4260','Tay phải dạng Y, rồi hai tay bắt chéo','Ngực trái','Úp ở bước cuối','Đặt Y rồi đặt tay bắt chéo lên ngực')],
 'rua-tay':[td(BD,'rua-tay-1806','Hai bàn tay và các ngón','Trước thân','Hai lòng tay hướng nhau','Chà hai lòng tay rồi xoa, vuốt các ngón')],
 'lam-viec':[td(CT,'lam-viec-2750','Hai tay nắm rồi khép','Phải ở trên trái, rồi trước bụng','Úp ở bước cuối','Đặt 2 nắm tay chồng; dịch hai tay nhẹ sang hai phía')],
 'chuc-mung':[td(HCM,'chuc-mung-2521','Hai tay chắp rồi mở ngón','Trước ngực, sau đó hai bên vai',null,'Chắp tay một lần; nâng lên vai và lắc cả hai một lần',null,'shoulder')],
 'buoi-chieu':[
  std(1,61,'Hai tay duỗi khép','Trái ngang ngực, phải trên trái','Trái úp, phải hướng vào người','Hạ tay phải xuống'),
  td(HUE,'buoi-chieu-886','Phải dạng B, sau đó tay khép','Cẳng tay trái ngang ngực','Tay trái và phải úp','Đưa tay phải từ B ra phía trước đặt ngang cẳng trái')],
 'mau-tim':[td(LD,'mau-tim-312','Trái khép; phải duỗi trỏ và giữa; sau đó nắm và duỗi út','Lòng tay trái','Trái ngửa, phải úp ở bước đầu','Hai ngón lướt ra khỏi lòng trái, chuyển dạng tay')],
 'cam-xuc':[td(HCM,'cam-xuc-4301','Tay phải dạng T, cái và trỏ chỉ xuống','Giữa ngực',null,'Đầu cái và trỏ chạm ngực nhiều lần','Mắt và mặt đưa qua lại')],
});

// Bổ sung 4.3: mô tả bằng chữ từ các trang mục từ 2006 của Từ điển NNKH (bản 2021 chỉ có video).
// `ref` = tên mục nguồn khi khác chữ với từ đang học; `noScore` = không dùng để AI chấm vì là mục gần nghĩa.
const tdr=(ref,noScore,...args)=>({...td(...args),note:`Mô tả mục “${ref}”`,ref,noScore});
Object.assign(SIGN_NOTES,{
 hoc:[td(BD,'hoc-2685','Tay phải chụm các ngón','Giữa trán',null,'Đặt đầu các ngón chụm vào giữa trán',null,'forehead'),
  td(CT,'hoc-3153','Tay phải dạng chữ H','Giữa trán',null,'Đặt chữ H lên giữa trán',null,'forehead')],
 'hoc-bai':[tdr('học',true,BD,'hoc-2685','Tay phải chụm các ngón','Giữa trán',null,'Đặt đầu các ngón chụm vào giữa trán',null,'forehead')],
 choi:[td(BD,'choi-2514','Hai bàn tay xòe, dựng đứng','Hai bên đầu, cao hơn tầm vai; khuỷu tay gập',null,'Lắc hai bàn tay qua lại nhiều lần',null,'shoulder')],
 di:[td(BD,'di-2589','Tay phải nắm, ngón trỏ và ngón giữa chỉ xuống','Trước thân',null,'Hai ngón làm động tác bước đi về phía trước')],
 tam:[td(BD,'tam-2913','Bàn tay phải xòe','Trước ngực','Úp vào ngực','Vuốt xuống 2 lần')],
 'doc-sach':[tdr('đọc',false,BD,'doc-3278','Hai bàn tay khép, sống tay áp sát nhau','Trước tầm ngực','Hướng về phía mặt','Giữ hai tay, mắt nhìn vào lòng bàn tay','Đưa mắt qua lại như đang đọc')],
 so:[td(BD,'so-4150','Hai tay xòe to','Hai khuỷu tay áp hông','Hai lòng bàn tay hướng vào nhau','Hai tay lùi nhẹ về phía sau một lần','Nét mặt sợ hãi')],
 sua:[td(BD,'sua-3428','Tay trái nắm hờ tạo lỗ tròn; tay phải nắm, ngón cái duỗi chúi xuống','Tay phải đặt phía trên lỗ tròn của tay trái',null,'Xoay tay phải theo chiều kim đồng hồ')],
 ong:[td(BD,'ong-696','Tay phải nắm','Dưới cằm',null,'Kéo nắm tay từ cằm xuống',null,'chin')],
 'qua-chuoi':[tdr('chuối',false,BD,'chuoi-1906','Tay trái nắm, trỏ chỉ lên; ngón cái và trỏ phải kẹp đầu ngón trỏ trái','Trước ngực',null,'Kéo tay phải xuống như bóc vỏ, lặp 3 lần ở 3 phía')],
 'cung-nhau':[tdr('cùng',false,BD,'cung-3881','Hai tay nắm','Trước ngực','Hướng vào nhau','Đưa hai nắm tay chập vào nhau')],
 tuan:[tdr('tuần lễ',false,BD,'tuan-le-1056','Ngón cái và trỏ phải kẹp cổ tay trái; sau đó hai tay hơi mở','Cổ tay trái, rồi từ ngực lên ngang mặt',null,'Kéo tay phải lên dọc cổ tay trái; áp hai cổ tay rồi đẩy lên',null,'wrist')],
 'trai-cay':[tdr('quả',false,BD,'qua-2031','Tay phải xòe, các ngón hơi cong','Trước ngực','Ngửa','Nhấn xuống một lần')],
 thuong:[tdr('thân thương',false,BD,'than-thuong-4167','Hai bàn tay xòe','Ngực trái, tay phải chồng lên tay trái','Úp vào ngực','Đặt hai tay chồng lên ngực trái','Đầu hơi nghiêng'),
  tdr('yêu',false,BD,'yeu-3028','Tay phải dạng chữ Y','Ngực trái','Úp vào ngực','Đặt tay vào ngực trái','Đầu hơi nghiêng')],
 gian:[tdr('tức giận',false,CT,'tuc-gian-4213','Tay phải khép, sau đó nắm, ngón út duỗi','Từ bụng lên ngực, rồi má phải','Ngửa lúc đầu','Nâng tay lên ngực; đầu ngón út chạm má phải rồi hất mạnh sang phải','Nét mặt giận dữ','cheek')],
 'ngu-ngon':[tdr('giấc ngủ',true,BD,'giac-ngu-1697','Tay phải nắm, ngón cái và trỏ duỗi, hở nhẹ','Đuôi mắt phải',null,'Chập hai ngón lại, đầu gật nhẹ','Nhắm mắt','face')],
 sach:[td(BD,'sach-3228','Hai bàn tay khép, duỗi thẳng','Trước ngực','Lúc đầu áp hai lòng tay vào nhau; cuối cùng hai mu tay áp sát','Mở lật hai bàn tay ra như mở cuốn sách')],
 qua:[td(BD,'qua-1467','Hai tay xòe, các ngón hơi cong','Giữa tầm ngực, hai tay gần nhau','Ngửa','Nhấn xuống một lần, đưa ra hai bên rồi nhấn thêm một lần')],
 'mau-nau':[td(HN,'mau-nau-307','Đánh chữ cái M rồi N',null,null,'Đánh lần lượt M, N'),td(BD,'mau-nau-316','Tay phải nắm, ngón cái và trỏ chạm nhau','Gần đuôi mắt phải',null,'Bật mở hai ngón ra, hai lần',null,'face')],
 'buoi-trua':[td(BD,'buoi-trua-898','Hai bàn tay khép','Tay trái giữa tầm ngực, sống tay phải đặt lên lòng tay trái','Tay trái ngửa','Đặt sống tay phải lên lòng tay trái rồi kéo về'),td(HP,'buoi-trua-899','Tay phải chữ B rồi chữ T; tay trái úp','Tay trái ngang bụng dưới khuỷu tay phải','Tay trái úp','Đổi tay phải từ chữ B sang chữ T')],
 'co-giao':[tdr('cô',true,HP,'co-654','Tay phải nắm dái tai, rồi dạng chữ C','Dái tai phải rồi đưa ra ngoài',null,'Nắm dái tai, đưa tay ra ngoài thành chữ C',null,'face')],
});
SIGN_NOTES['tuc-gian'].unshift(td(CT,'tuc-gian-4213','Tay phải khép, sau đó nắm, ngón út duỗi','Từ bụng lên ngực, rồi má phải','Ngửa lúc đầu','Nâng tay lên ngực; đầu ngón út chạm má phải rồi hất mạnh sang phải','Nét mặt giận dữ','cheek'));
