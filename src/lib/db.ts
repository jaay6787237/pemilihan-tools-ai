import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { DEFAULT_SURVEY_ALTERNATIVES } from '../data/surveySeed';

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
 * Menginisialisasi tabel alternatives secara otomatis apabila belum tersedia
 * di database Neon PostgreSQL, serta mengisi 5 data empiris survei 99 mahasiswa.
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
        rank_order INTEGER NOT NULL DEFAULT 1
      )
    `;

    await sql`
      ALTER TABLE alternatives
      ADD COLUMN IF NOT EXISTS rank_order INTEGER NOT NULL DEFAULT 1
    `;

    for (const alt of DEFAULT_SURVEY_ALTERNATIVES) {
      await sql`
        INSERT INTO alternatives (
          slug, name, developer, description, official_url,
          keandalan, kelengkapan_fitur, kemudahan_penggunaan,
          keakuratan_informasi, pemahaman_prompt, pembatasan_limit_token, rank_order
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
          ${alt.rankOrder ?? 1}
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }
  })().catch((err) => {
    schemaInitPromise = null;
    throw err;
  });

  return schemaInitPromise;
}
