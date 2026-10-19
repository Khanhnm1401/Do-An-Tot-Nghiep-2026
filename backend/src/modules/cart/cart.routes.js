import { Router } from 'express';
import * as controller from './cart.controller.js';
import { authenticate } from '../../middlewares/auth.js';

const router = Router();
router.use(authenticate);
router.get('/', controller.getCart);
router.post('/', controller.addItem);
router.put('/:productId', controller.updateItem);
router.delete('/:productId', controller.removeItem);
router.delete('/', controller.clearCart);
router.post('/merge', controller.mergeCart);
export default router;
