import Notification from '../models/Notification.js';

// @desc    Get all active notifications
// @route   GET /api/notifications
// @access  Public
export const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ isActive: true }).sort({ createdAt: -1 });
        res.json(notifications);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all notifications (including inactive)
// @route   GET /api/notifications/admin
// @access  Private/Admin
export const getAllNotificationsAdmin = async (req, res, next) => {
    try {
        const notifications = await Notification.find({}).sort({ createdAt: -1 });
        res.json(notifications);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a notification
// @route   POST /api/notifications
// @access  Private/Admin
export const createNotification = async (req, res, next) => {
    try {
        const { title, message, type, linkUrl, isActive } = req.body;

        const notification = new Notification({
            title,
            message,
            type,
            linkUrl,
            isActive: isActive !== undefined ? isActive : true
        });

        const createdNotification = await notification.save();
        res.status(201).json(createdNotification);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a notification
// @route   PUT /api/notifications/:id
// @access  Private/Admin
export const updateNotification = async (req, res, next) => {
    try {
        const { title, message, type, linkUrl, isActive } = req.body;
        const notification = await Notification.findById(req.params.id);

        if (notification) {
            if (title) notification.title = title;
            if (message) notification.message = message;
            if (type) notification.type = type;
            if (linkUrl !== undefined) notification.linkUrl = linkUrl;
            if (isActive !== undefined) notification.isActive = isActive;

            const updatedNotification = await notification.save();
            res.json(updatedNotification);
        } else {
            res.status(404);
            throw new Error('Notification not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private/Admin
export const deleteNotification = async (req, res, next) => {
    try {
        const notification = await Notification.findById(req.params.id);

        if (notification) {
            await notification.deleteOne();
            res.json({ message: 'Notification removed successfully' });
        } else {
            res.status(404);
            throw new Error('Notification not found');
        }
    } catch (error) {
        next(error);
    }
};
