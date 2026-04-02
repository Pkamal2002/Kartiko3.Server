import Product from '../models/Product.js';
import Category from '../models/Category.js';
import mongoose from 'mongoose';

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
    try {
        const pageSize = 12;
        const page = Number(req.query.pageNumber) || 1;

        // Build query filter
        const query = {};
        if (req.query.keyword) {
            query.name = { $regex: req.query.keyword, $options: 'i' };
        }
        if (req.query.category && req.query.category !== 'all') {
            if (mongoose.isValidObjectId(req.query.category)) {
                query.category = req.query.category;
            } else {
                // If the frontend passed a category name (e.g., "Electronics") instead of an ID
                const categoryDoc = await Category.findOne({ name: { $regex: new RegExp(`^${req.query.category}$`, 'i') } });
                query.category = categoryDoc ? categoryDoc._id : new mongoose.Types.ObjectId();
            }
        }
        if (req.query.minPrice || req.query.maxPrice) {
            query.price = {};
            if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
        }

        // Build sort object
        const sortOptions = {};
        if (req.query.sortBy) {
            if (req.query.sortBy === 'price_asc') sortOptions.price = 1;
            else if (req.query.sortBy === 'price_desc') sortOptions.price = -1;
            else if (req.query.sortBy === 'newest') sortOptions.createdAt = -1;
            else if (req.query.sortBy === 'rating_desc') sortOptions.ratings = -1;
        } else {
            sortOptions.createdAt = -1; // default newest
        }

        const count = await Product.countDocuments(query);
        const products = await Product.find(query)
            .populate('category', 'name')
            .sort(sortOptions)
            .limit(pageSize)
            .skip(pageSize * (page - 1));

        res.json({ products, page, pages: Math.ceil(count / pageSize) });
    } catch (error) {
        next(error);
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).populate('category', 'name');
        if (product) {
            res.json(product);
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
    try {
        const {
            name,
            price,
            description,
            images,
            category,
            stock,
            tags,
            seoTitle,
            seoDescription
        } = req.body;

        const product = new Product({
            name,
            price,
            description,
            images,
            category,
            stock,
            tags,
            seoTitle,
            seoDescription
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        next(error);
    }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
export const createProductReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            const alreadyReviewed = product.reviews.find(
                (r) => r.user.toString() === req.user._id.toString()
            );

            if (alreadyReviewed) {
                res.status(400);
                throw new Error('Product already reviewed');
            }

            const review = {
                name: req.user.name,
                rating: Number(rating),
                comment,
                user: req.user._id,
            };

            product.reviews.push(review);
            product.numOfReviews = product.reviews.length;
            product.ratings =
                product.reviews.reduce((acc, item) => item.rating + acc, 0) /
                product.reviews.length;

            await product.save();
            res.status(201).json({ message: 'Review added' });
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
    try {
        const {
            name,
            price,
            description,
            images,
            category,
            stock,
            tags,
            seoTitle,
            seoDescription
        } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name || product.name;
            product.price = price || product.price;
            product.description = description || product.description;
            if (images) product.images = images;
            product.category = category || product.category;
            product.stock = typeof stock === 'number' ? stock : product.stock;
            if (tags) product.tags = tags;
            if (seoTitle !== undefined) product.seoTitle = seoTitle;
            if (seoDescription !== undefined) product.seoDescription = seoDescription;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await product.deleteOne();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};
