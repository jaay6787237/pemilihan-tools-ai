import {
  DEFAULT_SURVEY_ALTERNATIVES,
  convertQualitativeToScore,
} from '../data/surveySeed';
import type { AlternativeRecord, CreateAlternativeInput } from '../types/spk';

const LOCAL_CUSTOM_STORAGE_KEY = 'spk_ai_custom_alternatives_v1';

/**
 * AlternativeRepository (Client Hybrid OOP Repository)
 * ---------------------------------------------------
 * Membaca/menulis data langsung ke API backend (Neon PostgreSQL jika DATABASE_URL aktif).
 * Jika server berjalan dalam mode preview tanpa DATABASE_URL ('local'),
 * repositori otomatis menyinkronkan data tambahan ke localStorage agar tetap persisten.
 */
export class AlternativeRepository {
  private storageMode: 'neon' | 'local' = 'local';

  public getStorageMode(): 'neon' | 'local' {
    return this.storageMode;
  }

  public async getAll(): Promise<AlternativeRecord[]> {
    try {
      const response = await fetch('/api/alternatives', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Gagal memuat daftar alternatif AI.');
      }

      const data = (await response.json()) as {
        items: AlternativeRecord[];
        storageMode: 'neon' | 'local';
      };

      this.storageMode = data.storageMode;

      if (data.storageMode === 'neon') {
        return data.items;
      }

      // Gabungkan 5 data survei terkunci dengan data tambahan dari localStorage (jika ada)
      const localCustoms = this.readLocalCustoms();
      const serverCustoms = data.items.filter((item) => !item.isLocked);
      const mergedMap = new Map<string, AlternativeRecord>();

      for (const seed of DEFAULT_SURVEY_ALTERNATIVES) {
        mergedMap.set(seed.id, seed);
      }
      for (const item of [...localCustoms, ...serverCustoms]) {
        if (!item.isLocked) {
          mergedMap.set(item.id, item);
        }
      }

      const mergedList = Array.from(mergedMap.values());
      this.writeLocalCustoms(mergedList.filter((i) => !i.isLocked));
      return mergedList;
    } catch {
      this.storageMode = 'local';
      return [...DEFAULT_SURVEY_ALTERNATIVES, ...this.readLocalCustoms()];
    }
  }

  public async create(
    input: CreateAlternativeInput,
    adminToken: string,
  ): Promise<AlternativeRecord> {
    const response = await fetch('/api/alternatives', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(input),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      item?: AlternativeRecord;
      storageMode?: 'neon' | 'local';
      error?: string;
    };

    if (!response.ok) {
      throw new Error(payload.error || 'Gagal menambahkan alternatif AI baru.');
    }

    if (payload.storageMode) {
      this.storageMode = payload.storageMode;
    }

    const created =
      payload.item ?? this.buildLocalAlternativeRecord(input);

    if (this.storageMode === 'local') {
      const customs = this.readLocalCustoms();
      customs.push(created);
      this.writeLocalCustoms(customs);
    }

    return created;
  }

  public async remove(id: string, adminToken: string): Promise<void> {
    const response = await fetch(`/api/alternatives/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      const errBody = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error || 'Sesi Admin tidak valid atau telah berakhir.');
    }

    const payload = (await response.json().catch(() => ({}))) as {
      storageMode?: 'neon' | 'local';
      error?: string;
    };

    if (payload.storageMode) {
      this.storageMode = payload.storageMode;
    }

    if (this.storageMode === 'local') {
      const customs = this.readLocalCustoms().filter((item) => item.id !== id);
      this.writeLocalCustoms(customs);
      return;
    }

    if (!response.ok) {
      throw new Error(payload.error || 'Gagal menghapus alternatif AI.');
    }
  }

  private buildLocalAlternativeRecord(
    input: CreateAlternativeInput,
  ): AlternativeRecord {
    const slug = `${input.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;

    return {
      id: `custom-${Date.now().toString(36)}`,
      slug,
      name: input.name.trim(),
      developer: input.developer.trim(),
      description: input.description.trim(),
      officialUrl: input.officialUrl.trim(),
      scores: {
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
      },
      isLocked: false,
      createdAt: new Date().toISOString(),
    };
  }

  private readLocalCustoms(): AlternativeRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(LOCAL_CUSTOM_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as AlternativeRecord[];
      return Array.isArray(parsed) ? parsed.filter((a) => !a.isLocked) : [];
    } catch {
      return [];
    }
  }

  private writeLocalCustoms(items: AlternativeRecord[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        LOCAL_CUSTOM_STORAGE_KEY,
        JSON.stringify(items),
      );
    } catch {
      // Abaikan jika kuota penyimpanan browser penuh
    }
  }
}
