import { Router } from 'express';
import { db } from '../db/connection.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const rows = await db('users').count({ count: '*' });
    res.json({ users: Number(rows[0].count) });
  } catch (err) {
    next(err);
  }
});

// Safe column list — never SELECT * (would leak password_hash).
const SAFE_COLUMNS = [
  'id', 'character_name', 'email', 'level', 'xp', 'xp_to_level',
  'hp', 'max_hp', 'energy', 'max_energy', 'zone',
];

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await db('users')
      .where({ id: req.user.sub })
      .first(SAFE_COLUMNS);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;