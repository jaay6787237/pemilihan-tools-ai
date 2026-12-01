import crypto from 'node:crypto';

const DEFAULT_DEMO_SALT = 'spk_ai_survey_2026_salt';
// Hash dari password demo bawaan ('admin123') untuk mode preview tanpa database
const DEFAULT_DEMO_PASSWORD_HASH =
  'spk_ai_survey_2026_salt:1e1557e74ac30464ed8576497735018d9fe987a09c3142903d0f68cafdb190de5c10ae9d043890b1f853b6802896c42246b870160dfe9edff281438039395ad5';

// Ephemeral fallback secret jika ADMIN_JWT_SECRET tidak diset di env
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const envSecret = process.env.ADMIN_JWT_SECRET?.trim();
  return envSecret && envSecret.length > 0 ? envSecret : EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(password: string, salt = DEFAULT_DEMO_SALT): string {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function getFallbackAdminCredentials(): {
  username: string;
  passwordHash: string;
} {
  return {
    username: 'admin',
    passwordHash: DEFAULT_DEMO_PASSWORD_HASH,
  };
}

export interface AdminTokenPayload {
  sub: string;
  role: 'admin';
  exp: number;
}

export function signAdminToken(username: string, ttlMs = 1000 * 60 * 60 * 12): string {
  const payload: AdminTokenPayload = {
    sub: username,
    role: 'admin',
    exp: Date.now() + ttlMs,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminToken(authHeader?: string | null): AdminTokenPayload | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const segments = token.split('.');
  if (segments.length !== 2) return null;

  const [encodedPayload, providedSig] = segments;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as AdminTokenPayload;
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
