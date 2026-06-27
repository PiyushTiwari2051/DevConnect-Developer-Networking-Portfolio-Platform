import { db } from '../../config/db';
import { ApiError } from '../../utils/ApiError';
import { CreateProjectInput, UpdateProjectInput } from '@devconnect/types';

export async function createProject(userId: string, data: CreateProjectInput) {
  return db.project.create({
    data: {
      title: data.title,
      description: data.description,
      techStack: data.techStack,
      liveUrl: data.liveUrl || null,
      repoUrl: data.repoUrl || null,
      authorId: userId,
    },
    include: {
      author: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
    },
  });
}

export async function updateProject(userId: string, projectId: string, data: UpdateProjectInput) {
  const project = await db.project.findUnique({ where: { id: projectId } });
  if (!project) throw ApiError.notFound('Project not found');
  if (project.authorId !== userId) throw ApiError.forbidden();

  return db.project.update({
    where: { id: projectId },
    data: {
      title: data.title,
      description: data.description,
      techStack: data.techStack,
      liveUrl: data.liveUrl,
      repoUrl: data.repoUrl,
    },
    include: {
      author: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
    },
  });
}

export async function deleteProject(userId: string, projectId: string) {
  const project = await db.project.findUnique({ where: { id: projectId } });
  if (!project) throw ApiError.notFound('Project not found');
  if (project.authorId !== userId) throw ApiError.forbidden();

  await db.project.delete({ where: { id: projectId } });
  return { id: projectId };
}
