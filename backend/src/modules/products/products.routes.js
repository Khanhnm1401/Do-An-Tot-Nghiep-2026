import { Router } from 'express';
import * as controller from './products.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { validate } from '../../middlewares/validate.js';
import {
  createProductSchema,
  updateProductSchema,
} from './products.validator.js';

const router = Router();
router.get('/', controller.list);
router.get('/suggest', controller.suggest);
router.get('/:slug', controller.getBySlug);
export default router;

export const adminProductRouter = Router();
adminProductRouter.use(authenticate, requireRole('admin'));
adminProductRouter.get('/', controller.adminList);
adminProductRouter.get('/:id', controller.getById);
adminProductRouter.post('/', validate(createProductSchema), controller.create);
adminProductRouter.put('/:id', validate(updateProductSchema), controller.update);
adminProductRouter.delete('/:id', controller.remove);
adminProductRouter.post('/:id/restore', controller.restore);
adminProductRouter.patch('/:id/toggle-active', controller.toggleActive);
adminProductRouter.patch('/:id/toggle-featured', controller.toggleFeatured);
