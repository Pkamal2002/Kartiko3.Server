import Coupon from '../models/Coupon.js';

// @desc    Get all coupons (Admin only)
// @route   GET /api/coupons
// @access  Private/Admin
export const getCoupons = async (req, res, next) => {
    try {
        const coupons = await Coupon.find().sort('-createdAt');
        res.json(coupons);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new coupon (Admin only)
// @route   POST /api/coupons
// @access  Private/Admin
export const createCoupon = async (req, res, next) => {
    try {
        const { code, discountType, discountAmount, expiryDate, minOrderValue, isActive } = req.body;
        
        const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
        if (existingCoupon) {
            res.status(400);
            throw new Error('Coupon code already exists');
        }

        const coupon = await Coupon.create({
            code: code.toUpperCase(),
            discountType,
            discountAmount,
            expiryDate,
            minOrderValue,
            isActive
        });
        
        res.status(201).json(coupon);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a coupon (Admin only)
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
export const deleteCoupon = async (req, res, next) => {
    try {
        const coupon = await Coupon.findById(req.params.id);
        if (coupon) {
            await coupon.deleteOne();
            res.json({ message: 'Coupon deleted' });
        } else {
            res.status(404);
            throw new Error('Coupon not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Validate a coupon code
// @route   POST /api/coupons/validate
// @access  Public
export const validateCoupon = async (req, res, next) => {
    try {
        const { code, orderValue } = req.body;
        const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
        
        if (!coupon) {
            res.status(404);
            throw new Error('Invalid coupon code');
        }

        if (new Date() > coupon.expiryDate) {
            res.status(400);
            throw new Error('Coupon has expired');
        }

        if (orderValue < coupon.minOrderValue) {
            res.status(400);
            throw new Error(`Minimum order value is ₹${coupon.minOrderValue}`);
        }

        res.json({
            code: coupon.code,
            discountType: coupon.discountType,
            discountAmount: coupon.discountAmount,
        });
    } catch (error) {
        next(error);
    }
};
