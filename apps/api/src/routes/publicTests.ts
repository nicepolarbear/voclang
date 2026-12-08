import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/errors.js';

export const publicTestsRouter = Router();

publicTestsRouter.get('/public-tests', async (req, res, next) => {
  try {
    let sql = 'SELECT * FROM public_word_lists WHERE 1=1';
    const params: unknown[] = [];

    const level = typeof req.query.level === 'string' ? req.query.level : undefined;
    const type = typeof req.query.type === 'string' ? req.query.type : undefined;
    const lang = typeof req.query.lang === 'string' ? req.query.lang : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;
    const limitRaw = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : NaN;

    if (level && level !== 'all') {
      sql += ' AND level = ?';
      params.push(level);
    }
    if (type && type !== 'all') {
      sql += ' AND word_type = ?';
      params.push(type);
    }
    if (lang && lang !== 'all') {
      sql += " AND (lang_to = ? OR (lang_to = 'pl' AND lang_from = ?))";
      params.push(lang, lang);
    }
    if (search) {
      const escapedSearch = search.replace(/[%_\\]/g, '\\$&');
      sql += ' AND list_name LIKE ?';
      params.push(`%${escapedSearch}%`);
    }

    sql += ' ORDER BY id DESC';

    if (!Number.isNaN(limitRaw) && limitRaw > 0) {
      sql += ' LIMIT ?';
      params.push(Math.min(limitRaw, 100));
    }

    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

publicTestsRouter.get('/public-tests/:listId', async (req, res, next) => {
  try {
    const listId = Number(req.params.listId);
    if (!Number.isInteger(listId) || listId <= 0) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid list ID');
    }

    const [listRows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM public_word_lists WHERE id = ?',
      [listId],
    );
    const list = listRows[0];
    if (!list) {
      throw new ApiError(404, 'LIST_NOT_FOUND', 'List not found');
    }

    const [words] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM public_words WHERE list_id = ? ORDER BY id ASC',
      [listId],
    );

    res.json({ list, words });
  } catch (err) {
    next(err);
  }
});
