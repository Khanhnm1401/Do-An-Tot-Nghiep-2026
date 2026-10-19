import { Router } from 'express';
import * as controller from './webhooks.controller.js';

const router = Router();
router.post('/sepay', controller.sepay);
router.post('/casso', controller.casso);
router.post('/bank-transfer', controller.manualBank);
export default router;
