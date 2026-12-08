import { Router } from 'express';
import { z } from 'zod';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/errors.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';

export const historyRouter = Router();

const addHistorySchema = z.object({
  type: z.enum(['builtin', 'custom']),
  testId: z.number().int().positive(),
  name: z.string().trim().min(1).max(255),
  langFrom: z.string().trim().min(2).max(10).optional(),
  langTo: z.string().trim().min(2).max(10).optional(),
});

historyRouter.post('/history', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = addHistorySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid test history payload');
    }

    const { type, testId, name, langFrom, langTo } = parsed.data;
    await pool.query(
      `INSERT INTO test_history (user_id, test_type, test_reference_id, test_name, lang_from, lang_to)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         last_played = CURRENT_TIMESTAMP,
         test_name = VALUES(test_name),
         lang_from = VALUES(lang_from),
         lang_to = VALUES(lang_to)`,
      [req.userId, type, testId, name, langFrom || 'pl', langTo || 'en'],
    );

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

historyRouter.get('/history', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT h.*,
              CASE WHEN h.test_type = 'builtin' THEN pl.level ELSE l.level END AS level,
              CASE WHEN h.test_type = 'builtin' THEN pl.word_type ELSE l.word_type END AS word_type
       FROM test_history h
       LEFT JOIN word_lists l ON h.test_type = 'custom' AND h.test_reference_id = l.id
       LEFT JOIN public_word_lists pl ON h.test_type = 'builtin' AND h.test_reference_id = pl.id
       WHERE h.user_id = ?
       ORDER BY h.last_played DESC
       LIMIT 20`,
      [req.userId],
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});
