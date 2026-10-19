import { Router } from 'express';
import * as controller from './vouchers.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.post('/apply', authenticate, controller.apply);
export default router;

export const adminVoucherRouter = Router();
adminVoucherRouter.use(authenticate, requireRole('admin'));
adminVoucherRouter.get('/', controller.list);
adminVoucherRouter.post('/', controller.create);
adminVoucherRouter.put('/:id', controller.update);
adminVoucherRouter.delete('/:id', controller.remove);
