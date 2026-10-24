import { Router } from 'express';
import * as controller from './chatbot.controller.js';

const router = Router();
router.post('/ask', controller.ask);

export default router;
