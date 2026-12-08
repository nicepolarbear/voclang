import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/errors.js';

export interface AuthenticatedRequest extends Request {
  userId?: number;
}

interface JwtPayload {
  userId?: unknown;
}

export function authenticateToken(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;

  if (!token) {
    next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
    return;
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret, {
      algorithms: ['HS256'],
    }) as JwtPayload;

    if (
      typeof payload !== 'object' ||
      payload === null ||
      typeof payload.userId !== 'number' ||
      !Number.isInteger(payload.userId) ||
      payload.userId <= 0
    ) {
      next(new ApiError(401, 'INVALID_TOKEN', 'Invalid authentication token'));
      return;
    }

    req.userId = payload.userId;
    next();
  } catch {
    next(new ApiError(401, 'INVALID_TOKEN', 'Invalid or expired authentication token'));
  }
}
