import { db } from '../../config/db';
import { ApiError } from '../../utils/ApiError';
import { emitToUser } from '../../socket/socket.handler';

export async function getUserByUsername(username: string, currentUserId?: string) {
  const user = await db.user.findUnique({
    where: { username },
    include: {
      projects: {
        orderBy: { createdAt: 'desc' },
      },
      blogPosts: {
        where: currentUserId
          ? { OR: [{ published: true }, { authorId: currentUserId }] }
          : { published: true },
        orderBy: { createdAt: 'desc' },
      },
      endorsementsReceived: {
        include: {
          endorser: { select: { id: true, displayName: true, username: true, avatarUrl: true } },
        },
      },
    },
  });

  if (!user) throw ApiError.notFound('User not found');

  // Calculate connection status relative to current user
  let connectionStatus: string | null = null;
  let connectionId: string | null = null;

  if (currentUserId && currentUserId !== user.id) {
    const connection = await db.connection.findFirst({
      where: {
        OR: [
          { requesterId: currentUserId, addresseeId: user.id },
          { requesterId: user.id, addresseeId: currentUserId },
        ],
      },
    });

    if (connection) {
      connectionStatus = connection.status; // 'PENDING' | 'ACCEPTED' | 'REJECTED'
      connectionId = connection.id;
    }
  }

  const { passwordHash, githubId, ...safeUser } = user;

  // Group endorsements by skill
  const skillEndorsements = safeUser.skills.map((skill) => {
    const endorsementsForSkill = user.endorsementsReceived.filter(
      (e) => e.skill.toLowerCase() === skill.toLowerCase()
    );
    return {
      skill,
      count: endorsementsForSkill.length,
      endorsers: endorsementsForSkill.map((e) => e.endorser),
    };
  });

  return {
    ...safeUser,
    connectionStatus,
    connectionId,
    skillEndorsements,
  };
}

export async function updateProfile(userId: string, data: any) {
  const user = await db.user.update({
    where: { id: userId },
    data: {
      displayName: data.displayName,
      bio: data.bio,
      location: data.location,
      websiteUrl: data.websiteUrl,
      skills: data.skills,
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
  return user;
}

export async function updateAvatar(userId: string, avatarUrl: string) {
  return db.user.update({
    where: { id: userId },
    data: { avatarUrl },
    select: { avatarUrl: true },
  });
}

export async function endorseSkill(endorserId: string, endorsedId: string, skill: string) {
  if (endorserId === endorsedId) {
    throw ApiError.badRequest('You cannot endorse your own skills');
  }

  // Ensure skill exists on target user profile
  const targetUser = await db.user.findUnique({ where: { id: endorsedId } });
  if (!targetUser) throw ApiError.notFound('User not found');
  
  const hasSkill = targetUser.skills.some(
    (s) => s.toLowerCase() === skill.toLowerCase()
  );
  if (!hasSkill) throw ApiError.badRequest('User does not have this skill listed');

  const existing = await db.endorsement.findUnique({
    where: {
      endorserId_endorsedId_skill: {
        endorserId,
        endorsedId,
        skill,
      },
    },
  });

  if (existing) {
    throw ApiError.conflict('You have already endorsed this skill');
  }

  const endorsement = await db.endorsement.create({
    data: { endorserId, endorsedId, skill },
    include: {
      endorser: { select: { displayName: true } },
    },
  });

  // Create notification
  const notification = await db.notification.create({
    data: {
      userId: endorsedId,
      type: 'SKILL_ENDORSED',
      message: `${endorsement.endorser.displayName} endorsed you for "${skill}"`,
      metadata: { endorserId, skill },
    },
  });

  // Push notifications
  emitToUser(endorsedId, 'notification:new', notification);
  emitToUser(endorsedId, 'skill:endorsed', { skill, endorserId });

  return endorsement;
}

export async function discoverUsers(params: {
  skills?: string[];
  location?: string;
  page?: number;
  limit?: number;
  currentUserId?: string;
}) {
  const page = params.page || 1;
  const limit = params.limit || 9;
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  // Exclude current user from results if authenticated
  if (params.currentUserId) {
    whereClause.id = { not: params.currentUserId };
  }

  // Filter by skills (hasSome matches if user has any of the filtered skills)
  if (params.skills && params.skills.length > 0) {
    whereClause.skills = { hasSome: params.skills };
  }

  // Filter by location (case-insensitive substring)
  if (params.location && params.location.trim() !== '') {
    whereClause.location = { contains: params.location.trim(), mode: 'insensitive' };
  }

  const [items, total] = await Promise.all([
    db.user.findMany({
      where: whereClause,
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        location: true,
        skills: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    db.user.count({ where: whereClause }),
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
