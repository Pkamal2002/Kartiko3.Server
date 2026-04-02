import express from 'express';
const router = express.Router();
import { getProducts, getProductById, createProduct, createProductReview, updateProduct, deleteProduct } from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/')
    .get(getProducts)
    .post(protect, authorize('admin', 'super_admin'), createProduct);

router.route('/:id/reviews')
    .post(protect, createProductReview);

router.route('/:id')
    .get(getProductById)
    .put(protect, authorize('admin', 'super_admin'), updateProduct)
    .delete(protect, authorize('admin', 'super_admin'), deleteProduct);

export default router;
