import { Router } from 'express';
import { z } from 'zod';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/errors.js';
import { sanitizeUser, type DbUser } from '../utils/sanitize.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';

export const masteryRouter = Router();

const submitTestSchema = z.object({
  testType: z.enum(['builtin', 'custom']),
  testId: z.number().int().positive(),
  flawlessWords: z.array(z.string().trim().min(1).max(255)).max(500),
  failedWords: z.array(z.string().trim().min(1).max(255)).max(500),
  testFlawless: z.boolean(),
  isFullTest: z.boolean(),
});

masteryRouter.get('/mastery', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const [words] = await pool.query<RowDataPacket[]>(
      'SELECT word_string, streak FROM user_word_streaks WHERE user_id = ?',
      [req.userId],
    );
    const [tests] = await pool.query<RowDataPacket[]>(
      'SELECT test_type, test_id, streak FROM user_test_streaks WHERE user_id = ?',
      [req.userId],
    );
    res.json({ words, tests });
  } catch (err) {
    next(err);
  }
});

masteryRouter.post('/mastery/submit', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  const conn = await pool.getConnection();
  try {
    const parsed = submitTestSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid test submission payload');
    }

    const { testType, testId, flawlessWords, failedWords, testFlawless, isFullTest } = parsed.data;
    const uniqueFailed = [...new Set(failedWords)];
    const uniqueFlawless = [...new Set(flawlessWords)].filter((w) => !uniqueFailed.includes(w));

    await conn.beginTransaction();

    const [userCheck] = await conn.query<DbUser[]>('SELECT id FROM users WHERE id = ? FOR UPDATE', [req.userId]);
    if (userCheck.length === 0) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
    }

    for (const word of uniqueFailed) {
      await conn.query(
        `INSERT INTO user_word_streaks (user_id, word_string, streak)
         VALUES (?, ?, 0)
         ON DUPLICATE KEY UPDATE streak = IF(streak >= 3, streak, 0)`,
        [req.userId, word],
      );
    }

    let newlyLearnedCount = 0;

    for (const word of uniqueFlawless) {
      const [rows] = await conn.query<RowDataPacket[]>(
        'SELECT streak, is_learned FROM user_word_streaks WHERE user_id = ? AND word_string = ? FOR UPDATE',
        [req.userId, word],
      );

      let newStreak = 1;
      let newlyLearned = false;
      const existing = rows[0] as { streak: number; is_learned: number } | undefined;

      if (existing) {
        newStreak = Math.min(existing.streak + 1, 3);
        if (newStreak === 3 && existing.is_learned === 0) {
          newlyLearned = true;
        }
      }

      await conn.query(
        `INSERT INTO user_word_streaks (user_id, word_string, streak, is_learned)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE streak = ?, is_learned = is_learned OR ?`,
        [req.userId, word, newStreak, newStreak === 3, newStreak, newlyLearned],
      );

      if (newlyLearned) {
        newlyLearnedCount += 1;
      }
    }

    if (newlyLearnedCount > 0) {
      await conn.query(
        'UPDATE users SET learned_words = COALESCE(learned_words, 0) + ? WHERE id = ?',
        [newlyLearnedCount, req.userId],
      );
      await conn.query(
        `INSERT INTO activity_logs (user_id, activity_date, words_learned)
         VALUES (?, CURDATE(), ?)
         ON DUPLICATE KEY UPDATE words_learned = words_learned + VALUES(words_learned)`,
        [req.userId, newlyLearnedCount],
      );
    }

    if (isFullTest) {
      if (testFlawless) {
        await conn.query(
          `INSERT INTO user_test_streaks (user_id, test_type, test_id, streak)
           VALUES (?, ?, ?, 1)
           ON DUPLICATE KEY UPDATE streak = LEAST(streak + 1, 3)`,
          [req.userId, testType, testId],
        );
      } else {
        await conn.query(
          `INSERT INTO user_test_streaks (user_id, test_type, test_id, streak)
           VALUES (?, ?, ?, 0)
           ON DUPLICATE KEY UPDATE streak = IF(streak >= 3, streak, 0)`,
          [req.userId, testType, testId],
        );
      }
    }

    const [userRows] = await conn.query<DbUser[]>('SELECT * FROM users WHERE id = ?', [req.userId]);
    await conn.commit();
    res.json({ success: true, user: sanitizeUser(userRows[0]!) });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});
