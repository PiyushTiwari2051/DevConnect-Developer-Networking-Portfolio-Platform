import { User } from './user.types';

export interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  coverImage: string | null;
  authorId: string;
  author: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;
  createdAt: string;
  updatedAt: string;
}

export type CreateProjectInput = {
  title: string;
  description: string;
  techStack: string[];
  liveUrl?: string;
  repoUrl?: string;
};

export type UpdateProjectInput = Partial<CreateProjectInput>;
