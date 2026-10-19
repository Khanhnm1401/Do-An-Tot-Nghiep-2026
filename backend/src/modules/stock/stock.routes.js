import { Router } from 'express';
import * as controller from './stock.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.use(authenticate, requireRole('admin'));

router.get('/suppliers', controller.listSuppliers);
router.post('/suppliers', controller.createSupplier);

router.get('/inventory', controller.listInventory);
router.get('/receipts', controller.listReceipts);
router.get('/receipts/:id', controller.getReceipt);
router.post('/receipts', controller.createReceipt);

router.get('/issues', controller.listIssues);
router.post('/issues', controller.createIssue);

router.post('/adjust', controller.adjust);
router.get('/movements', controller.listMovements);

export default router;
