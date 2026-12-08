import { Router } from 'express';
import { z } from 'zod';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/errors.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';

export const listsRouter = Router();

const createListSchema = z.object({
  name: z.string().trim().min(1).max(100),
  langFrom: z.string().trim().min(2).max(10),
  langTo: z.string().trim().min(2).max(10),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'mixed']).optional(),
  wordType: z.enum(['noun', 'verb', 'adjective', 'other', 'mixed']).optional(),
});

const updateListSchema = z
  .object({
    status: z.enum(['editing', 'ready']).optional(),
    name: z.string().trim().min(1).max(100).optional(),
    level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'mixed']).optional(),
    wordType: z.enum(['noun', 'verb', 'adjective', 'other', 'mixed']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required' });

const addWordSchema = z.object({
  word: z.string().trim().min(1).max(255),
  meaning: z.string().trim().min(1).max(255),
  force: z.boolean().optional(),
});

listsRouter.get('/lists', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM word_lists WHERE user_id = ? ORDER BY id DESC',
      [req.userId],
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

listsRouter.post('/lists', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  const conn = await pool.getConnection();
  try {
    const parsed = createListSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid list details');
    }

    const { name, langFrom, langTo, level, wordType } = parsed.data;
    await conn.beginTransaction();

    const [unfinished] = await conn.query<RowDataPacket[]>(
      `SELECT wl.id, wl.status
       FROM word_lists wl
       LEFT JOIN user_words uw ON wl.id = uw.list_id
       WHERE wl.user_id = ?
       GROUP BY wl.id, wl.status
       HAVING COUNT(uw.id) = 0 OR wl.status = 'editing'
       FOR UPDATE`,
      [req.userId],
    );

    const existing = unfinished[0] as { id: number } | undefined;
    if (existing) {
      throw new ApiError(409, 'UNFINISHED_LIST', 'You have an unfinished list.', {
        listId: existing.id,
      });
    }

    const [result] = await conn.query<ResultSetHeader>(
      "INSERT INTO word_lists (user_id, list_name, lang_from, lang_to, status, level, word_type) VALUES (?, ?, ?, ?, 'editing', ?, ?)",
      [req.userId, name, langFrom, langTo, level || 'mixed', wordType || 'mixed'],
    );

    await conn.commit();
    res.status(201).json({ listId: result.insertId, name });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

listsRouter.get('/lists/:listId', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const listId = Number(req.params.listId);
    if (!Number.isInteger(listId) || listId <= 0) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid list ID');
    }

    const [listRows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM word_lists WHERE id = ? AND user_id = ?',
      [listId, req.userId],
    );

    const list = listRows[0];
    if (!list) {
      throw new ApiError(404, 'LIST_NOT_FOUND', 'List not found');
    }

    const [words] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM user_words WHERE list_id = ? ORDER BY id ASC',
      [listId],
    );

    res.json({ list, words });
  } catch (err) {
    next(err);
  }
});

listsRouter.patch('/lists/:listId', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const listId = Number(req.params.listId);
    if (!Number.isInteger(listId) || listId <= 0) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid list ID');
    }

    const parsed = updateListSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Invalid list update payload');
    }

    const updates: string[] = [];
    const params: unknown[] = [];
    if (parsed.data.status) {
      updates.push('status = ?');
      params.push(parsed.data.status);
    }
    if (parsed.data.name) {
      updates.push('list_name = ?');
      params.push(parsed.data.name);
    }
    if (parsed.data.level) {
      updates.push('level = ?');
      params.push(parsed.data.level);
    }
    if (parsed.data.wordType) {
      updates.push('word_type = ?');
      params.push(parsed.data.wordType);
    }

    params.push(listId, req.userId);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE word_lists SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
      params,
    );

    if (result.affectedRows === 0) {
      throw new ApiError(404, 'LIST_NOT_FOUND', 'List not found');
    }

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

listsRouter.delete('/lists/:listId', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  const conn = await pool.getConnection();
  try {
    const listId = Number(req.params.listId);
    if (!Number.isInteger(listId) || listId <= 0) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid list ID');
    }

    await conn.beginTransaction();
    const [result] = await conn.query<ResultSetHeader>(
      'DELETE FROM word_lists WHERE id = ? AND user_id = ?',
      [listId, req.userId],
    );

    if (result.affectedRows === 0) {
      throw new ApiError(404, 'LIST_NOT_FOUND', 'List not found');
    }

    await conn.query(
      "DELETE FROM test_history WHERE user_id = ? AND test_type = 'custom' AND test_reference_id = ?",
      [req.userId, listId],
    );
    await conn.query(
      "DELETE FROM user_test_streaks WHERE user_id = ? AND test_type = 'custom' AND test_id = ?",
      [req.userId, listId],
    );

    await conn.commit();
    res.json({ success: true });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

listsRouter.post('/lists/:listId/words', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const listId = Number(req.params.listId);
    if (!Number.isInteger(listId) || listId <= 0) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid list ID');
    }

    const parsed = addWordSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Both word and meaning are required');
    }

    const [ownRows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM word_lists WHERE id = ? AND user_id = ?',
      [listId, req.userId],
    );
    if (ownRows.length === 0) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not own this list');
    }

    const { word, meaning, force } = parsed.data;
    if (!force) {
      const [dups] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM user_words WHERE list_id = ? AND (word_1 COLLATE utf8mb4_bin = ? OR word_2 COLLATE utf8mb4_bin = ?)',
        [listId, word, meaning],
      );
      if (dups.length > 0) {
        throw new ApiError(409, 'DUPLICATE_WORD', 'Duplicate word detected');
      }
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO user_words (list_id, word_1, word_2) VALUES (?, ?, ?)',
      [listId, word, meaning],
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    next(err);
  }
});

listsRouter.delete('/words/:wordId', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const wordId = Number(req.params.wordId);
    if (!Number.isInteger(wordId) || wordId <= 0) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid word ID');
    }

    const [result] = await pool.query<ResultSetHeader>(
      'DELETE uw FROM user_words uw JOIN word_lists wl ON uw.list_id = wl.id WHERE uw.id = ? AND wl.user_id = ?',
      [wordId, req.userId],
    );

    if (result.affectedRows === 0) {
      throw new ApiError(404, 'WORD_NOT_FOUND', 'Word not found');
    }

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});
