import express from 'express';
const router = express.Router();
import {
    addOrderItems,
    getMyOrders,
    generateRazorpayOrder,
    verifyRazorpayPayment,
    getOrders,
    updateOrderToDelivered,
    getRazorpayKey,
    getOrderById,
    updateOrderStatus
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/config/razorpay').get(protect, getRazorpayKey);

router.route('/')
    .post(protect, addOrderItems)
    .get(protect, authorize('admin', 'super_admin'), getOrders);

router.route('/myorders').get(protect, getMyOrders);
router.route('/razorpay').post(protect, generateRazorpayOrder);
router.route('/verify').post(protect, verifyRazorpayPayment);

router.route('/:id').get(protect, getOrderById);
router.route('/:id/deliver').put(protect, authorize('admin', 'super_admin'), updateOrderToDelivered);
router.route('/:id/status').put(protect, authorize('admin', 'super_admin'), updateOrderStatus);

export default router;
