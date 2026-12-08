import { Router } from 'express';
import { db } from '../db/connection.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    await db.raw('SELECT 1');
    res.json({ status: 'ok', db: 'connected', uptime: process.uptime() });
  } catch (err) {
    res.status(500).json({ status: 'error', db: 'unreachable' });
  }
});

export default router;