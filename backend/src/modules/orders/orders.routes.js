import { Router } from 'express';
import * as controller from './orders.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { validate } from '../../middlewares/validate.js';
import {
  createOrderSchema,
  cancelOrderSchema,
  updateStatusSchema,
} from './orders.validator.js';

const router = Router();
router.use(authenticate);
router.post('/', validate(createOrderSchema), controller.create);
router.get('/my', controller.myOrders);
router.get('/:code/invoice.pdf', controller.invoicePdf);
router.get('/:code', controller.getMine);
router.post('/:code/cancel', validate(cancelOrderSchema), controller.cancel);
router.post('/:code/paid-notify', controller.notifyPaid);
export default router;

export const adminOrderRouter = Router();
adminOrderRouter.use(authenticate, requireRole('admin'));
adminOrderRouter.get('/', controller.adminList);
adminOrderRouter.get('/:id', controller.adminGet);
adminOrderRouter.patch('/:id/status', validate(updateStatusSchema), controller.updateStatus);
adminOrderRouter.patch('/:id/confirm-payment', controller.confirmPayment);
