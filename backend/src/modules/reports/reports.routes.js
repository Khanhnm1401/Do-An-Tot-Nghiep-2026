import { Router } from 'express';
import * as controller from './reports.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.use(authenticate, requireRole('admin'));
router.get('/sales', controller.sales);
router.get('/products', controller.products);
router.get('/categories', controller.categories);
router.get('/payments', controller.payments);
router.get('/inventory', controller.inventory);
router.get('/export', controller.exportExcel);
export default router;
