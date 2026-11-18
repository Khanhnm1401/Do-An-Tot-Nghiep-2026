import { Router } from 'express';
import * as controller from './auth.controller.js';
import { validate } from '../../middlewares/validate.js';
import { authenticate } from '../../middlewares/auth.js';
import {
  authEmailLimiter,
  authLimiter,
} from '../../middlewares/rateLimit.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  updateProfileSchema,
  verifyEmailSchema,
} from './auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), controller.register);
router.post('/login', authLimiter, validate(loginSchema), controller.login);
router.post('/google', authLimiter, validate(googleLoginSchema), controller.googleLogin);
router.post(
  '/forgot-password',
  authEmailLimiter,
  validate(forgotPasswordSchema),
  controller.forgotPassword,
);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), controller.resetPassword);
router.post('/verify-email', authLimiter, validate(verifyEmailSchema), controller.verifyEmail);
router.post(
  '/resend-verification',
  authEmailLimiter,
  validate(resendVerificationSchema),
  controller.resendVerification,
);
router.get('/me', authenticate, controller.me);
router.put(
  '/me',
  authenticate,
  validate(updateProfileSchema),
  controller.updateProfile,
);
router.post(
  '/change-password',
  authenticate,
  authLimiter,
  validate(changePasswordSchema),
  controller.changePassword,
);

export default router;
