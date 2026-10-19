import { Router } from 'express';
import * as controller from './settings.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.get('/public', controller.getPublic);
export default router;

export const adminSettingsRouter = Router();
adminSettingsRouter.use(authenticate, requireRole('admin'));
adminSettingsRouter.get('/', controller.getAll);
adminSettingsRouter.put('/', controller.update);
