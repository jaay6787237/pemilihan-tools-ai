import { verifyAdminToken } from '../src/lib/auth';
import { ServerAlternativeRepository } from '../src/repositories/ServerAlternativeRepository';
import type { CreateAlternativeInput, CriterionKey, QualitativeRating } from '../src/types/spk';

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

export default async function handler(req: any, res: any) {
  const repo = new ServerAlternativeRepository();

  if (req.method === 'GET') {
    try {
      const result = await repo.findAll();
      res.status(200).json(result);
    } catch (error) {
      console.error('Vercel GET /api/alternatives error:', error);
      res.status(500).json({ error: 'Gagal memuat data alternatif.' });
    }
    return;
  }

  if (req.method === 'POST') {
    const admin = verifyAdminToken(req.headers?.authorization);
    if (!admin) {
      res.status(401).json({ error: 'Akses ditolak. Silakan login sebagai Admin.' });
      return;
    }

    try {
      const body = req.body ?? {};
      const ratings = {} as Record<CriterionKey, QualitativeRating>;
      for (const key of REQUIRED_CRITERIA) {
        const val = body.ratings?.[key];
        if (typeof val !== 'string' || !ALLOWED_RATINGS.has(val as QualitativeRating)) {
          res.status(400).json({ error: `Nilai kualitatif tidak valid untuk ${key}.` });
          return;
        }
        ratings[key] = val as QualitativeRating;
      }

      const input: CreateAlternativeInput = {
        name: String(body.name ?? ''),
        developer: String(body.developer ?? ''),
        description: String(body.description ?? ''),
        officialUrl: String(body.officialUrl ?? ''),
        ratings,
      };
      const created = await repo.create(input);
      res.status(201).json(created);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menambah alternatif.';
      res.status(400).json({ error: msg });
    }
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
