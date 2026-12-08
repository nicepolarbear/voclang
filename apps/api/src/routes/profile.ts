import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/errors.js';
import { sanitizeUser, type DbUser } from '../utils/sanitize.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';

export const profileRouter = Router();

const updateProfileSchema = z.object({
  nickname: z.string().trim().min(2).max(50),
  email: z.string().trim().email().max(100).transform((v) => v.toLowerCase()),
  password: z.string().max(128).optional(),
});

const updateLanguageSchema = z.object({
  language: z.string().trim().min(2).max(10),
});

profileRouter.patch('/profile', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid profile fields');
    }

    const { nickname, email, password } = parsed.data;
    const updates: string[] = ['nickname = ?', 'email = ?'];
    const params: unknown[] = [nickname, email];

    if (password !== undefined && password !== '') {
      if (password.trim() === '' || password.length < 4) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Password must be at least 4 non-whitespace characters');
      }
      updates.push('password = ?');
      params.push(await bcrypt.hash(password, 10));
    }

    params.push(req.userId);

    try {
      await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    } catch (err: unknown) {
      const mysqlErr = err as { code?: string };
      if (mysqlErr.code === 'ER_DUP_ENTRY') {
        throw new ApiError(409, 'DUPLICATE_ACCOUNT', 'Nickname or email is already taken');
      }
      throw err;
    }

    const [rows] = await pool.query<DbUser[]>('SELECT * FROM users WHERE id = ?', [req.userId]);
    const updated = rows[0];
    if (!updated) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
    }
    res.json(sanitizeUser(updated));
  } catch (err) {
    next(err);
  }
});

profileRouter.delete('/profile', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.userId]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

profileRouter.patch('/settings/language', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = updateLanguageSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid language code');
    }
    await pool.query('UPDATE users SET user_language = ? WHERE id = ?', [parsed.data.language, req.userId]);
    res.json({ success: true, user_language: parsed.data.language });
  } catch (err) {
    next(err);
  }
});
