import { createHmac, timingSafeEqual } from 'crypto';

// In-memory rate limiter (resets per function instance, fine for personal use)
const attempts = new Map();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const getIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  'unknown';

const isRateLimited = (ip) => {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (now - entry.start > WINDOW_MS) { attempts.delete(ip); return false; }
  return entry.count >= MAX_ATTEMPTS;
};

const recordAttempt = (ip) => {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    attempts.set(ip, { count: 1, start: now });
  } else {
    entry.count += 1;
  }
};

const b64url = (buf) =>
  buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

const signJWT = (payload, secret) => {
  const header = b64url(Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body   = b64url(Buffer.from(JSON.stringify(payload)));
  const sig    = b64url(createHmac('sha256', secret).update(`${header}.${body}`).digest());
  return `${header}.${body}.${sig}`;
};

/** Timing-safe string comparison (pads shorter string to avoid length leaks) */
const safeEqual = (a, b) => {
  const aBuf = Buffer.alloc(Math.max(a.length, b.length), 0);
  const bBuf = Buffer.alloc(Math.max(a.length, b.length), 0);
  aBuf.write(a);
  bBuf.write(b);
  return timingSafeEqual(aBuf, bBuf) && a.length === b.length;
};

export default function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Troppi tentativi. Riprova tra 15 minuti.' });
  }

  const { username = '', password = '' } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: 'Credenziali mancanti' });
  }

  const validUser = process.env.ADMIN_USERNAME;
  const validPass = process.env.ADMIN_PASSWORD;
  const secret    = process.env.JWT_SECRET;

  if (!validUser || !validPass || !secret) {
    console.error('[login] Missing env vars: ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET');
    return res.status(500).json({ error: 'Configurazione server non completa' });
  }

  recordAttempt(ip);

  const ok = safeEqual(username, validUser) && safeEqual(password, validPass);
  if (!ok) {
    return res.status(401).json({ error: 'Credenziali non valide' });
  }

  // Clear failed attempts on success
  attempts.delete(ip);

  const token = signJWT(
    {
      sub: username,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30, // 30 days
    },
    secret,
  );

  return res.status(200).json({ token });
}
