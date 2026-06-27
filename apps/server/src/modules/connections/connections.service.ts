import { db } from '../../config/db';
import { ApiError } from '../../utils/ApiError';
import { emitToUser } from '../../socket/socket.handler';

export async function sendConnectionRequest(requesterId: string, addresseeId: string) {
  if (requesterId === addresseeId) {
    throw ApiError.badRequest('You cannot connect with yourself');
  }

  const existing = await db.connection.findFirst({
    where: {
      OR: [
        { requesterId, addresseeId },
        { requesterId: addresseeId, addresseeId: requesterId },
      ],
    },
  });

  if (existing) {
    if (existing.status === 'ACCEPTED') throw ApiError.conflict('Already connected');
    if (existing.status === 'PENDING') throw ApiError.conflict('Request already pending');
    // If REJECTED, allow re-request by deleting old record
    if (existing.status === 'REJECTED') {
      await db.connection.delete({ where: { id: existing.id } });
    }
  }

  const connection = await db.connection.create({
    data: { requesterId, addresseeId },
    include: {
      requester: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      addressee: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
    },
  });

  // Create notification for addressee
  const notification = await db.notification.create({
    data: {
      userId: addresseeId,
      type: 'CONNECTION_REQUEST',
      message: `${connection.requester.displayName} sent you a connection request`,
      metadata: { connectionId: connection.id, requesterId },
    },
  });

  // Real-time notifications
  emitToUser(addresseeId, 'notification:new', notification);
  emitToUser(addresseeId, 'connection:request', { connection, requester: connection.requester });

  return connection;
}

export async function respondToRequest(
  connectionId: string,
  userId: string,
  action: 'ACCEPTED' | 'REJECTED'
) {
  const connection = await db.connection.findUnique({ where: { id: connectionId } });

  if (!connection) throw ApiError.notFound('Connection request not found');
  if (connection.addresseeId !== userId) throw ApiError.forbidden();
  if (connection.status !== 'PENDING') throw ApiError.badRequest('Request already resolved');

  const updated = await db.connection.update({
    where: { id: connectionId },
    data: { status: action },
    include: {
      requester: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      addressee: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
    },
  });

  if (action === 'ACCEPTED') {
    const notification = await db.notification.create({
      data: {
        userId: connection.requesterId,
        type: 'CONNECTION_ACCEPTED',
        message: `${updated.addressee.displayName} accepted your connection request`,
        metadata: { connectionId },
      },
    });

    emitToUser(connection.requesterId, 'notification:new', notification);
    emitToUser(connection.requesterId, 'connection:accepted', { connection: updated });
  }

  return updated;
}

export async function getMyConnections(userId: string) {
  return db.connection.findMany({
    where: {
      status: 'ACCEPTED',
      OR: [{ requesterId: userId }, { addresseeId: userId }],
    },
    include: {
      requester: { select: { id: true, username: true, displayName: true, avatarUrl: true, skills: true } },
      addressee: { select: { id: true, username: true, displayName: true, avatarUrl: true, skills: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getPendingRequests(userId: string) {
  return db.connection.findMany({
    where: { addresseeId: userId, status: 'PENDING' },
    include: {
      requester: { select: { id: true, username: true, displayName: true, avatarUrl: true, skills: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getSentRequests(userId: string) {
  return db.connection.findMany({
    where: { requesterId: userId, status: 'PENDING' },
    include: {
      addressee: { select: { id: true, username: true, displayName: true, avatarUrl: true, skills: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function removeConnection(userId: string, connectionId: string) {
  const connection = await db.connection.findUnique({ where: { id: connectionId } });
  if (!connection) throw ApiError.notFound('Connection not found');
  
  if (connection.requesterId !== userId && connection.addresseeId !== userId) {
    throw ApiError.forbidden();
  }

  await db.connection.delete({ where: { id: connectionId } });
  return { id: connectionId };
}
