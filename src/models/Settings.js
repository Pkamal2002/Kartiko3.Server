import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
    gstRate: {
        type: Number,
        required: true,
        default: 18
    },
    shippingThreshold: {
        type: Number,
        required: true,
        default: 500
    },
    shippingFee: {
        type: Number,
        required: true,
        default: 50
    },
    lastUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

const Settings = mongoose.model('Settings', settingsSchema);

export default Settings;
