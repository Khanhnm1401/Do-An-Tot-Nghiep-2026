import { Router } from 'express';
import * as controller from './home.controller.js';

const router = Router();
router.get('/', controller.getHome);
export default router;
