import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as UsersService from './users.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { ApiError } from '../../utils/ApiError';
import { uploadImage } from '../../config/cloudinary';
import fs from 'fs';

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const { username } = req.params;
    // Safely check if req has user (from authenticate middleware)
    const currentUserId = (req as any).user?.id;
    const profile = await UsersService.getUserByUsername(username, currentUserId);
    res.json(ApiResponse.ok(profile));
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await UsersService.updateProfile(req.user!.id, req.body);
    res.json(ApiResponse.ok(user, 'Profile updated successfully'));
  } catch (err) {
    next(err);
  }
}

export async function updateAvatar(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw ApiError.badRequest('No file provided');

    // Upload to Cloudinary / local fallback
    const avatarUrl = await uploadImage(req.file.path, 'avatars');

    // Clean up local temp file
    try {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    } catch (err) {
      console.error('[Upload Cleanup] Failed to delete temp file:', err);
    }

    const result = await UsersService.updateAvatar(req.user!.id, avatarUrl);
    res.json(ApiResponse.ok(result, 'Avatar updated successfully'));
  } catch (err) {
    next(err);
  }
}

export async function endorseSkill(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { userId, skill } = req.body;
    if (!userId || !skill) throw ApiError.badRequest('userId and skill are required');

    const endorsement = await UsersService.endorseSkill(req.user!.id, userId, skill);
    res.status(201).json(ApiResponse.created(endorsement, 'Skill endorsed'));
  } catch (err) {
    next(err);
  }
}

export async function discover(req: Request, res: Response, next: NextFunction) {
  try {
    const { skills, location, page, limit } = req.query;
    const currentUserId = (req as any).user?.id;

    // Parse skills query parameter
    let parsedSkills: string[] | undefined;
    if (typeof skills === 'string') {
      parsedSkills = skills.split(',').filter(Boolean);
    } else if (Array.isArray(skills)) {
      parsedSkills = skills.map(String).filter(Boolean);
    }

    const results = await UsersService.discoverUsers({
      skills: parsedSkills,
      location: location ? String(location) : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      currentUserId,
    });

    res.json(ApiResponse.ok(results));
  } catch (err) {
    next(err);
  }
}
