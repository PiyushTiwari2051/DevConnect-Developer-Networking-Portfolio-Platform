import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { upload } from '../../middleware/upload.middleware';
import * as UsersController from './users.controller';

const router = Router();

// Open endpoints
router.get('/discover', UsersController.discover);
router.get('/profile/:username', UsersController.getProfile);

// Authenticated endpoints
router.patch('/me', authenticate, UsersController.updateProfile);
router.patch('/me/avatar', authenticate, upload.single('avatar'), UsersController.updateAvatar);
router.post('/endorse', authenticate, UsersController.endorseSkill);

export default router;
