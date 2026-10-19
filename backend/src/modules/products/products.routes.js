import { Router } from 'express';
import * as controller from './products.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.get('/', controller.list);
router.get('/suggest', controller.suggest);
router.get('/:slug', controller.getBySlug);
export default router;

export const adminProductRouter = Router();
adminProductRouter.use(authenticate, requireRole('admin'));
adminProductRouter.get('/', controller.adminList);
adminProductRouter.get('/:id', controller.getById);
adminProductRouter.post('/', controller.create);
adminProductRouter.put('/:id', controller.update);
adminProductRouter.delete('/:id', controller.remove);
adminProductRouter.patch('/:id/toggle-active', controller.toggleActive);
adminProductRouter.patch('/:id/toggle-featured', controller.toggleFeatured);
