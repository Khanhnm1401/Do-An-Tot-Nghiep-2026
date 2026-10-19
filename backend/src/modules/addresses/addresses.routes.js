import { Router } from 'express';
import * as controller from './addresses.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { createAddressSchema, updateAddressSchema } from './addresses.validator.js';

const router = Router();
router.use(authenticate);
router.get('/', controller.list);
router.post('/', validate(createAddressSchema), controller.create);
router.put('/:id', validate(updateAddressSchema), controller.update);
router.delete('/:id', controller.remove);
export default router;
