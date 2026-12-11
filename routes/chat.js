import { Router } from 'express';
import { db } from '../db/connection.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/** Recent global chat for drawer-open. Newest-last for rendering. */
router.get('/messages', requireAuth, async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
  try {
    const rows = await db('global_chat_messages as g')
      .join('users as u', 'u.id', 'g.user_id')
      .select('g.id', 'g.user_id', { characterName: 'u.character_name' }, { userId: 'g.user_id' }, 'g.body', 'g.flagged', 'g.created_at')
      .orderBy('g.created_at', 'desc')
      .orderBy('g.id', 'desc')
      .limit(limit);
    return res.json(rows.reverse());
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' });
  }
});

/** Any player may flag any message. Flags accumulate for admin review. */
router.post('/messages/:id/flag', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const count = await db('global_chat_messages')
      .where('id', id)
      .where('flagged', false)
      .update({ flagged: true, flagged_at: new Date(), flagged_by: req.user.sub });
    if (count === 0) {
      return res.status(404).json({ error: 'Message not found (or already flagged)' });
    }
    return res.status(200).json({ flagged: true });
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' });
  }
});

export default router;