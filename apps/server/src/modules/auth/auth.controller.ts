import { Request, Response, NextFunction } from 'express';
import * as AuthService from './auth.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { env } from '../../config/env';
import { db } from '../../config/db';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { user, token } = await AuthService.registerUser(req.body);
    res
      .cookie('token', token, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .status(201)
      .json(ApiResponse.created({ user, token }, 'Account created successfully'));
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { user, token } = await AuthService.loginUser(req.body);
    res
      .cookie('token', token, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json(ApiResponse.ok({ user, token }, 'Logged in successfully'));
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response) {
  res
    .clearCookie('token')
    .json(ApiResponse.ok(null, 'Logged out'));
}

export async function me(req: any, res: Response, next: NextFunction) {
  try {
    const user = await db.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        location: true,
        websiteUrl: true,
        skills: true,
        createdAt: true,
        updatedAt: true,
      }
    });
    res.json(ApiResponse.ok(user));
  } catch (err) {
    next(err);
  }
}

export async function checkUsername(req: Request, res: Response, next: NextFunction) {
  try {
    const username = req.query.username as string;
    if (!username || username.length < 3) {
      return res.json(ApiResponse.ok({ available: false }));
    }
    const user = await db.user.findUnique({ where: { username } });
    res.json(ApiResponse.ok({ available: !user }));
  } catch (err) {
    next(err);
  }
}
