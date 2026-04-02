import express from 'express';
const router = express.Router();
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/')
    .get(getCategories)
    .post(protect, authorize('admin', 'super_admin'), createCategory);

router.route('/:id')
    .put(protect, authorize('admin', 'super_admin'), updateCategory)
    .delete(protect, authorize('admin', 'super_admin'), deleteCategory);

export default router;
