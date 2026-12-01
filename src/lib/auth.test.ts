import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFallbackAdminCredentials,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from './auth';

test('Fallback admin password hash matches demo password admin123', () => {
  const creds = getFallbackAdminCredentials();
  assert.equal(creds.username, 'admin');
  assert.equal(verifyPassword('admin123', creds.passwordHash), true);
  assert.equal(verifyPassword('wrongpass', creds.passwordHash), false);
});

test('signAdminToken and verifyAdminToken roundtrip succeeds and rejects tampered tokens', () => {
  const token = signAdminToken('admin');
  const verified = verifyAdminToken(`Bearer ${token}`);
  assert.ok(verified !== null);
  assert.equal(verified.sub, 'admin');
  assert.equal(verified.role, 'admin');

  assert.equal(verifyAdminToken(`Bearer ${token}tamper`), null);
  assert.equal(verifyAdminToken(null), null);
});
