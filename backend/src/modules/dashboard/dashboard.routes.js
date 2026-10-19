import { Router } from 'express';
import * as controller from './dashboard.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.use(authenticate, requireRole('admin'));
router.get('/', controller.getStats);
export default router;
