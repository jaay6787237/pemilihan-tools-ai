import { DEFAULT_SURVEY_ALTERNATIVES } from '../data/surveySeed';
import type { AlternativeRecord } from '../types/spk';

/**
 * AlternativeRepository (Client Hybrid OOP Repository)
 * ---------------------------------------------------
 * Membaca data alternatif dari API backend (Neon PostgreSQL jika DATABASE_URL aktif).
 * Jika server berjalan dalam mode preview tanpa DATABASE_URL ('local') atau jaringan
 * tidak tersedia, repositori otomatis kembali ke 5 data empiris survei bawaan.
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
      if (Array.isArray(data.items) && data.items.length > 0) {
        return data.items;
      }

      return DEFAULT_SURVEY_ALTERNATIVES;
    } catch {
      this.storageMode = 'local';
      return DEFAULT_SURVEY_ALTERNATIVES;
    }
  }
}
