import { Router } from 'express';
import { z } from 'zod';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/errors.js';
import { sanitizeUser, type DbUser } from '../utils/sanitize.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';

export const statsRouter = Router();

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(dateStr: string): boolean {
  if (!datePattern.test(dateStr)) return false;
  const parts = dateStr.split('-').map(Number);
  const [y, m, d] = parts;
  if (!y || !m || !d) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const calendarDateSchema = z.string().refine(isValidCalendarDate, {
  message: 'Must be a valid YYYY-MM-DD date',
});

const updateStatsSchema = z.object({
  xpToAdd: z.number().int().min(0).max(10_000),
  wordsToAdd: z.number().int().min(0).max(1_000).optional(),
  clientDate: calendarDateSchema,
});

const updateTimeSchema = z.object({
  timeToAdd: z.number().int().positive().max(86_400),
  clientDate: calendarDateSchema,
});

function resolveVerifiedDate(clientDate: string): string {
  const serverNow = new Date();
  const [y, m, d] = clientDate.split('-').map(Number);
  const clientUtc = Date.UTC(y!, m! - 1, d!);
  const diffHours = Math.abs(serverNow.getTime() - clientUtc) / (1000 * 60 * 60);
  if (diffHours > 36) {
    return serverNow.toISOString().split('T')[0]!;
  }
  return clientDate;
}

function parseUtcDayMs(dateStr: string): number {
  const normalized = String(dateStr).split('T')[0]!;
  const [y, m, d] = normalized.split('-').map(Number);
  return Date.UTC(y!, m! - 1, d!);
}

statsRouter.post('/stats', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  const conn = await pool.getConnection();
  try {
    const parsed = updateStatsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid stats payload');
    }

    const { xpToAdd, wordsToAdd, clientDate } = parsed.data;
    const today = resolveVerifiedDate(clientDate);
    const wordsVal = wordsToAdd ?? 0;
    const currentHour = new Date().getHours();

    await conn.beginTransaction();

    const [rows] = await conn.query<DbUser[]>(
      'SELECT streak, last_activity FROM users WHERE id = ? FOR UPDATE',
      [req.userId],
    );
    const current = rows[0];
    if (!current) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
    }

    if (xpToAdd > 0 || wordsVal > 0) {
      await conn.query(
        `INSERT INTO hourly_logs (user_id, log_date, log_hour, xp_gained)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE xp_gained = xp_gained + VALUES(xp_gained)`,
        [req.userId, today, currentHour, xpToAdd],
      );

      await conn.query(
        `INSERT INTO activity_logs (user_id, activity_date, xp_gained, words_learned)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           xp_gained = xp_gained + VALUES(xp_gained),
           words_learned = words_learned + VALUES(words_learned)`,
        [req.userId, today, xpToAdd, wordsVal],
      );

      let newStreak = current.streak ?? 0;
      if (!current.last_activity) {
        newStreak = 1;
      } else {
        const diffInDays = Math.floor(
          (parseUtcDayMs(today) - parseUtcDayMs(String(current.last_activity))) / (1000 * 60 * 60 * 24),
        );
        if (diffInDays === 1) {
          newStreak += 1;
        } else if (diffInDays > 1) {
          newStreak = 1;
        }
      }

      await conn.query(
        `UPDATE users
         SET xp_points = COALESCE(xp_points, 0) + ?,
             learned_words = COALESCE(learned_words, 0) + ?,
             streak = ?,
             last_activity = ?
         WHERE id = ?`,
        [xpToAdd, wordsVal, newStreak, today, req.userId],
      );
    }

    const [updatedRows] = await conn.query<DbUser[]>('SELECT * FROM users WHERE id = ?', [req.userId]);
    await conn.commit();

    const updatedUser = updatedRows[0];
    if (!updatedUser) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
    }
    res.json(sanitizeUser(updatedUser));
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

statsRouter.post('/stats/time', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  const conn = await pool.getConnection();
  try {
    const parsed = updateTimeSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid time payload');
    }

    const { timeToAdd, clientDate } = parsed.data;
    const today = resolveVerifiedDate(clientDate);
    const currentHour = new Date().getHours();

    await conn.beginTransaction();

    const [rows] = await conn.query<DbUser[]>('SELECT id FROM users WHERE id = ? FOR UPDATE', [req.userId]);
    if (rows.length === 0) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
    }

    await conn.query(
      `UPDATE users
       SET total_time_seconds = COALESCE(total_time_seconds, 0) + ?,
           hours_spent = FLOOR((COALESCE(total_time_seconds, 0) + ?) / 3600)
       WHERE id = ?`,
      [timeToAdd, timeToAdd, req.userId],
    );

    await conn.query(
      `INSERT INTO activity_logs (user_id, activity_date, time_spent_seconds)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE time_spent_seconds = time_spent_seconds + VALUES(time_spent_seconds)`,
      [req.userId, today, timeToAdd],
    );

    await conn.query(
      `INSERT INTO hourly_logs (user_id, log_date, log_hour, time_spent_seconds)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE time_spent_seconds = time_spent_seconds + VALUES(time_spent_seconds)`,
      [req.userId, today, currentHour, timeToAdd],
    );

    const [updatedRows] = await conn.query<DbUser[]>('SELECT * FROM users WHERE id = ?', [req.userId]);
    await conn.commit();
    res.json(sanitizeUser(updatedRows[0]!));
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

statsRouter.get('/stats/weekly', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const startDate = typeof req.query.startDate === 'string' ? req.query.startDate : '';
    const endDate = typeof req.query.endDate === 'string' ? req.query.endDate : '';
    if (!isValidCalendarDate(startDate) || !isValidCalendarDate(endDate)) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'startDate and endDate (YYYY-MM-DD) are required');
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') AS formatted_date
       FROM activity_logs
       WHERE user_id = ? AND activity_date >= ? AND activity_date <= ?`,
      [req.userId, startDate, endDate],
    );

    res.json(rows.map((r) => r.formatted_date as string));
  } catch (err) {
    next(err);
  }
});

statsRouter.get('/stats/daily', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const rawDays = typeof req.query.days === 'string' ? parseInt(req.query.days, 10) : 30;
    const days = Math.min(Math.max(Number.isNaN(rawDays) ? 30 : rawDays, 1), 365);

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') AS date,
              time_spent_seconds AS time_spent,
              xp_gained AS xp,
              words_learned AS words
       FROM activity_logs
       WHERE user_id = ?
         AND activity_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       ORDER BY activity_date ASC`,
      [req.userId, days],
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

statsRouter.get('/stats/hourly', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT log_hour AS hour,
              xp_gained AS xp,
              time_spent_seconds AS time_spent
       FROM hourly_logs
       WHERE user_id = ? AND log_date = CURDATE()
       ORDER BY log_hour ASC`,
      [req.userId],
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});
