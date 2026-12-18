
import { config } from '../config/env.js';
import { getCache, setCache } from '../db/cache.js';
import {
  fetchPlayer,
  fetchMatches,
  normalizeAccountId
} from './opendota.js';
import { calculateMetrics, calculateVerdict } from './analysis.js';

let heroesCache = null;

async function getHeroes() {
  if (heroesCache) return heroesCache;

  const response = await fetch('https://api.opendota.com/api/heroes');

  if (!response.ok) {
    throw new Error('Не удалось получить список героев OpenDota.');
  }

  heroesCache = await response.json();

  return heroesCache;
}

export async function getPlayerAnalysis(rawSteamId) {
  const accountId = normalizeAccountId(rawSteamId);
  const profileKey = `profile:${accountId}`;
  const matchesKey = `matches:${accountId}`;

  let player = getCache(profileKey);
  let matches = getCache(matchesKey);

  const [freshPlayer, freshMatches] = await Promise.all([
    player ? Promise.resolve(player) : fetchPlayer(accountId),
    matches ? Promise.resolve(matches) : fetchMatches(accountId)
  ]);

  if (!player) {
    player = freshPlayer;
    setCache(profileKey, player, config.profileTtl);
  }

  if (!matches) {
    matches = Array.isArray(freshMatches) ? freshMatches : [];
    setCache(matchesKey, matches, config.matchesTtl);
  }

  const metrics = calculateMetrics(matches);
  const verdict = calculateVerdict(metrics, player);

  let topHeroName = null;

  if (metrics.topHeroId) {
    try {
      const heroes = await getHeroes();
      const hero = heroes.find(item => item.id === metrics.topHeroId);

      topHeroName = hero?.name?.replace('npc_dota_hero_', '') || null;
    } catch (error) {
      console.error('Hero list error:', error.message);
    }
  }

  return {
    player: {
      accountId,
      profile: player.profile || null,
      rankTier: player.rank_tier ?? null,
      leaderboardRank: player.leaderboard_rank ?? null
    },
    metrics,
    topHeroName,
    verdict,
    matches: matches.map(match => ({
      matchId: match.match_id,
      heroId: match.hero_id,
      playerSlot: match.player_slot,
      radiantWin: match.radiant_win,
      win: typeof match.player_slot === 'number' &&
        typeof match.radiant_win === 'boolean'
        ? ((match.player_slot < 128) === match.radiant_win)
        : null,
      duration: match.duration,
      kills: match.kills,
      deaths: match.deaths,
      assists: match.assists,
      gpm: match.gold_per_min,
      xpm: match.xp_per_min,
      startTime: match.start_time
    }))
  };
}