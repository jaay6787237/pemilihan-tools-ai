import { DEFAULT_SURVEY_ALTERNATIVES } from '../data/surveySeed';
import {
  ensureSchemaInitialized,
  getSqlClient,
  isDatabaseConfigured,
} from '../lib/db';
import type { AlternativeRecord } from '../types/spk';

interface DbAlternativeRow {
  id: number | string;
  slug: string;
  name: string;
  developer: string;
  description: string;
  official_url: string;
  keandalan: string | number;
  kelengkapan_fitur: string | number;
  kemudahan_penggunaan: string | number;
  keakuratan_informasi: string | number;
  pemahaman_prompt: string | number;
  pembatasan_limit_token: string | number;
  is_locked: boolean;
  created_at?: string;
}

function mapRowToRecord(row: DbAlternativeRow): AlternativeRecord {
  return {
    id: String(row.id),
    slug: row.slug,
    name: row.name,
    developer: row.developer,
    description: row.description,
    officialUrl: row.official_url,
    scores: {
      keandalan: Number(row.keandalan),
      kelengkapanFitur: Number(row.kelengkapan_fitur),
      kemudahanPenggunaan: Number(row.kemudahan_penggunaan),
      keakuratanInformasi: Number(row.keakuratan_informasi),
      pemahamanPrompt: Number(row.pemahaman_prompt),
      pembatasanLimitToken: Number(row.pembatasan_limit_token),
    },
    isLocked: Boolean(row.is_locked),
    createdAt: row.created_at,
  };
}

export class ServerAlternativeRepository {
  public getStorageMode(): 'neon' | 'local' {
    return isDatabaseConfigured() ? 'neon' : 'local';
  }

  public async findAll(): Promise<{
    items: AlternativeRecord[];
    storageMode: 'neon' | 'local';
  }> {
    if (!isDatabaseConfigured()) {
      return {
        items: DEFAULT_SURVEY_ALTERNATIVES.map((a) => ({
          ...a,
          scores: { ...a.scores },
        })),
        storageMode: 'local',
      };
    }

    await ensureSchemaInitialized();
    const sql = getSqlClient();
    const rows = (await sql`
      SELECT
        id, slug, name, developer, description, official_url,
        keandalan, kelengkapan_fitur, kemudahan_penggunaan,
        keakuratan_informasi, pemahaman_prompt, pembatasan_limit_token,
        is_locked, created_at
      FROM alternatives
      ORDER BY is_locked DESC, id ASC
    `) as DbAlternativeRow[];

    return {
      items: rows.map(mapRowToRecord),
      storageMode: 'neon',
    };
  }
}
