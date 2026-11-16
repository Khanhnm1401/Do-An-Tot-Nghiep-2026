import { Router } from 'express';
import * as controller from './chatbot.controller.js';
import { chatbotLimiter } from '../../middlewares/rateLimit.js';

const router = Router();
router.post('/ask', chatbotLimiter, controller.ask);

export default router;
