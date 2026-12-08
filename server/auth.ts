import { createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 дней

export function adminPassword(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  return p && p.length > 0 ? p : null;
}

function secret(): string {
  // Смена пароля автоматически делает все старые сессии недействительными.
  return `${process.env.ADMIN_SECRET || ''}::${adminPassword() || ''}::elit-lash-admin`;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) {
    // сравнение одинаковой длительности, чтобы не выдавать длину
    timingSafeEqual(ba, ba);
    return false;
  }
  return timingSafeEqual(ba, bb);
}

export function checkPassword(candidate: unknown): boolean {
  const real = adminPassword();
  if (!real || typeof candidate !== 'string') return false;
  const h1 = createHmac('sha256', 'pw').update(candidate).digest('hex');
  const h2 = createHmac('sha256', 'pw').update(real).digest('hex');
  return safeEqual(h1, h2);
}

export function issueToken(nowMs: number = Date.now()): { token: string; expiresMs: number } {
  const expiresMs = nowMs + TOKEN_TTL_MS;
  const payload = b64url(JSON.stringify({ role: 'admin', exp: expiresMs }));
  return { token: `${payload}.${sign(payload)}`, expiresMs };
}

export function verifyToken(token: string | null | undefined, nowMs: number = Date.now()): boolean {
  if (!token || !adminPassword()) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  if (!safeEqual(sign(payload), sig)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number; role?: string };
    return data.role === 'admin' && typeof data.exp === 'number' && data.exp > nowMs;
  } catch {
    return false;
  }
}

export function bearer(request: Request): string | null {
  const h = request.headers.get('authorization') || '';
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1].trim() : null;
}
