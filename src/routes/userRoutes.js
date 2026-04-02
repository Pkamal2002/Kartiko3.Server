import express from 'express';
const router = express.Router();
import { 
    getUsers, 
    deleteUser, 
    updateUserProfile, 
    toggleUserBlock, 
    toggleWishlist, 
    getWishlist, 
    addAddress, 
    deleteAddress, 
    setDefaultAddress 
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/')
    .get(protect, authorize('super_admin'), getUsers);

router.route('/profile')
    .put(protect, updateUserProfile);

router.route('/wishlist')
    .get(protect, getWishlist)
    .post(protect, toggleWishlist);

router.route('/addresses')
    .post(protect, addAddress);

router.route('/addresses/:id')
    .delete(protect, deleteAddress);

router.route('/addresses/:id/default')
    .patch(protect, setDefaultAddress);

router.route('/:id')
    .delete(protect, authorize('super_admin'), deleteUser);

router.route('/:id/block')
    .patch(protect, authorize('super_admin'), toggleUserBlock);

export default router;
