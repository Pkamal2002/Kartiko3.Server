import express from 'express';
const router = express.Router();
import { getAnalytics, getSystemTelemetry } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/analytics')
    .get(protect, authorize('admin', 'super_admin'), getAnalytics);

router.route('/telemetry')
    .get(protect, authorize('super_admin'), getSystemTelemetry);

export default router;
