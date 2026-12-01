import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { DEFAULT_SURVEY_ALTERNATIVES } from '../data/surveySeed';
import { getFallbackAdminCredentials } from './auth';

let cachedSql: NeonQueryFunction<false, false> | null = null;
let schemaInitPromise: Promise<void> | null = null;

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && !url.includes('user:password@ep-xxx'));
}

export function getSqlClient(): NeonQueryFunction<false, false> {
  if (!isDatabaseConfigured()) {
    throw new Error('DATABASE_URL belum dikonfigurasi untuk koneksi Neon PostgreSQL.');
  }
  if (!cachedSql) {
    cachedSql = neon(process.env.DATABASE_URL!.trim());
  }
  return cachedSql;
}

/**
 * Menginisialisasi tabel alternatives & admins secara otomatis apabila belum tersedia
 * di database Neon PostgreSQL, serta mengisi 5 data empiris survei + admin default.
 */
export async function ensureSchemaInitialized(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (schemaInitPromise) return schemaInitPromise;

  schemaInitPromise = (async () => {
    const sql = getSqlClient();

    await sql`
      CREATE TABLE IF NOT EXISTS alternatives (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(100) UNIQUE NOT NULL,
        name VARCHAR(120) NOT NULL,
        developer VARCHAR(120) NOT NULL,
        description TEXT NOT NULL,
        official_url TEXT NOT NULL,
        keandalan NUMERIC(6, 4) NOT NULL,
        kelengkapan_fitur NUMERIC(6, 4) NOT NULL,
        kemudahan_penggunaan NUMERIC(6, 4) NOT NULL,
        keakuratan_informasi NUMERIC(6, 4) NOT NULL,
        pemahaman_prompt NUMERIC(6, 4) NOT NULL,
        pembatasan_limit_token NUMERIC(6, 4) NOT NULL,
        is_locked BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username VARCHAR(80) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    for (const alt of DEFAULT_SURVEY_ALTERNATIVES) {
      await sql`
        INSERT INTO alternatives (
          slug, name, developer, description, official_url,
          keandalan, kelengkapan_fitur, kemudahan_penggunaan,
          keakuratan_informasi, pemahaman_prompt, pembatasan_limit_token, is_locked
        ) VALUES (
          ${alt.slug},
          ${alt.name},
          ${alt.developer},
          ${alt.description},
          ${alt.officialUrl},
          ${alt.scores.keandalan},
          ${alt.scores.kelengkapanFitur},
          ${alt.scores.kemudahanPenggunaan},
          ${alt.scores.keakuratanInformasi},
          ${alt.scores.pemahamanPrompt},
          ${alt.scores.pembatasanLimitToken},
          TRUE
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }

    const demoAdmin = getFallbackAdminCredentials();
    await sql`
      INSERT INTO admins (username, password_hash)
      VALUES (${demoAdmin.username}, ${demoAdmin.passwordHash})
      ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash
    `;
  })().catch((err) => {
    schemaInitPromise = null;
    throw err;
  });

  return schemaInitPromise;
}
