import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../../config/db';
import { ApiError } from '../../utils/ApiError';
import type { RegisterInput, LoginInput } from './auth.schema';
import { env } from '../../config/env';

function signToken(userId: string, email: string, username: string): string {
  return jwt.sign(
    { sub: userId, email, username },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function registerUser(input: RegisterInput) {
  const existing = await db.user.findFirst({
    where: { OR: [{ email: input.email }, { username: input.username }] },
  });

  if (existing) {
    if (existing.email === input.email) throw ApiError.conflict('Email already registered');
    throw ApiError.conflict('Username already taken');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await db.user.create({
    data: {
      email: input.email,
      username: input.username,
      displayName: input.displayName,
      passwordHash,
    },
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
    },
  });

  const token = signToken(user.id, user.email, user.username);
  return { user, token };
}

export async function loginUser(input: LoginInput) {
  const user = await db.user.findUnique({ where: { email: input.email } });

  if (!user || !user.passwordHash) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) throw ApiError.unauthorized('Invalid email or password');

  const token = signToken(user.id, user.email, user.username);

  const { passwordHash, githubId, ...safeUser } = user;
  return { user: safeUser, token };
}
