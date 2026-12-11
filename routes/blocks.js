import { Router } from 'express';
import { db } from '../db/connection.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/** Who have I blocked? Client filters messages against this list. */
router.get('/', requireAuth, async (req, res) => {
  try {
    const rows = await db('user_blocks as b')
      .join('users as u', 'u.id', 'b.blocked_id')
      .where('b.blocker_id', req.user.sub)
      .select('b.blocked_id', 'u.character_name', 'b.reason', 'b.created_at');
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' });
  }
});

/** Block a player. Idempotent — re-blocking updates the reason. */
router.post('/:userId', requireAuth, async (req, res) => {
  const { userId } = req.params;
  if (userId === req.user.sub) {
    return res.status(400).json({ error: 'Cannot block yourself' });
  }
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.slice(0, 280) : null;
  try {
    await db('user_blocks')
      .insert({ blocker_id: req.user.sub, blocked_id: userId, reason })
      .onConflict(['blocker_id', 'blocked_id'])
      .merge({ reason });
    return res.status(201).json({ blocked: true });
  } catch (err) {
    if (err.code === '23503') return res.status(404).json({ error: 'Unknown user' });
    return res.status(500).json({ error: 'Internal error' });
  }
});

/** Unblock. */
router.delete('/:userId', requireAuth, async (req, res) => {
  try {
    const count = await db('user_blocks')
      .where({ blocker_id: req.user.sub, blocked_id: req.params.userId })
      .del();
    if (count === 0) return res.status(404).json({ error: 'Not blocked' });
    return res.status(204).end();
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' });
  }
});

export default router;