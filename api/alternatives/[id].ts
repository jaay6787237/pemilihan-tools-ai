import { verifyAdminToken } from '../../src/lib/auth';
import { ServerAlternativeRepository } from '../../src/repositories/ServerAlternativeRepository';

export default async function handler(req: any, res: any) {
  if (req.method !== 'DELETE') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const admin = verifyAdminToken(req.headers?.authorization);
  if (!admin) {
    res.status(401).json({ error: 'Akses ditolak. Silakan login sebagai Admin.' });
    return;
  }

  try {
    const repo = new ServerAlternativeRepository();
    const id = Array.isArray(req.query?.id) ? req.query.id[0] : String(req.query?.id ?? '');
    const result = await repo.deleteById(id);
    if (!result.deleted && result.storageMode === 'neon') {
      res.status(404).json({ error: 'Alternatif tidak ditemukan.' });
      return;
    }
    res.status(200).json({ ok: true, storageMode: result.storageMode });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Gagal menghapus alternatif.';
    res.status(403).json({ error: msg });
  }
}
