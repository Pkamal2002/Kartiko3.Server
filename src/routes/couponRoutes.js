import express from 'express';
const router = express.Router();
import { getCoupons, createCoupon, deleteCoupon, validateCoupon } from '../controllers/couponController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/', protect, authorize('admin', 'super_admin'), getCoupons);
router.post('/', protect, authorize('admin', 'super_admin'), createCoupon);
router.delete('/:id', protect, authorize('admin', 'super_admin'), deleteCoupon);
router.post('/validate', validateCoupon);

export default router;
