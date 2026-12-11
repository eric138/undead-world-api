import { Router } from 'express';
import { db } from '../db/connection.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/bans', requireAdmin, async (req, res) => {
  const { user_id, reason, expires_at = null } = req.body ?? {};
  if (!user_id || !reason) {
    return res.status(400).json({ error: 'user_id and reason are required' });
  }
  try {
    await db('bans').insert({ user_id, reason, banned_by: req.user.sub, expires_at });
    const kicked = kickUser(user_id); // sever live sockets NOW
    return res.status(201).json({ banned: true, sockets_kicked: kicked });
  } catch (err) {
    if (err.code === '23503') return res.status(404).json({ error: 'Unknown user' });
    return res.status(500).json({ error: 'Internal error' });
  }
});

export default router;