import jwt from 'jsonwebtoken';
import { db } from '../db/connection.js';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  // Fail loud at boot, not at first request.
  throw new Error('JWT_SECRET is missing — add it to .env');
}

/** Sign a short payload; expiry comes from env so tests can shorten it. */
export function signToken(user) {
  return jwt.sign(
    { sub: user.id, name: user.character_name },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/** Express middleware: verifies Bearer token, rejects banned users, attaches req.user. */
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET); // { sub, name, iat, exp }
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  // Ban enforcement: stateless JWTs can't be revoked, so every request re-checks.
  const ban = await db('bans')
    .where('user_id', payload.sub)
    .where((q) => q.whereNull('expires_at').orWhere('expires_at', '>', new Date()))
    .first();

  if (ban) {
    return res.status(403).json({ error: 'Account suspended' });
  }

  req.user = payload;
  next();
}

/** Admin gate for this phase: ADMIN_UUIDS env var (comma-separated users.id uuids). */
export function requireAdmin(req, res, next) {
  const admins = (process.env.ADMIN_UUIDS || '').split(',').map((id) => id.trim()).filter(Boolean);
  if (!req.user || !admins.includes(req.user.sub)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}