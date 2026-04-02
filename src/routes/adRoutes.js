import express from 'express';
const router = express.Router();
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getAds, getAllAdsAdmin, createAd, updateAd, deleteAd } from '../controllers/adController.js';

router.route('/')
    .get(getAds)
    .post(protect, authorize('admin', 'super_admin'), createAd);

router.route('/admin')
    .get(protect, authorize('admin', 'super_admin'), getAllAdsAdmin);

router.route('/:id')
    .put(protect, authorize('admin', 'super_admin'), updateAd)
    .delete(protect, authorize('admin', 'super_admin'), deleteAd);

export default router;
