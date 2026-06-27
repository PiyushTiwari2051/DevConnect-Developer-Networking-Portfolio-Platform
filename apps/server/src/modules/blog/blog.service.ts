import { db } from '../../config/db';
import { ApiError } from '../../utils/ApiError';
import { CreateBlogPostInput, UpdateBlogPostInput } from '@devconnect/types';

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const randomSuffix = Math.random().toString(36).substring(2, 7);
  return `${base}-${randomSuffix}`;
}

function generateExcerpt(content: string): string {
  const plainText = content
    .replace(/[[\]]/g, '') // remove markdown brackets
    .replace(/#+\s+/g, '') // remove headers
    .replace(/[*_`]/g, ''); // remove formatting
  return plainText.substring(0, 150) + (plainText.length > 150 ? '...' : '');
}

export async function createPost(userId: string, data: CreateBlogPostInput) {
  const slug = generateSlug(data.title);
  const excerpt = data.excerpt || generateExcerpt(data.content);

  return db.blogPost.create({
    data: {
      title: data.title,
      content: data.content,
      excerpt,
      slug,
      published: data.published ?? false,
      authorId: userId,
    },
    include: {
      author: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
    },
  });
}

export async function updatePost(userId: string, postId: string, data: UpdateBlogPostInput) {
  const post = await db.blogPost.findUnique({ where: { id: postId } });
  if (!post) throw ApiError.notFound('Blog post not found');
  if (post.authorId !== userId) throw ApiError.forbidden();

  const updateData: any = {
    title: data.title,
    content: data.content,
    published: data.published,
  };

  if (data.title && data.title !== post.title) {
    updateData.slug = generateSlug(data.title);
  }

  if (data.content) {
    updateData.excerpt = data.excerpt || generateExcerpt(data.content);
  }

  return db.blogPost.update({
    where: { id: postId },
    data: updateData,
    include: {
      author: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
    },
  });
}

export async function deletePost(userId: string, postId: string) {
  const post = await db.blogPost.findUnique({ where: { id: postId } });
  if (!post) throw ApiError.notFound('Blog post not found');
  if (post.authorId !== userId) throw ApiError.forbidden();

  await db.blogPost.delete({ where: { id: postId } });
  return { id: postId };
}

export async function getPostBySlug(slug: string, currentUserId?: string) {
  const post = await db.blogPost.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
    },
  });

  if (!post) throw ApiError.notFound('Blog post not found');
  
  // Only allow author to view draft
  if (!post.published && post.authorId !== currentUserId) {
    throw ApiError.forbidden();
  }

  return post;
}

export async function getAllPosts(params: {
  page?: number;
  limit?: number;
  currentUserId?: string;
  authorId?: string;
}) {
  const page = params.page || 1;
  const limit = params.limit || 9;
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (params.authorId) {
    whereClause.authorId = params.authorId;
    // If request author is different from current user, show only published posts
    if (params.authorId !== params.currentUserId) {
      whereClause.published = true;
    }
  } else {
    // Standard listing is always published posts only
    whereClause.published = true;
  }

  const [items, total] = await Promise.all([
    db.blogPost.findMany({
      where: whereClause,
      include: {
        author: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    db.blogPost.count({ where: whereClause }),
  ]);

  const hasMore = total > skip + items.length;

  return {
    items,
    total,
    page,
    limit,
    hasMore,
  };
}
