import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then allow server/.env to override
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: true });

export const env = {
  port: Number.parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-helium',
  geminiFallbackModel: process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite',
  leetcodeCacheTtlMs:
    Number.parseInt(process.env.LEETCODE_CACHE_TTL_MINUTES || '15', 10) * 60 * 1000,
  leetcodeTimeoutMs: Number.parseInt(process.env.LEETCODE_REQUEST_TIMEOUT_MS || '8000', 10),
};

export function hasRealGeminiKey() {
  const key = env.geminiApiKey.trim();
  return Boolean(key && !key.startsWith('your_') && key !== 'placeholder');
}
