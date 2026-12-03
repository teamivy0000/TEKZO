import { randomBytes } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Human-friendly short code such as TKZ-K7M2QX. Not a security token. */
export function generateCode(prefix: string, length = 6): string {
  const bytes = randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[(bytes[i] ?? 0) % ALPHABET.length];
  }
  return `${prefix}-${code}`;
}
