import {
  DEFAULT_SURVEY_ALTERNATIVES,
  convertQualitativeToScore,
} from '../data/surveySeed';
import {
  ensureSchemaInitialized,
  getSqlClient,
  isDatabaseConfigured,
} from '../lib/db';
import type { AlternativeRecord, CreateAlternativeInput } from '../types/spk';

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

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'ai-tool'}-${Date.now().toString(36)}`;
}

export function sanitizeHttpsUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('URL website resmi harus menggunakan protokol https:// atau http://');
  }
  return parsed.toString();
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

// Fallback in-memory storage ketika DATABASE_URL belum diisi pada mode preview server
const memoryFallbackStore: AlternativeRecord[] = DEFAULT_SURVEY_ALTERNATIVES.map(
  (alt) => ({
    ...alt,
    scores: { ...alt.scores },
  }),
);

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
        items: memoryFallbackStore.map((a) => ({ ...a, scores: { ...a.scores } })),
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

  public async create(input: CreateAlternativeInput): Promise<{
    item: AlternativeRecord;
    storageMode: 'neon' | 'local';
  }> {
    const cleanName = input.name.trim();
    const cleanDev = input.developer.trim();
    const cleanDesc = input.description.trim();
    if (!cleanName || !cleanDev || !cleanDesc) {
      throw new Error('Nama tools AI, pengembang, dan deskripsi wajib diisi.');
    }

    const cleanUrl = sanitizeHttpsUrl(input.officialUrl);
    const scores = {
      keandalan: convertQualitativeToScore(input.ratings.keandalan, 'keandalan'),
      kelengkapanFitur: convertQualitativeToScore(
        input.ratings.kelengkapanFitur,
        'kelengkapanFitur',
      ),
      kemudahanPenggunaan: convertQualitativeToScore(
        input.ratings.kemudahanPenggunaan,
        'kemudahanPenggunaan',
      ),
      keakuratanInformasi: convertQualitativeToScore(
        input.ratings.keakuratanInformasi,
        'keakuratanInformasi',
      ),
      pemahamanPrompt: convertQualitativeToScore(
        input.ratings.pemahamanPrompt,
        'pemahamanPrompt',
      ),
      pembatasanLimitToken: convertQualitativeToScore(
        input.ratings.pembatasanLimitToken,
        'pembatasanLimitToken',
      ),
    };
    const slug = slugify(cleanName);

    if (!isDatabaseConfigured()) {
      const record: AlternativeRecord = {
        id: `custom-${Date.now().toString(36)}`,
        slug,
        name: cleanName,
        developer: cleanDev,
        description: cleanDesc,
        officialUrl: cleanUrl,
        scores,
        isLocked: false,
        createdAt: new Date().toISOString(),
      };
      memoryFallbackStore.push(record);
      return { item: record, storageMode: 'local' };
    }

    await ensureSchemaInitialized();
    const sql = getSqlClient();
    const inserted = (await sql`
      INSERT INTO alternatives (
        slug, name, developer, description, official_url,
        keandalan, kelengkapan_fitur, kemudahan_penggunaan,
        keakuratan_informasi, pemahaman_prompt, pembatasan_limit_token, is_locked
      ) VALUES (
        ${slug}, ${cleanName}, ${cleanDev}, ${cleanDesc}, ${cleanUrl},
        ${scores.keandalan}, ${scores.kelengkapanFitur}, ${scores.kemudahanPenggunaan},
        ${scores.keakuratanInformasi}, ${scores.pemahamanPrompt}, ${scores.pembatasanLimitToken},
        FALSE
      )
      RETURNING
        id, slug, name, developer, description, official_url,
        keandalan, kelengkapan_fitur, kemudahan_penggunaan,
        keakuratan_informasi, pemahaman_prompt, pembatasan_limit_token,
        is_locked, created_at
    `) as DbAlternativeRow[];

    return {
      item: mapRowToRecord(inserted[0]),
      storageMode: 'neon',
    };
  }

  public async deleteById(id: string): Promise<{
    deleted: boolean;
    storageMode: 'neon' | 'local';
  }> {
    if (!isDatabaseConfigured()) {
      const idx = memoryFallbackStore.findIndex((item) => item.id === id);
      if (idx === -1) {
        return { deleted: false, storageMode: 'local' };
      }
      if (memoryFallbackStore[idx].isLocked) {
        throw new Error('Alternatif bawaan hasil survei terkunci permanen dan tidak dapat dihapus.');
      }
      memoryFallbackStore.splice(idx, 1);
      return { deleted: true, storageMode: 'local' };
    }

    await ensureSchemaInitialized();
    const sql = getSqlClient();
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return { deleted: false, storageMode: 'neon' };
    }

    const existing = (await sql`
      SELECT id, is_locked FROM alternatives WHERE id = ${numericId} LIMIT 1
    `) as Array<{ id: number; is_locked: boolean }>;

    if (existing.length === 0) {
      return { deleted: false, storageMode: 'neon' };
    }
    if (existing[0].is_locked) {
      throw new Error('Alternatif bawaan hasil survei terkunci permanen dan tidak dapat dihapus.');
    }

    await sql`
      DELETE FROM alternatives WHERE id = ${numericId} AND is_locked = FALSE
    `;

    return { deleted: true, storageMode: 'neon' };
  }
}
