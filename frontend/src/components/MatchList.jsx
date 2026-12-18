function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return '—';
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function MatchList({ matches }) {
  if (!matches?.length) {
    return <p className="muted">Матчи не найдены или статистика недоступна.</p>;
  }

  return (
    <div className="match-list">
      {matches.slice(0, 20).map(match => (
        <div className="match-row" key={match.matchId}>
          <div>
            <strong>Hero #{match.heroId ?? '—'}</strong>
            <span className="muted">Матч {match.matchId}</span>
          </div>
          <span className={match.win === null ? 'muted' : match.win ? 'win' : 'loss'}>
            {match.win === null ? 'Неизвестно' : match.win ? 'Победа' : 'Поражение'}
          </span>
          <span>{match.kills ?? 0}/{match.deaths ?? 0}/{match.assists ?? 0}</span>
          <span>{formatDuration(match.duration)}</span>
          <span className="muted">{match.gpm ? `${match.gpm} GPM` : 'GPM —'}</span>
        </div>
      ))}
    </div>
  );
}
