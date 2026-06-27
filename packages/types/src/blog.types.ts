import { User } from './user.types';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  published: boolean;
  authorId: string;
  author: Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;
  createdAt: string;
  updatedAt: string;
}

export type CreateBlogPostInput = {
  title: string;
  content: string;
  excerpt?: string;
  published?: boolean;
};

export type UpdateBlogPostInput = Partial<CreateBlogPostInput>;
