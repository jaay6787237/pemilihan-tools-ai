import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getFallbackAdminCredentials,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from './src/lib/auth';
import { ensureSchemaInitialized, getSqlClient, isDatabaseConfigured } from './src/lib/db';
import { ServerAlternativeRepository } from './src/repositories/ServerAlternativeRepository';
import type { CreateAlternativeInput, CriterionKey, QualitativeRating } from './src/types/spk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_RATINGS = new Set<QualitativeRating>([
  'Sangat Baik',
  'Baik',
  'Cukup',
  'Kurang',
  'Sangat Kurang',
]);

const REQUIRED_CRITERIA: CriterionKey[] = [
  'pembatasanLimitToken',
  'kelengkapanFitur',
  'keandalan',
  'pemahamanPrompt',
  'kemudahanPenggunaan',
  'keakuratanInformasi',
];

function validateCreateBody(body: unknown): CreateAlternativeInput {
  if (!body || typeof body !== 'object') {
    throw new Error('Data alternatif tidak valid.');
  }
  const b = body as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const developer = typeof b.developer === 'string' ? b.developer.trim() : '';
  const description = typeof b.description === 'string' ? b.description.trim() : '';
  const officialUrl = typeof b.officialUrl === 'string' ? b.officialUrl.trim() : '';
  const ratingsObj = b.ratings as Record<string, unknown> | undefined;

  if (!name || !developer || !description || !officialUrl) {
    throw new Error('Semua kolom profil tools AI wajib diisi.');
  }

  if (!ratingsObj || typeof ratingsObj !== 'object') {
    throw new Error('Penilaian kualitatif untuk keenam kriteria wajib diisi.');
  }

  const ratings = {} as Record<CriterionKey, QualitativeRating>;
  for (const key of REQUIRED_CRITERIA) {
    const val = ratingsObj[key];
    if (typeof val !== 'string' || !ALLOWED_RATINGS.has(val as QualitativeRating)) {
      throw new Error(`Nilai kualitatif tidak valid untuk kriteria ${key}.`);
    }
    ratings[key] = val as QualitativeRating;
  }

  return { name, developer, description, officialUrl, ratings };
}

async function createApp() {
  const app = express();
  const repo = new ServerAlternativeRepository();

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, storageMode: repo.getStorageMode() });
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const { username, password } = (req.body ?? {}) as {
        username?: unknown;
        password?: unknown;
      };

      if (typeof username !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'Username dan password wajib diisi.' });
        return;
      }

      const cleanUsername = username.trim();
      if (!cleanUsername || !password) {
        res.status(400).json({ error: 'Username dan password wajib diisi.' });
        return;
      }

      let storedHash: string | null = null;
      let authenticated = false;

      // 1. Coba verifikasi via database jika dikonfigurasi
      if (isDatabaseConfigured()) {
        try {
          await ensureSchemaInitialized();
          const sql = getSqlClient();
          const rows = (await sql`
            SELECT username, password_hash FROM admins WHERE username = ${cleanUsername} LIMIT 1
          `) as Array<{ username: string; password_hash: string }>;

          if (rows.length > 0) {
            storedHash = rows[0].password_hash;
            if (verifyPassword(password, storedHash)) {
              authenticated = true;
            }
          }
        } catch (dbErr) {
          console.warn('Database auth query warning (falling back to local check):', dbErr);
        }
      }

      // 2. Fallback ke kredensial statis (admin / admin123) jika DB belum siap atau gagal
      if (!authenticated) {
        const fallback = getFallbackAdminCredentials();
        if (cleanUsername === fallback.username && verifyPassword(password, fallback.passwordHash)) {
          authenticated = true;
        }
      }

      if (!authenticated) {
        res.status(401).json({ error: 'Username atau password Admin tidak sesuai.' });
        return;
      }

      const token = signAdminToken(cleanUsername);
      res.json({
        token,
        username: cleanUsername,
        storageMode: repo.getStorageMode(),
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Terjadi gangguan saat memverifikasi akun Admin.' });
    }
  });

  app.get('/api/alternatives', async (_req: Request, res: Response) => {
    try {
      const result = await repo.findAll();
      res.json(result);
    } catch (error) {
      console.error('GET /api/alternatives error:', error);
      res.status(500).json({ error: 'Gagal mengambil data alternatif tools AI.' });
    }
  });

  app.post('/api/alternatives', async (req: Request, res: Response) => {
    const admin = verifyAdminToken(req.headers.authorization);
    if (!admin) {
      res.status(401).json({ error: 'Akses ditolak. Silakan login sebagai Admin.' });
      return;
    }

    try {
      const input = validateCreateBody(req.body);
      const created = await repo.create(input);
      res.status(201).json(created);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan alternatif baru.';
      res.status(400).json({ error: msg });
    }
  });

  app.delete('/api/alternatives/:id', async (req: Request, res: Response) => {
    const admin = verifyAdminToken(req.headers.authorization);
    if (!admin) {
      res.status(401).json({ error: 'Akses ditolak. Silakan login sebagai Admin.' });
      return;
    }

    try {
      const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const result = await repo.deleteById(idParam);
      if (!result.deleted && result.storageMode === 'neon') {
        res.status(404).json({ error: 'Alternatif tidak ditemukan.' });
        return;
      }
      res.json({ ok: true, storageMode: result.storageMode });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menghapus alternatif.';
      res.status(403).json({ error: msg });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build belum tersedia.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server SPK AI berjalan pada http://localhost:${port}`);
  });
}

createApp();
