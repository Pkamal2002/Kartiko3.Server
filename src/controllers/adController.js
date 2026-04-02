import Ad from '../models/Ad.js';

// @desc    Get all active ads
// @route   GET /api/ads
// @access  Public
export const getAds = async (req, res, next) => {
    try {
        const ads = await Ad.find({ isActive: true }).sort({ createdAt: -1 });
        res.json(ads);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all ads (including inactive)
// @route   GET /api/ads/admin
// @access  Private/Admin
export const getAllAdsAdmin = async (req, res, next) => {
    try {
        const ads = await Ad.find({}).sort({ createdAt: -1 });
        res.json(ads);
    } catch (error) {
        next(error);
    }
};

// @desc    Create an ad
// @route   POST /api/ads
// @access  Private/Admin
export const createAd = async (req, res, next) => {
    try {
        const { title, imageUrl, linkUrl, isActive } = req.body;

        const ad = new Ad({
            title,
            imageUrl,
            linkUrl,
            isActive: isActive !== undefined ? isActive : true
        });

        const createdAd = await ad.save();
        res.status(201).json(createdAd);
    } catch (error) {
        next(error);
    }
};

// @desc    Update an ad
// @route   PUT /api/ads/:id
// @access  Private/Admin
export const updateAd = async (req, res, next) => {
    try {
        const { title, imageUrl, linkUrl, isActive } = req.body;
        const ad = await Ad.findById(req.params.id);

        if (ad) {
            ad.title = title || ad.title;
            ad.imageUrl = imageUrl || ad.imageUrl;
            ad.linkUrl = linkUrl !== undefined ? linkUrl : ad.linkUrl;
            if (isActive !== undefined) ad.isActive = isActive;

            const updatedAd = await ad.save();
            res.json(updatedAd);
        } else {
            res.status(404);
            throw new Error('Ad not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete an ad
// @route   DELETE /api/ads/:id
// @access  Private/Admin
export const deleteAd = async (req, res, next) => {
    try {
        const ad = await Ad.findById(req.params.id);

        if (ad) {
            await ad.deleteOne();
            res.json({ message: 'Ad removed successfully' });
        } else {
            res.status(404);
            throw new Error('Ad not found');
        }
    } catch (error) {
        next(error);
    }
};
