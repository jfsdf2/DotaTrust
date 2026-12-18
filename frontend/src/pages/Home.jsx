import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, Swords } from 'lucide-react';
import HeroModel from '../components/HeroModel.jsx';

export default function Home() {
  const [steamId, setSteamId] = useState('');
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    if (!steamId.trim()) return;
    navigate(`/player/${encodeURIComponent(steamId.trim())}`);
  }

  return (
    <main className="home-page">
      <nav className="topbar">
        <a className="brand" href="/"><span className="brand-mark">D</span> DotaTrust</a>
        <span className="nav-caption">DOTA 2 ACCOUNT INTELLIGENCE</span>
      </nav>

      <section className="hero-layout">
        <div className="hero-copy">
          <div className="eyebrow"><ShieldCheck size={15} /> PLAYER ANALYSIS PLATFORM</div>
          <h1>Trust the data.<br /><span>Question the player.</span></h1>
          <p className="hero-description">
            Анализ публичной статистики Dota 2. Проверяй игровые показатели,
            изучай последние матчи и находи признаки подозрительной активности.
          </p>

          <form className="search-form" onSubmit={submit}>
            <Search size={19} />
            <input
              value={steamId}
              onChange={event => setSteamId(event.target.value)}
              placeholder="Введи Steam ID или Steam64"
              aria-label="Steam ID"
            />
            <button type="submit">Анализировать <Swords size={16} /></button>
          </form>
          <p className="form-hint">Работает с публичными аккаунтами Dota 2 · Авторизация Steam не требуется</p>

          <div className="feature-strip">
            <div><strong>01</strong><span>Статистика</span></div>
            <div><strong>02</strong><span>Эвристический анализ</span></div>
            <div><strong>03</strong><span>Объяснимый вердикт</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <HeroModel />
        </div>
      </section>
      <footer className="footer">DOTATRUST <span>UNOFFICIAL COMMUNITY PROJECT · NOT AFFILIATED WITH VALVE</span></footer>
    </main>
  );
}
