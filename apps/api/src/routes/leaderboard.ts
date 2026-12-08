import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../db/pool.js';

export const leaderboardRouter = Router();

const ORDER_BY_MAP: Record<string, string> = {
  xp: 'xp_points',
  time: 'total_time_seconds',
  streak: 'streak',
  learned_words: 'learned_words',
  achievements: 'xp_points',
};

leaderboardRouter.get('/leaderboard/global', async (req, res, next) => {
  try {
    const rawOffset = typeof req.query.offset === 'string' ? parseInt(req.query.offset, 10) : 0;
    const offset = Math.max(Number.isNaN(rawOffset) ? 0 : rawOffset, 0);
    const type = typeof req.query.type === 'string' ? req.query.type : 'xp';
    const orderBy = ORDER_BY_MAP[type] ?? 'xp_points';

    const [users] = await pool.query<RowDataPacket[]>(
      `SELECT id, nickname AS username, xp_points, total_time_seconds, streak, learned_words
       FROM users
       ORDER BY ${orderBy} DESC
       LIMIT 20 OFFSET ?`,
      [offset],
    );

    res.json(users);
  } catch (err) {
    next(err);
  }
});
