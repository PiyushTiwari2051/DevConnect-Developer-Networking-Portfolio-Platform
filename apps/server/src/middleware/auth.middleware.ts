import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError';
import { db } from '../config/db';
import { env } from '../config/env';

export interface AuthRequest extends Request {
  user?: { id: string; email: string; username: string };
}

export async function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  try {
    // Parse cookies manually to avoid dependency on cookie-parser
    const cookieToken = req.headers.cookie
      ?.split(';')
      .find((c) => c.trim().startsWith('token='))
      ?.split('=')[1];

    const token = cookieToken || req.headers.authorization?.split(' ')[1];

    if (!token) throw ApiError.unauthorized();

    const payload = jwt.verify(token, env.JWT_SECRET) as {
      sub: string;
      email: string;
      username: string;
    };

    // Verify user still exists
    const user = await db.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw ApiError.unauthorized('User no longer exists');

    req.user = { id: payload.sub, email: payload.email, username: payload.username };
    next();
  } catch (err) {
    next(ApiError.unauthorized());
  }
}
