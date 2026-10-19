import { Router } from 'express';
import * as controller from './categories.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.get('/', controller.listTree);
export default router;

export const adminCategoryRouter = Router();
adminCategoryRouter.use(authenticate, requireRole('admin'));
adminCategoryRouter.get('/', controller.adminList);
adminCategoryRouter.post('/', controller.create);
adminCategoryRouter.put('/:id', controller.update);
adminCategoryRouter.delete('/:id', controller.remove);
