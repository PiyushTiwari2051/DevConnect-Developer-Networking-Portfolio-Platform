import { db } from '../../config/db';
import { ApiError } from '../../utils/ApiError';

export async function getNotifications(userId: string) {
  return db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
}

export async function markAllAsRead(userId: string) {
  return db.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}

export async function markAsRead(userId: string, notificationId: string) {
  const notif = await db.notification.findUnique({ where: { id: notificationId } });
  if (!notif) throw ApiError.notFound('Notification not found');
  if (notif.userId !== userId) throw ApiError.forbidden();

  return db.notification.update({
    where: { id: notificationId },
    data: { read: true },
  });
}
