import {
  getFallbackAdminCredentials,
  signAdminToken,
  verifyPassword,
} from '../../src/lib/auth';
import {
  ensureSchemaInitialized,
  getSqlClient,
  isDatabaseConfigured,
} from '../../src/lib/db';
import { ServerAlternativeRepository } from '../../src/repositories/ServerAlternativeRepository';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Username dan password wajib diisi.' });
      return;
    }

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      res.status(400).json({ error: 'Username dan password wajib diisi.' });
      return;
    }

    let authenticated = false;

    if (isDatabaseConfigured()) {
      try {
        await ensureSchemaInitialized();
        const sql = getSqlClient();
        const rows = (await sql`
          SELECT username, password_hash FROM admins WHERE username = ${cleanUsername} LIMIT 1
        `) as Array<{ username: string; password_hash: string }>;
        if (rows.length > 0 && verifyPassword(password, rows[0].password_hash)) {
          authenticated = true;
        }
      } catch (dbErr) {
        console.warn('Vercel login DB warning:', dbErr);
      }
    }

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

    const repo = new ServerAlternativeRepository();
    res.status(200).json({
      token: signAdminToken(cleanUsername),
      username: cleanUsername,
      storageMode: repo.getStorageMode(),
    });
  } catch (error) {
    console.error('Vercel /api/auth/login error:', error);
    res.status(500).json({ error: 'Terjadi gangguan saat login Admin.' });
  }
}
