import Settings from '../models/Settings.js';

// @desc    Get platform settings
// @route   GET /api/settings
// @access  Public
export const getSettings = async (req, res, next) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            // Create default settings if they don't exist
            settings = await Settings.create({
                gstRate: 18,
                shippingThreshold: 500,
                shippingFee: 50
            });
        }
        res.json(settings);
    } catch (error) {
        next(error);
    }
};

// @desc    Update platform settings
// @route   PUT /api/settings
// @access  Private/Admin
export const updateSettings = async (req, res, next) => {
    try {
        const { gstRate, shippingThreshold, shippingFee } = req.body;
        
        let settings = await Settings.findOne();
        if (settings) {
            settings.gstRate = gstRate || settings.gstRate;
            settings.shippingThreshold = shippingThreshold !== undefined ? shippingThreshold : settings.shippingThreshold;
            settings.shippingFee = shippingFee !== undefined ? shippingFee : settings.shippingFee;
            settings.lastUpdatedBy = req.user._id;
            
            const updatedSettings = await settings.save();
            res.json(updatedSettings);
        } else {
            const newSettings = await Settings.create({
                gstRate,
                shippingThreshold,
                shippingFee,
                lastUpdatedBy: req.user._id
            });
            res.json(newSettings);
        }
    } catch (error) {
        next(error);
    }
};
