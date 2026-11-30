import { Router } from 'express';
import * as controller from './marketing.controller.js';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';

const router = Router();
router.use(authenticate, requireRole('admin'));

router.get('/stats', controller.stats);
router.get('/status', controller.aiStatus);
router.get('/history', controller.history);
router.get('/campaigns', controller.listCampaigns);
router.get('/campaigns/:id', controller.getCampaign);
router.post('/analyze-product', controller.analyze);
router.post('/generate-content', controller.generateContent);
router.post('/marketing-plan', controller.plan);
router.post('/compare-rag', controller.compareRag);
router.post('/suggest-assets', controller.suggestAssets);
router.post('/suggest-assets/apply-voucher', controller.applyVoucherSuggestion);
router.post('/suggest-assets/apply-banner', controller.applyBannerSuggestion);
router.get('/contents', controller.listContents);
router.post('/contents', controller.saveContent);
router.put('/contents', controller.saveContent);
router.post('/reindex', controller.reindex);

export default router;
