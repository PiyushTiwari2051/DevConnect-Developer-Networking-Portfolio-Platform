import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as ConnectionsController from './connections.controller';

const router = Router();

router.use(authenticate);

router.post('/', ConnectionsController.sendRequest);
router.patch('/:connectionId', ConnectionsController.respond);
router.get('/', ConnectionsController.getConnections);
router.get('/pending', ConnectionsController.getPending);
router.get('/sent', ConnectionsController.getSent);
router.delete('/:connectionId', ConnectionsController.remove);

export default router;
