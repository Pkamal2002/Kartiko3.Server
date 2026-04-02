import express from 'express';
const router = express.Router();
import { generateDescription, handleChatbotQuery, recommendProducts, generateAdCopy, generateNotificationCopy } from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.post('/generate-description', protect, authorize('admin', 'super_admin'), generateDescription);
router.post('/generate-ad', protect, authorize('admin', 'super_admin'), generateAdCopy);
router.post('/generate-notification', protect, authorize('admin', 'super_admin'), generateNotificationCopy);
router.post('/chat', handleChatbotQuery);
router.get('/recommend/:id', recommendProducts);

export default router;
