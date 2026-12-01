import { ServerAlternativeRepository } from '../src/repositories/ServerAlternativeRepository';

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

  res.status(405).json({ error: 'Method not allowed' });
}
