import express from 'express';
const router = express.Router();
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/', getSettings);
router.put('/', protect, authorize('admin', 'super_admin'), updateSettings);

export default router;
