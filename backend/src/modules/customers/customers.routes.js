import { Router } from 'express';
import * as controller from './customers.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.use(authenticate, requireRole('admin'));
router.get('/', controller.list);
router.patch('/:id/toggle-active', controller.toggleActive);
router.get('/:id/orders', controller.orders);
export default router;
