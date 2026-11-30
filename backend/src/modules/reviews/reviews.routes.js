import { Router } from 'express';
import * as controller from './reviews.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.get('/product/:productId', controller.listByProduct);
router.get('/eligibility/:productId', authenticate, controller.eligibility);
router.post('/', authenticate, controller.create);
export default router;

export const adminReviewRouter = Router();
adminReviewRouter.use(authenticate, requireRole('admin'));
adminReviewRouter.get('/', controller.adminList);
adminReviewRouter.patch('/:id/toggle-hidden', controller.toggleHidden);
