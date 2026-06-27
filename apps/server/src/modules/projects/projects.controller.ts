import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as ProjectsService from './projects.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { ApiError } from '../../utils/ApiError';

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { title, description, techStack, liveUrl, repoUrl } = req.body;
    if (!title || !description || !techStack) {
      throw ApiError.badRequest('title, description, and techStack are required');
    }

    const project = await ProjectsService.createProject(req.user!.id, {
      title,
      description,
      techStack,
      liveUrl,
      repoUrl,
    });
    res.status(201).json(ApiResponse.created(project, 'Project created successfully'));
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { projectId } = req.params;
    const project = await ProjectsService.updateProject(req.user!.id, projectId, req.body);
    res.json(ApiResponse.ok(project, 'Project updated successfully'));
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { projectId } = req.params;
    const result = await ProjectsService.deleteProject(req.user!.id, projectId);
    res.json(ApiResponse.ok(result, 'Project deleted successfully'));
  } catch (err) {
    next(err);
  }
}
