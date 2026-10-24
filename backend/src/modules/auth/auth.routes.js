import { Router } from 'express';
import * as controller from './auth.controller.js';
import { validate } from '../../middlewares/validate.js';
import { authenticate } from '../../middlewares/auth.js';
import { googleLoginSchema, loginSchema, registerSchema } from './auth.validator.js';

const router = Router();

router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.post('/google', validate(googleLoginSchema), controller.googleLogin);
router.get('/me', authenticate, controller.me);

export default router;
