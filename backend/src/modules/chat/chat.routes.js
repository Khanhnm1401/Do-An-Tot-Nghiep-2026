import { Router } from 'express';
import * as controller from './chat.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.use(authenticate);

router.get('/my-conversation', requireRole('customer'), controller.myConversation);
router.post('/messages', controller.sendMessage);
router.get('/conversations/:id/messages', controller.getMessages);

export const adminChatRouter = Router();
adminChatRouter.use(authenticate, requireRole('admin'));
adminChatRouter.get('/conversations', controller.listConversations);
adminChatRouter.get('/conversations/:id/messages', controller.getMessages);
adminChatRouter.post('/messages', controller.sendMessage);

export default router;
