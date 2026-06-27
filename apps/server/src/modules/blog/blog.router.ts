import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as BlogController from './blog.controller';

const router = Router();

// Open routes
router.get('/', BlogController.list);
router.get('/:slug', BlogController.getBySlug);

// Authenticated routes
router.post('/', authenticate, BlogController.create);
router.patch('/:postId', authenticate, BlogController.update);
router.delete('/:postId', authenticate, BlogController.remove);

export default router;
