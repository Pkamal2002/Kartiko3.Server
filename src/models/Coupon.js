import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    discountType: {
        type: String,
        required: true,
        enum: ['percentage', 'flat'],
        default: 'percentage'
    },
    discountAmount: {
        type: Number,
        required: true
    },
    expiryDate: {
        type: Date,
        required: true
    },
    minOrderValue: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Check if coupon is valid
couponSchema.methods.isValid = function (orderValue) {
    const isExpired = new Date() > this.expiryDate;
    return this.isActive && !isExpired && orderValue >= this.minOrderValue;
};

const Coupon = mongoose.model('Coupon', couponSchema);

export default Coupon;
