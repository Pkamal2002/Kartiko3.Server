import mongoose from 'mongoose';
import User from '../models/User.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            await user.deleteOne();
            res.json({ message: 'User removed' });
        } else {
            res.status(404);
            throw new Error('User not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select('+password');

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;

            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
            });
        } else {
            res.status(404);
            throw new Error('User not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle product in wishlist
// @route   POST /api/users/wishlist
// @access  Private
export const toggleWishlist = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const productId = req.body.productId;

        const user = await User.findById(userId);
        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        const isWishlisted = user.wishlist.some(id => id.toString() === productId.toString());
        
        let update;
        if (isWishlisted) {
            update = { $pull: { wishlist: productId } };
        } else {
            update = { $addToSet: { wishlist: productId } };
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            update,
            { new: true }
        );

        res.json(updatedUser.wishlist);
    } catch (error) {
        next(error);
    }
};

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
// @access  Private
export const getWishlist = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).populate('wishlist');
        if (user) {
            res.json(user.wishlist);
        } else {
            res.status(404);
            throw new Error('User not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Add new address
// @route   POST /api/users/addresses
// @access  Private
export const addAddress = async (req, res, next) => {
    try {
        const { street, city, state, zipCode, country, phone, isDefault } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        const newAddress = {
            street,
            city,
            state,
            zipCode,
            country: country || 'India',
            phone,
            isDefault: isDefault || false
        };

        const currentAddresses = user.addresses || [];

        // If this is set as default, or if it's the first address, make it default
        if (newAddress.isDefault || currentAddresses.length === 0) {
            // Reset all others
            await User.updateOne(
                { _id: userId },
                { $set: { "addresses.$[].isDefault": false } }
            );
            newAddress.isDefault = true;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $push: { addresses: newAddress } },
            { new: true, runValidators: true }
        );

        res.status(201).json(updatedUser.addresses);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete address
// @route   DELETE /api/users/addresses/:id
// @access  Private
export const deleteAddress = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const addressId = req.params.id;

        const user = await User.findById(userId);
        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        const addressToDelete = user.addresses.id(addressId);
        if (!addressToDelete) {
            res.status(404);
            throw new Error('Address not found');
        }

        const wasDefault = addressToDelete.isDefault;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $pull: { addresses: { _id: addressId } } },
            { new: true }
        );

        // If we deleted the default address, set another one as default
        if (wasDefault && updatedUser.addresses.length > 0) {
            await User.updateOne(
                { _id: userId },
                { $set: { "addresses.0.isDefault": true } }
            );
            // Re-fetch to get accurate state
            const finalUser = await User.findById(userId);
            return res.json(finalUser.addresses);
        }

        res.json(updatedUser.addresses);
    } catch (error) {
        next(error);
    }
};

// @desc    Set default address
// @route   PATCH /api/users/addresses/:id/default
// @access  Private
export const setDefaultAddress = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const addressId = new mongoose.Types.ObjectId(req.params.id);

        // Reset all to false
        await User.updateOne(
            { _id: userId },
            { $set: { "addresses.$[].isDefault": false } }
        );

        // Set the chosen one to true
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: { "addresses.$[element].isDefault": true } },
            { 
                arrayFilters: [{ "element._id": addressId }],
                new: true 
            }
        );

        res.json(updatedUser.addresses);
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle user block status
// @route   PATCH /api/users/:id/block
// @access  Private/SuperAdmin
export const toggleUserBlock = async (req, res, next) => {
    try {
        const userToToggle = await User.findById(req.params.id);

        if (!userToToggle) {
            res.status(404);
            return next(new Error('User not found'));
        }

        // Safeguard: Prevent Super Admin from blocking self or other Super Admins
        if (userToToggle.role === 'super_admin') {
            res.status(403);
            return next(new Error('Unauthorized: Cannot block a Super Admin'));
        }

        // Use findOneAndUpdate for atomic toggle
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: { isBlocked: !userToToggle.isBlocked } },
            { new: true }
        );

        res.json({ 
            message: `User ${updatedUser.isBlocked ? 'blocked' : 'unblocked'} successfully`,
            isBlocked: updatedUser.isBlocked 
        });
    } catch (error) {
        return next(error);
    }
};
