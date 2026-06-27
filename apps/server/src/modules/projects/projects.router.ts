import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as ProjectsController from './projects.controller';

const router = Router();

router.use(authenticate);

router.post('/', ProjectsController.create);
router.patch('/:projectId', ProjectsController.update);
router.delete('/:projectId', ProjectsController.remove);

export default router;
