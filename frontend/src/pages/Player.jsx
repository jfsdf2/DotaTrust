
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, ShieldCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

import { analyzePlayer } from '../services/api.js';
import MetricCard from '../components/MetricCard.jsx';
import MatchList from '../components/MatchList.jsx';
import HeroModel from '../components/HeroModel.jsx';

export default function Player() {
  const { steamId } = useParams();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    analyzePlayer(steamId)
      .then(result => {
        if (active) setData(result);
      })
      .catch(err => {
        if (active) {
          setError(
            err.response?.data?.error || 'Не удалось загрузить игрока.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [steamId]);

  if (loading) {
    return (
      <main className="state-page">
        <div className="loader" />
        Анализируем аккаунт...
      </main>
    );
  }

  if (error) {
    return (
      <main className="state-page">
        <p className="error-text">{error}</p>
        <Link className="back-link" to="/">
          ← На главную
        </Link>
      </main>
    );
  }

  const profile = data?.player?.profile;
  const metrics = data?.metrics;
  const verdict = data?.verdict;

  const chartData = [
    { name: 'Winrate', value: metrics.winrate ?? 0 },
    { name: 'KDA', value: metrics.averageKda ?? 0 },
    {
      name: 'GPM / 10',
      value: metrics.averageGpm ? metrics.averageGpm / 10 : 0
    }
  ];

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/" className="back-link">
          <ArrowLeft size={17} />
          DotaTrust
        </Link>

        <span className="nav-caption">PLAYER REPORT</span>
      </header>

      <section className="profile-heading panel">
        <img
          className="avatar"
          src={
            profile?.avatarfull ||
            profile?.avatarmedium ||
            'https://placehold.co/96x96/19191f/ffffff?text=D'
          }
          alt=""
        />

        <div className="profile-info">
          <span className="eyebrow">ACCOUNT ANALYSIS</span>
          <h1>
            {profile?.personaname || `Player ${data.player.accountId}`}
          </h1>
          <p className="muted">
            Account ID: {data.player.accountId}
          </p>
        </div>

        <div className={`verdict verdict-${verdict.level}`}>
          {verdict.level === 'normal'
            ? <ShieldCheck />
            : <AlertTriangle />}

          <div>
            <small>ВЕРДИКТ</small>
            <strong>{verdict.label}</strong>
          </div>

          {verdict.score !== null && (
            <b>{verdict.score}/100</b>
          )}
        </div>
      </section>

      <section className="metrics-grid">
        <MetricCard label="Winrate" value={metrics.winrate} suffix="%" />
        <MetricCard label="Средний KDA" value={metrics.averageKda} />
        <MetricCard label="Средний GPM" value={metrics.averageGpm} />
        <MetricCard label="Средний XPM" value={metrics.averageXpm} />
        <MetricCard label="Матчей" value={metrics.matchesAnalyzed} />
        <MetricCard label="Уникальных героев" value={metrics.uniqueHeroes} />
      </section>

      <section className="panel hero-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">MOST PLAYED CHARACTER</span>
            <h2>Самый играемый герой</h2>
            <p className="muted">
              Матчей на герое: {metrics.topHeroMatches ?? 0}
            </p>
          </div>
        </div>

        <div className="hero-model-container">
          <HeroModel heroName={data.topHeroName} />
        </div>
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">PERFORMANCE</span>
              <h2>Игровые показатели</h2>
            </div>
          </div>

          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#29292f" />
                <XAxis dataKey="name" stroke="#85858e" />
                <YAxis stroke="#85858e" />
                <Tooltip
                  contentStyle={{
                    background: '#17171c',
                    border: '1px solid #333',
                    borderRadius: 10
                  }}
                />
                <Bar
                  dataKey="value"
                  fill="#c65b43"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel verdict-panel">
          <span className="eyebrow">WHY THIS RESULT?</span>
          <h2>Причины оценки</h2>

          {verdict.reasons?.map((reason, index) => (
            <p className="reason" key={index}>
              — {reason}
            </p>
          ))}

          {verdict.level === 'insufficient_data' && (
            <p className="muted">
              Для оценки необходимо больше доступных матчей.
            </p>
          )}

          <p className="disclaimer">
            Оценка вероятностная и не подтверждает факт смурфинга.
          </p>
        </div>
      </section>

      <section className="panel matches-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">MATCH HISTORY</span>
            <h2>Последние матчи</h2>
          </div>

          <span className="muted">До 20 матчей</span>
        </div>

        <MatchList matches={data.matches} />
      </section>
    </main>
  );
}