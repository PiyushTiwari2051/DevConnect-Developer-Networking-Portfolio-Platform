import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as BlogService from './blog.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { ApiError } from '../../utils/ApiError';

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { title, content, excerpt, published } = req.body;
    if (!title || !content) {
      throw ApiError.badRequest('title and content are required');
    }

    const post = await BlogService.createPost(req.user!.id, {
      title,
      content,
      excerpt,
      published,
    });
    res.status(201).json(ApiResponse.created(post, 'Blog post created successfully'));
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { postId } = req.params;
    const post = await BlogService.updatePost(req.user!.id, postId, req.body);
    res.json(ApiResponse.ok(post, 'Blog post updated successfully'));
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { postId } = req.params;
    const result = await BlogService.deletePost(req.user!.id, postId);
    res.json(ApiResponse.ok(result, 'Blog post deleted successfully'));
  } catch (err) {
    next(err);
  }
}

export async function getBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const { slug } = req.params;
    const currentUserId = (req as any).user?.id;
    const post = await BlogService.getPostBySlug(slug, currentUserId);
    res.json(ApiResponse.ok(post));
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, authorId } = req.query;
    const currentUserId = (req as any).user?.id;

    const results = await BlogService.getAllPosts({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      authorId: authorId ? String(authorId) : undefined,
      currentUserId,
    });

    res.json(ApiResponse.ok(results));
  } catch (err) {
    next(err);
  }
}
