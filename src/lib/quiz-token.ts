import 'server-only';
import crypto from 'node:crypto';

const secret = process.env.QUIZ_SECRET || process.env.TMDB_API_KEY || 'watchify-local-secret';
const key = crypto.createHash('sha256').update(secret).digest();

export interface QuizTokenPayload {
  i: string;
  c: number;
  a: string;
  e: number;
}

/** Encrypted + authenticated so the correct option is never exposed to the browser. */
export function signQuizToken(payload: QuizTokenPayload): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64url')).join('.');
}

export function verifyQuizToken(token: string): QuizTokenPayload | null {
  try {
    const [ivPart, tagPart, dataPart] = token.split('.');
    if (!ivPart || !tagPart || !dataPart) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivPart, 'base64url'));
    decipher.setAuthTag(Buffer.from(tagPart, 'base64url'));
    const json = Buffer.concat([decipher.update(Buffer.from(dataPart, 'base64url')), decipher.final()]).toString('utf8');
    const payload = JSON.parse(json) as QuizTokenPayload;
    if (!payload.i || typeof payload.c !== 'number' || !payload.a || payload.e < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
