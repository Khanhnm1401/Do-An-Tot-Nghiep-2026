import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes.js';
import categoryRoutes, { adminCategoryRouter } from './modules/categories/categories.routes.js';
import productRoutes, { adminProductRouter } from './modules/products/products.routes.js';
import brandRoutes, { adminBrandRouter } from './modules/brands/brands.routes.js';
import homeRoutes from './modules/home/home.routes.js';
import settingsRoutes, { adminSettingsRouter } from './modules/settings/settings.routes.js';
import cartRoutes from './modules/cart/cart.routes.js';
import addressRoutes from './modules/addresses/addresses.routes.js';
import orderRoutes, { adminOrderRouter } from './modules/orders/orders.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import stockRoutes from './modules/stock/stock.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import marketingRoutes from './modules/marketing/marketing.routes.js';
import webhookRoutes from './modules/webhooks/webhooks.routes.js';
import reviewRoutes, { adminReviewRouter } from './modules/reviews/reviews.routes.js';
import customersRoutes from './modules/customers/customers.routes.js';
import voucherRoutes, { adminVoucherRouter } from './modules/vouchers/vouchers.routes.js';
import uploadRoutes from './modules/uploads/uploads.routes.js';
import bannersRoutes from './modules/banners/banners.routes.js';
import chatRoutes, { adminChatRouter } from './modules/chat/chat.routes.js';
import chatbotRoutes from './modules/chatbot/chatbot.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'OK' });
});

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/brands', brandRoutes);
router.use('/home', homeRoutes);
router.use('/settings', settingsRoutes);
router.use('/cart', cartRoutes);
router.use('/addresses', addressRoutes);
router.use('/orders', orderRoutes);
router.use('/reviews', reviewRoutes);
router.use('/vouchers', voucherRoutes);
router.use('/chat', chatRoutes);
router.use('/chatbot', chatbotRoutes);
router.use('/webhooks', webhookRoutes);

router.use('/admin/dashboard', dashboardRoutes);
router.use('/admin/products', adminProductRouter);
router.use('/admin/categories', adminCategoryRouter);
router.use('/admin/brands', adminBrandRouter);
router.use('/admin/settings', adminSettingsRouter);
router.use('/admin/orders', adminOrderRouter);
router.use('/admin/stock', stockRoutes);
router.use('/admin/reports', reportsRoutes);
router.use('/admin/ai-marketing', marketingRoutes);
router.use('/admin/reviews', adminReviewRouter);
router.use('/admin/customers', customersRoutes);
router.use('/admin/vouchers', adminVoucherRouter);
router.use('/admin/upload', uploadRoutes);
router.use('/admin/banners', bannersRoutes);
router.use('/admin/chat', adminChatRouter);
router.use('/ai', marketingRoutes);

export default router;
