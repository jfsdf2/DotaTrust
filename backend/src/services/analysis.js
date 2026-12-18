
function average(values) {
  const valid = values.filter(Number.isFinite);
  return valid.length
    ? valid.reduce((sum, value) => sum + value, 0) / valid.length
    : null;
}

export function calculateMetrics(matches) {
  const parsed = matches.filter(match =>
    Number.isFinite(match.kills) &&
    Number.isFinite(match.deaths) &&
    Number.isFinite(match.assists)
  );

  const wins = matches.filter(match =>
    typeof match.player_slot === 'number' &&
    typeof match.radiant_win === 'boolean' &&
    ((match.player_slot < 128) === match.radiant_win)
  ).length;

  const heroCounts = new Map();

  for (const match of matches) {
    if (Number.isInteger(match.hero_id) && match.hero_id > 0) {
      heroCounts.set(
        match.hero_id,
        (heroCounts.get(match.hero_id) || 0) + 1
      );
    }
  }

  const topHero = [...heroCounts.entries()]
    .sort((a, b) => b[1] - a[1])[0];

  const topHeroId = topHero?.[0] ?? null;
  const topHeroMatches = topHero?.[1] ?? 0;

  const topHeroShare = matches.length
    ? topHeroMatches / matches.length
    : null;

  return {
    matchesAnalyzed: matches.length,
    parsedMatches: parsed.length,
    winrate: matches.length
      ? Number((wins / matches.length * 100).toFixed(1))
      : null,
    averageKda: parsed.length
      ? Number(average(
          parsed.map(m => (m.kills + m.assists) / Math.max(m.deaths, 1))
        ).toFixed(2))
      : null,
    averageGpm: toNullable(average(matches.map(m => m.gold_per_min))),
    averageXpm: toNullable(average(matches.map(m => m.xp_per_min))),
    uniqueHeroes: heroCounts.size,
    topHeroId,
    topHeroMatches,
    topHeroShare: topHeroShare === null
      ? null
      : Number((topHeroShare * 100).toFixed(1))
  };
}

function toNullable(value) {
  return value === null ? null : Number(value.toFixed(1));
}

export function calculateVerdict(metrics, profile) {
  let score = 0;
  const reasons = [];

  if (metrics.matchesAnalyzed < 5) {
    reasons.push('Недостаточно матчей для надёжной оценки.');

    return {
      score: null,
      level: 'insufficient_data',
      label: 'Недостаточно данных',
      reasons
    };
  }

  if (metrics.winrate !== null && metrics.winrate >= 70) {
    score += 25;
    reasons.push('Очень высокий процент побед в последних матчах.');
  } else if (metrics.winrate !== null && metrics.winrate >= 60) {
    score += 12;
    reasons.push('Повышенный процент побед.');
  }

  if (metrics.averageKda !== null && metrics.averageKda >= 5) {
    score += 20;
    reasons.push('Высокий средний KDA.');
  } else if (metrics.averageKda !== null && metrics.averageKda >= 3.5) {
    score += 10;
    reasons.push('Выше среднего KDA.');
  }

  if (metrics.averageGpm !== null && metrics.averageGpm >= 650) {
    score += 15;
    reasons.push('Очень высокий средний GPM.');
  } else if (metrics.averageGpm !== null && metrics.averageGpm >= 550) {
    score += 8;
    reasons.push('Повышенный средний GPM.');
  }

  if (metrics.topHeroShare !== null && metrics.topHeroShare >= 70) {
    score += 10;
    reasons.push('Большая часть матчей сыграна на одном герое.');
  }

  const accountAgeDays = profile?.profile?.account_id_created
    ? Math.floor(
        (Date.now() / 1000 - profile.profile.account_id_created) / 86400
      )
    : null;

  if (accountAgeDays !== null && accountAgeDays < 180) {
    score += 10;
    reasons.push('Аккаунт относительно новый.');
  }

  score = Math.min(score, 100);

  const level = score >= 60
    ? 'high'
    : score >= 30
      ? 'suspicious'
      : 'normal';

  const label = level === 'high'
    ? 'Высокая вероятность смурфа'
    : level === 'suspicious'
      ? 'Подозрительный аккаунт'
      : 'Обычный аккаунт';

  if (!reasons.length) {
    reasons.push(
      'По выбранным показателям выраженных подозрительных признаков не обнаружено.'
    );
  }

  return { score, level, label, reasons };
}