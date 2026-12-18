import axios from 'axios';
import { config } from '../config/env.js';

const client = axios.create({
  baseURL: 'https://api.opendota.com/api',
  timeout: 15000,
  params: config.openDotaApiKey ? { api_key: config.openDotaApiKey } : {}
});

function normalizeAccountId(value) {
  const id = String(value).trim();

  if (!/^\d{1,20}$/.test(id)) {
    const error = new Error('Некорректный Steam ID');
    error.status = 400;
    throw error;
  }

  const numeric = BigInt(id);
  const steam64Base = 76561197960265728n;

  if (numeric > 4294967295n) {
    const accountId = numeric - steam64Base;
    if (accountId < 0n || accountId > 4294967295n) {
      const error = new Error('Steam64 ID имеет неверный формат');
      error.status = 400;
      throw error;
    }
    return Number(accountId);
  }

  if (numeric === 0n) {
    const error = new Error('Steam Account ID не может быть равен нулю');
    error.status = 400;
    throw error;
  }

  return Number(numeric);
}

async function request(path) {
  try {
    const { data } = await client.get(path);
    return data;
  } catch (err) {
    const status = err.response?.status;
    const error = new Error(
      status === 404 ? 'Игрок не найден или профиль недоступен' :
      status === 429 ? 'Превышен лимит запросов OpenDota. Попробуйте позже.' :
      'Не удалось получить данные OpenDota'
    );
    error.status = status === 404 ? 404 : status === 429 ? 429 : 502;
    throw error;
  }
}

export { normalizeAccountId };

export async function fetchPlayer(accountId) {
  return request(`/players/${accountId}`);
}

export async function fetchMatches(accountId) {
  return request(`/players/${accountId}/recentMatches`);
}
