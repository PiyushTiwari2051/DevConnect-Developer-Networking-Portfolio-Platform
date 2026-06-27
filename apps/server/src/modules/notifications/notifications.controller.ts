import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as NotificationsService from './notifications.service';
import { ApiResponse } from '../../utils/ApiResponse';

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const notifications = await NotificationsService.getNotifications(req.user!.id);
    res.json(ApiResponse.ok(notifications));
  } catch (err) {
    next(err);
  }
}

export async function markAllRead(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await NotificationsService.markAllAsRead(req.user!.id);
    res.json(ApiResponse.ok(result, 'All notifications marked as read'));
  } catch (err) {
    next(err);
  }
}

export async function markRead(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { notificationId } = req.params;
    const notification = await NotificationsService.markAsRead(req.user!.id, notificationId);
    res.json(ApiResponse.ok(notification, 'Notification marked as read'));
  } catch (err) {
    next(err);
  }
}
