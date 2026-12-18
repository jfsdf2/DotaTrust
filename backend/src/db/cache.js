import db from './database.js';

export function getCache(key) {
  const row = db.prepare(
    'SELECT payload, expires_at FROM cache WHERE cache_key = ?'
  ).get(key);

  if (!row) return null;

  if (row.expires_at <= Math.floor(Date.now() / 1000)) {
    db.prepare('DELETE FROM cache WHERE cache_key = ?').run(key);
    return null;
  }

  try {
    return JSON.parse(row.payload);
  } catch {
    db.prepare('DELETE FROM cache WHERE cache_key = ?').run(key);
    return null;
  }
}

export function setCache(key, data, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000);

  db.prepare(`
    INSERT INTO cache (cache_key, payload, expires_at, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(cache_key) DO UPDATE SET
      payload = excluded.payload,
      expires_at = excluded.expires_at,
      created_at = excluded.created_at
  `).run(key, JSON.stringify(data), now + ttlSeconds, now);
}
