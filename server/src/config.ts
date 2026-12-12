import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** Repo root, whether this file is imported from src/ or scripts/. */
export const ROOT = path.resolve(here, '../..');

loadEnv({ path: path.join(ROOT, '.env') });

/** MiniLM is 384-d. The products.embedding column is vector(384). */
export const EMBEDDING_DIM = 384;

export const DEFAULT_MODEL = 'Xenova/bge-small-en-v1.5';

export const config = {
  /** No built-in default: a shipped password is a known password. Set it in .env (see .env.example). */
  get databaseUrl(): string {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    return url;
  },
  port: Number(process.env.PORT ?? 4317),
  /** Loopback by default. Set HOST=0.0.0.0 only when the API sits behind something you control. */
  host: process.env.HOST ?? '127.0.0.1',
  /** Browser origins allowed to call the API cross-origin (comma-separated). Empty means none. */
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  embeddingModel: process.env.EMBEDDING_MODEL ?? DEFAULT_MODEL,
  openAiKey: process.env.OPENAI_API_KEY?.trim() || '',
  openAiModel: process.env.OPENAI_EMBEDDING_MODEL ?? 'text-embedding-3-small',
  rrfK: Number(process.env.RRF_K ?? 60),
  migrationPath: path.join(
    ROOT,
    'supabase/migrations/20241118120000_hybrid_search.sql',
  ),
  cacheDir: path.join(ROOT, '.cache/transformers'),
};

export function providerName(): 'openai' | 'local' {
  return config.openAiKey ? 'openai' : 'local';
}

export function modelLabel(): string {
  if (config.openAiKey) return config.openAiModel;
  return config.embeddingModel.replace(/^Xenova\//, '');
}
