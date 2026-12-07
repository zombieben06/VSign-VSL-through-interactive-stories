import { motion } from 'framer-motion';
import { ArrowRight, Gamepad2, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Scene } from '../art/Scene';
import matchCover from '../assets/arena/match.webp';
import sentenceCover from '../assets/arena/sentence.webp';
import raceCover from '../assets/arena/race.webp';
import { loadManifest } from '../components/SignMedia';
import { MatchGame } from '../components/arena/MatchGame';
import { RaceGame } from '../components/arena/RaceGame';
import { SentenceGame } from '../components/arena/SentenceGame';
import { spring, useArenaMotion } from '../components/arena/ArenaUI';
import { planOf } from '../lib/progress';
import { quizWords, studiedSignIds } from '../lib/quiz';
import { useApp } from '../store/AppStore';
import './games.css';

const GAMES = [
  { id: 'noi-the', theme: 'match', cover: matchCover, title: 'Nối thẻ đồng nghĩa', hint: '8 cặp · Lưới 4 × 4', desc: 'Nhìn các video đang chạy, tìm từ cùng nghĩa và giữ chuỗi ghép đúng.' },
  { id: 'ghep-cau', theme: 'sentence', cover: sentenceCover, title: 'Sắp xếp câu theo video', hint: '5 câu · 2 kiểu xếp', desc: 'Đọc câu để xếp clip, rồi xem chuỗi clip để xếp lại các từ.', premium: true },
  { id: 'dua-ky-hieu', theme: 'race', cover: raceCover, title: 'Đua ký hiệu', hint: '10 câu · Bot hoặc bạn bè', desc: 'Nhận diện ký hiệu và bứt tốc về đích cùng mascot của bạn.', premium: true },
];

const COMPONENTS = { 'noi-the': MatchGame, 'ghep-cau': SentenceGame, 'dua-ky-hieu': RaceGame };

export default function Games() {
  const { game } = useParams();
  const { profile, region } = useApp();
  const [manifest, setManifest] = useState(null);
  useEffect(() => {
    let active = true;
    loadManifest().then((data) => { if (active) setManifest(data); });
    return () => { active = false; };
  }, []);
  const words = useMemo(() => quizWords(profile), [profile.region, profile.plan, profile.settings.devUnlockAll]);
  const studied = useMemo(() => studiedSignIds(region), [region]);
  const selected = GAMES.find((item) => item.id === game);
  const Mode = Object.hasOwn(COMPONENTS, game) ? COMPONENTS[game] : null;
  const premiumAccess = profile.settings.devUnlockAll || planOf(profile).premiumGames;
  if (game && (!Mode || (selected?.premium && !premiumAccess))) return <Navigate to="/tro-choi" replace />;

  return (
    <div className={`arena-page ${selected ? 'arena-theme-' + selected.theme : ''}`}>
      <div className="arena-container">
        {Mode ? <Mode key={game + ':' + profile.region} words={words} studied={studied} region={profile.region} manifest={manifest} /> : <GameLobby premiumAccess={premiumAccess} />}
      </div>
    </div>
  );
}

function GameLobby({ premiumAccess }) {
  const animated = useArenaMotion();
  const { profile } = useApp();
  return (
    <>
      <section className="arena-hero">
        <div className="arena-hero-content">
          <p className="arena-hero-label"><Gamepad2 size={17} /> Trò chơi</p>
          <h1>Sân chơi <span>VSign</span></h1>
          <p>Nhìn động tác, khám phá ký hiệu và thử sức cùng bạn bè.</p>
          <Link className="arena-hero-link" to="/tro-choi/noi-the">Vào chơi <ArrowRight size={17} /></Link>
        </div>
        <div className="arena-hero-art" aria-hidden="true">
          <Scene name="festival" time="evening" className="arena-hero-scene" />
          <div className="arena-hero-fade" />
          <div className="arena-hero-mascot"><Mascot pose="welcome" mood="happy" animate={animated} equip={profile.equip} /></div>
        </div>
      </section>
      <section className="arena-mode-section" aria-labelledby="arena-modes">
        <h2 id="arena-modes">Chọn trò chơi</h2>
        <div className="arena-mode-grid">
          {GAMES.map(({ id, title, hint, desc, theme, cover, premium }) => {
            const locked = premium && !premiumAccess;
            return (
              <motion.div key={id} className={`arena-mode-wrap arena-theme-${theme}`} whileHover={animated ? { y: -5 } : undefined} whileTap={animated ? { scale: .985 } : undefined} transition={spring}>
                <Link to={locked ? '/pricing' : '/tro-choi/' + id} className={`arena-mode ${locked ? 'premium-locked-card' : ''}`}>
                  <div className="arena-mode-cover">
                    <img src={cover} width="960" height="400" alt="" className={locked ? 'premium-art' : undefined} />
                    {locked && <span className="arena-mode-pro"><Lock size={13} aria-hidden="true" /> PRO</span>}
                    <span>{hint}</span>
                  </div>
                  <div className="arena-mode-content">
                    <h3>{title}</h3><p>{desc}</p>
                    <span>{locked ? 'Mở khóa với Pro' : 'Chơi ngay'} <ArrowRight size={17} aria-hidden="true" /></span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>
    </>
  );
}
