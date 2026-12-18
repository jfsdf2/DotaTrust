import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
});

export async function analyzePlayer(steamId) {
  const { data } = await api.get(`/players/${encodeURIComponent(steamId)}`);
  return data;
}
