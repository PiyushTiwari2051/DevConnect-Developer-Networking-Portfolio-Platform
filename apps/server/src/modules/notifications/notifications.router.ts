import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as NotificationsController from './notifications.controller';

const router = Router();

router.use(authenticate);

router.get('/', NotificationsController.list);
router.patch('/mark-all', NotificationsController.markAllRead);
router.patch('/:notificationId', NotificationsController.markRead);

export default router;
