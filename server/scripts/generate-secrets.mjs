#!/usr/bin/env node
/**
 * Generate strong production secrets (no side effects; prints to stdout).
 *
 * Use for rotating JWT_SECRET / OTP_HASH_SECRET / ADMIN_VERIFICATION_PASSWORD.
 * Pipe output into your secret manager; never commit real values.
 *
 *   node server/scripts/generate-secrets.mjs
 */
import { randomBytes } from 'node:crypto';

const secret = (bytes = 48) => randomBytes(bytes).toString('hex');

const keys = ['JWT_SECRET', 'OTP_HASH_SECRET', 'ADMIN_VERIFICATION_PASSWORD', 'AUTH_COOKIE_SECRET'];

for (const key of keys) {
  process.stdout.write(`${key}=${secret()}\n`);
}
