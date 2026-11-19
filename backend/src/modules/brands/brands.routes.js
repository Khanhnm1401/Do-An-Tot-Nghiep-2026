import { Router } from 'express';
import * as controller from './brands.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.get('/', controller.listPublic);
router.get('/:id', controller.getById);
export default router;

export const adminBrandRouter = Router();
adminBrandRouter.use(authenticate, requireRole('admin'));
adminBrandRouter.get('/', controller.list);
adminBrandRouter.post('/', controller.create);
adminBrandRouter.put('/:id', controller.update);
adminBrandRouter.delete('/:id', controller.remove);
