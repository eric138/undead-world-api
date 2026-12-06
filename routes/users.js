import { Router } from 'express';
import { db } from '../db/connection.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const rows = await db('users').count({ count: '*' });
    res.json({ users: Number(rows[0].count) });
  } catch (err) {
    next(err);
  }
});

export default router;