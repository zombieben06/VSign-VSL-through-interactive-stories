import {
  AlarmClock, Angry, Apple, Banana, BedDouble, BookOpen, BookOpenText, Briefcase, Cake, CalendarCheck, CalendarDays,
  CalendarHeart, CalendarMinus, CalendarPlus, CircleCheck, Citrus, Clock, CloudLightning, Contact, CookingPot, DoorOpen,
  Droplets, Flower2, Footprints, Frown, Gift, GlassWater, Glasses, GraduationCap, Hand, HandHeart, HandHelping, Handshake,
  Heart, HeartHandshake, HeartPulse, Hourglass, Leaf, MessageCircleHeart, MessageCircleQuestion, Milk, Moon, MoonStar,
  PartyPopper, Puzzle, School, Share2, Shirt, ShowerHead, Smile, SmilePlus, Soup, Sparkles, Sunrise, Sunset, ThumbsUp,
  User, UserRound, Users, Utensils, UtensilsCrossed, Baby,
  Award, Backpack, Bath, Bike, Book, Brush, Candy, Car, Carrot, Cat, Cloud, Croissant, CupSoda, Dog, Egg, Flower, Gamepad2,
  Medal, Megaphone, Music, PenLine, PersonStanding, Presentation, Shield, Star, Sun, SunMedium, ToyBrick, TrafficCone, Trees,
  Volleyball, Waves,
} from 'lucide-react';
import { getSign } from '../data/vocabulary';

const ICON = {
  'xin-chao': Hand, 'cam-on': HandHeart, 'tam-biet': DoorOpen, bo: User, me: UserRound, ong: Glasses, ba: Glasses,
  'ong-noi': Glasses, 'ba-noi': Glasses, 'ong-ngoai': Glasses, 'ba-ngoai': Glasses, anh: Users, em: Baby, 'anh-trai': Users,
  'chi-gai': Users, 'em-trai': Baby, 'em-gai': Baby,
  an: Utensils, 'an-com': Soup, com: Soup, nuoc: GlassWater, sua: Milk, banh: Cake, ngon: CookingPot, 'trai-cay': Apple,
  'qua-tao': Apple, 'qua-cam': Citrus, 'qua-chuoi': Banana, 'an-uong': UtensilsCrossed,
  'co-giao': GraduationCap, ban: Users, hoc: BookOpen, 'hoc-bai': BookOpen, 'di-hoc': School, 'doc-sach': BookOpenText, 'ban-than': HeartHandshake,
  choi: Puzzle, 'xin-loi': MessageCircleHeart, vui: Smile, buon: Frown, gian: Angry, 'tuc-gian': Angry, 'noi-gian': Angry,
  so: CloudLightning, 'ngac-nhien': Sparkles, thuong: Heart, 'yeu-thuong': Heart, 'binh-tinh': Leaf, dep: Flower2, khoe: HeartPulse,
  thich: ThumbsUp, 'cam-xuc': SmilePlus,
  ten: Contact, 'giup-do': HandHelping, di: Footprints, 'cho-doi': Hourglass, gap: Handshake, 'hen-gap-lai': CalendarHeart,
  'lam-on': Gift, 'xin-phep': MessageCircleQuestion, 'khong-sao': CircleCheck, 'chia-se': Share2, 'cung-nhau': Users, 'chuc-mung': PartyPopper,
  'thuc-day': AlarmClock, 'danh-rang': Droplets, 'mac-ao': Shirt, tam: ShowerHead, ngu: BedDouble, 'ngu-ngon': Moon, 'rua-tay': Droplets, 'lam-viec': Briefcase,
  'buoi-sang': Sunrise, 'buoi-chieu': Sunset, 'buoi-toi': MoonStar, 'hom-nay': CalendarCheck, 'hom-qua': CalendarMinus, 'ngay-mai': CalendarPlus,
  gio: Clock, tuan: CalendarDays,
  'buoi-trua': Sun, 'chieu-toi': Sunset, 'ban-ngay': SunMedium, 'chai-nuoc': GlassWater, qua: Gift, sach: Book, 'thong-cam': HeartHandshake,
  'rua-mat': Droplets, 'thay-giao': GraduationCap, lop: Presentation, 'vao-lop': DoorOpen, 'san-truong': School, 'cap-sach': Backpack,
  but: PenLine, 'cham-hoc': BookOpenText, 'hoc-gioi': Award, 'do-choi': ToyBrick, 'tro-choi': Gamepad2, 'bup-be': Baby, 'cau-truot': Puzzle,
  'da-bong': Volleyball, chay: PersonStanding, boi: Waves, mua: Music, 'ban-chai-danh-rang': Brush, 'khan-mat': Bath, 'bo-me': Users,
  'ong-ba': Glasses, 'anh-chi-em': Users, 'le-phep': HandHeart, 'chao-mung': PartyPopper, 'hoan-ho': Megaphone, 'vo-tay': Hand,
  'de-thuong': Heart, 'dung-cam': Shield, 'than-thien': Smile, gioi: Medal, 'banh-mi': Croissant, 'qua-chanh': Citrus, 'qua-buoi': Citrus,
  keo: Candy, trung: Egg, rau: Carrot, coc: CupSoda, bat: Soup, dua: UtensilsCrossed, thia: Utensils, hoa: Flower, 'la-cay': Leaf,
  may: Cloud, trang: Moon, sao: Star, 'con-meo': Cat, 'con-cho': Dog, 'cong-vien': Trees, 'xe-dap': Bike, 'o-to': Car, 'den-do': TrafficCone,
};
const COLORS = {
  'mau-hong': '#FF8FB8', 'mau-do': '#E9483B', 'mau-vang': '#FFCB2E', 'mau-xanh-la': '#38B66E', 'mau-xanh-da-troi': '#4FA3F0',
  'mau-trang': '#FFFFFF', 'mau-den': '#252B3A', 'mau-tim': '#8E62D9', 'mau-cam': '#FF9A3D', 'mau-nau': '#9A6A43',
};
const TOPIC_TONE = {
  family: ['#FFE4DE', '#E0574A'], greeting: ['#FFF0C9', '#D38B07'], food: ['#FFEBD9', '#D9731E'], school: ['#DDEBFF', '#2F6FD6'],
  feeling: ['#FFE6F0', '#D14A7E'], action: ['#DDF7EA', '#1F9461'], time: ['#ECE8FF', '#6B55D8'], color: ['#F3F4F8', '#4B5269'], nature: ['#E2F6E4', '#2E8B57'], object: ['#FFF1E0', '#B4652A'], symbols: ['#E3F2FF', '#1E6FB8'],
};

/** Ô biểu tượng sinh động cho một ký hiệu (thay cho chữ cái đầu). */
export function SignIcon({ signId, size = 44, className = '' }) {
  const sign = getSign(signId);
  const [bg, fg] = TOPIC_TONE[sign?.topic] ?? TOPIC_TONE.symbols;
  const box = { width: size, height: size };
  if (COLORS[signId]) {
    return (
      <span className={`relative grid shrink-0 place-items-center rounded-2xl bg-white ring-1 ring-ink/10 ${className}`} style={box} aria-hidden="true">
        <span className="rounded-full shadow-inner ring-2 ring-white" style={{ width: size * 0.56, height: size * 0.56, background: COLORS[signId], boxShadow: 'inset 0 -3px 6px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.12)' }} />
      </span>
    );
  }
  if (sign && sign.kind !== 'vsl') {
    return <span className={`grid shrink-0 place-items-center rounded-2xl font-display font-extrabold ${className}`} style={{ ...box, background: bg, color: fg, fontSize: size * 0.42 }} aria-hidden="true">{sign.sequence.join('')}</span>;
  }
  const I = ICON[signId] ?? Sparkles;
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-2xl ${className}`} style={{ ...box, background: `linear-gradient(145deg, #fff 0%, ${bg} 70%)`, color: fg, boxShadow: `inset 0 0 0 1px ${fg}22` }} aria-hidden="true">
      <span className="absolute -right-2 -top-2 h-1/2 w-1/2 rounded-full opacity-40" style={{ background: bg }} />
      <I size={size * 0.5} strokeWidth={2.2} className="relative" />
    </span>
  );
}
