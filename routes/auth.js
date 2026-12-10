import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { db as knex } from '../db/connection.js';
import { signToken } from '../middleware/auth.js';

const router = Router();

const NAME_RE = /^[a-zA-Z0-9_-]{3,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_COST = 12;

// Stricter buckets for credential endpoints (global limiter stays as-is).
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts — try again later' },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many registrations — try again later' },
});

// Constant fake hash so a nonexistent user costs the same CPU as a real
// bcrypt.compare — blunts user-enumeration by timing.
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO7ZbBzMCqUXOEqjCbU3jUQBOUVvUlkVe';

router.post('/register', registerLimiter, async (req, res, next) => {
  try {
    const { character_name, email, password } = req.body ?? {};

    if (typeof character_name !== 'string' || !NAME_RE.test(character_name)) {
      return res.status(400).json({
        error: 'character_name must be 3-24 characters: letters, digits, _ or -',
      });
    }
    // `__` prefix is reserved for infrastructure. The __uw_ test namespace is
    // allowed ONLY under jest (NODE_ENV=test); any other env fails closed.
    const RESERVED_RE = /^__/;
    if (
      RESERVED_RE.test(character_name) &&
      !(process.env.NODE_ENV === 'test' && character_name.startsWith('__uw_'))
    ) {
      return res.status(400).json({ error: 'Names starting with __ are reserved' });
    }
    if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
      return res.status(400).json({ error: 'A valid email is required' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const password_hash = await bcrypt.hash(password, BCRYPT_COST);

    const [user] = await knex('users')
      .insert({ character_name, email: email.toLowerCase(), password_hash })
      .returning(['id', 'character_name', 'email']);

    res.status(201).json({ user, token: signToken(user) });
  } catch (err) {
    // Postgres unique-violation — depends on which constraint fired.
    if (err.code === '23505') {
      const msg = String(err.detail || '').includes('email')
        ? 'Email already registered'
        : 'Character name already taken';
      return res.status(409).json({ error: msg });
    }
    next(err);
  }
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { character_name, password } = req.body ?? {};
    if (typeof character_name !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'character_name and password are required' });
    }

    const user = await knex('users').where({ character_name }).first();

    const hash = user?.password_hash || DUMMY_HASH;
    const passwordOk = await bcrypt.compare(password, hash).catch(() => false);

    // One uniform error for: unknown user, wrong password, legacy empty hash.
    if (!user || !user.password_hash || !passwordOk) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({
      user: { id: user.id, character_name: user.character_name },
      token: signToken(user),
    });
  } catch (err) {
    next(err);
  }
});

export default router;