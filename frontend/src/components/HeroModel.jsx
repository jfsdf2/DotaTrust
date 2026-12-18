
import { useEffect, useRef, useState } from 'react';

export default function HeroModel({ heroName }) {
  const hostRef = useRef(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      if (!heroName) {
        setMessage('ГЕРОЙ НЕ ОПРЕДЕЛЁН');
        return;
      }

      try {
        await import('dota-loadout/element');

        if (!active || !hostRef.current) return;

        const hero = document.createElement('dota-hero');

        hero.setAttribute('hero', heroName);
        hero.setAttribute('assets', '/assets/');
        hero.setAttribute('controls', 'hero');
        hero.style.width = '100%';
        hero.style.height = '100%';

        hostRef.current.replaceChildren(hero);
        setMessage('');
      } catch (error) {
        console.warn('Не удалось загрузить модель героя:', error);

        if (active) {
          setMessage('3D-МОДЕЛЬ НЕДОСТУПНА');
        }
      }
    }

    load();

    return () => {
      active = false;
      hostRef.current?.replaceChildren();
    };
  }, [heroName]);

  return (
    <div className="hero-stage">
      <div className="hero-glow" />

      <div ref={hostRef} className="hero-host" />

      {message && (
        <div className="hero-fallback">{message}</div>
      )}

      <div className="hero-caption">
        MOST PLAYED HERO
      </div>
    </div>
  );
}