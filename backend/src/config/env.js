import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3000,
  openDotaApiKey: process.env.OPENDOTA_API_KEY || '',
  profileTtl: Number(process.env.CACHE_PROFILE_TTL) || 3600,
  matchesTtl: Number(process.env.CACHE_MATCHES_TTL) || 86400
};
