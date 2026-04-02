import express from 'express';
const router = express.Router();
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getNotifications, getAllNotificationsAdmin, createNotification, updateNotification, deleteNotification } from '../controllers/notificationController.js';

router.route('/')
    .get(getNotifications)
    .post(protect, authorize('admin', 'super_admin'), createNotification);

router.route('/admin')
    .get(protect, authorize('admin', 'super_admin'), getAllNotificationsAdmin);

router.route('/:id')
    .put(protect, authorize('admin', 'super_admin'), updateNotification)
    .delete(protect, authorize('admin', 'super_admin'), deleteNotification);

export default router;
