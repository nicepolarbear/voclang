import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import type { ResultSetHeader } from 'mysql2';
import { pool } from '../db/pool.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/errors.js';
import { sanitizeUser, type DbUser } from '../utils/sanitize.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';

export const authRouter = Router();

const registerSchema = z.object({
  nickname: z.string().trim().min(2).max(50),
  email: z.string().trim().email().max(100).transform((v) => v.toLowerCase()),
  password: z.string().min(4).max(128),
  language: z.string().trim().min(2).max(10).optional(),
});

const loginSchema = z.object({
  loginInfo: z.string().trim().min(1),
  password: z.string().min(1),
});

function signToken(userId: number): string {
  return jwt.sign({ userId }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid registration fields');
    }

    const { nickname, email, password, language } = parsed.data;
    const userLang = language || 'en';
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const [result] = await pool.query<ResultSetHeader>(
        'INSERT INTO users (nickname, email, password, user_language, theme_color) VALUES (?, ?, ?, ?, ?)',
        [nickname, email, hashedPassword, userLang, '#00da50'],
      );

      const [rows] = await pool.query<DbUser[]>('SELECT * FROM users WHERE id = ?', [result.insertId]);
      const created = rows[0];
      if (!created) {
        throw new ApiError(500, 'USER_CREATE_FAILED', 'Could not load created user');
      }

      const token = signToken(created.id);
      res.status(201).json({ user: sanitizeUser(created), token });
    } catch (err: unknown) {
      const mysqlErr = err as { code?: string };
      if (mysqlErr.code === 'ER_DUP_ENTRY') {
        throw new ApiError(409, 'DUPLICATE_ACCOUNT', 'Nickname or email is already taken');
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Login and password are required');
    }

    const { loginInfo, password } = parsed.data;
    const [rows] = await pool.query<DbUser[]>(
      'SELECT * FROM users WHERE email = ? OR nickname = ? LIMIT 1',
      [loginInfo.toLowerCase(), loginInfo],
    );

    const user = rows[0];
    if (!user) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid login or password');
    }

    let isMatch = false;
    if (user.password.startsWith('$2')) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = constantTimeEqual(password, user.password);
      if (isMatch) {
        const upgradedHash = await bcrypt.hash(password, 10);
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [upgradedHash, user.id]);
      }
    }

    if (!isMatch) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid login or password');
    }

    const token = signToken(user.id);
    res.json({ user: sanitizeUser(user), token });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const [rows] = await pool.query<DbUser[]>('SELECT * FROM users WHERE id = ?', [req.userId]);
    const user = rows[0];
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
    }
    res.json(sanitizeUser(user));
  } catch (err) {
    next(err);
  }
});
