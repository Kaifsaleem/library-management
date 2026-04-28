const Product = require('../models/product');

/**
 * Create a new product (admin only).
 */
exports.createProduct = async (req, res) => {
    try {
        const { name, authorName, category, status, cost, procurementDate, isBook, isMovie } = req.body;

        // Validate that product is either book or movie (not both, not neither)
        if (isBook && isMovie) {
            return res.status(400).json({
                status: 'fail',
                message: 'A product cannot be both a book and a movie'
            });
        }
        if (!isBook && !isMovie) {
            return res.status(400).json({
                status: 'fail',
                message: 'A product must be either a book or a movie'
            });
        }

        const product = await Product.create({
            name,
            authorName,
            category,
            status,
            cost,
            procurementDate,
            isBook: !!isBook,
            isMovie: !!isMovie
        });

        res.status(201).json({
            status: 'success',
            data: { product }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Update a product (admin only).
 */
exports.updateProduct = async (req, res) => {
    try {
        const { isBook, isMovie } = req.body;

        // Validate book/movie flags if provided
        if (isBook !== undefined || isMovie !== undefined) {
            const bookVal = isBook !== undefined ? isBook : false;
            const movieVal = isMovie !== undefined ? isMovie : false;

            if (bookVal && movieVal) {
                return res.status(400).json({
                    status: 'fail',
                    message: 'A product cannot be both a book and a movie'
                });
            }
            if (!bookVal && !movieVal) {
                return res.status(400).json({
                    status: 'fail',
                    message: 'A product must be either a book or a movie'
                });
            }
        }

        const product = await Product.findOneAndUpdate(
            { productId: req.params.productId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                status: 'fail',
                message: `No product found with productId ${req.params.productId}`
            });
        }

        res.status(200).json({
            status: 'success',
            data: { product }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Get a single product by productId.
 */
exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findOne({ productId: req.params.productId });

        if (!product) {
            return res.status(404).json({
                status: 'fail',
                message: `No product found with productId ${req.params.productId}`
            });
        }

        res.status(200).json({
            status: 'success',
            data: { product }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Get all products with optional search filters.
 * Query params: search (text), category, isBook, isMovie, status
 */
exports.getAllProducts = async (req, res) => {
    try {
        const { search, category, isBook, isMovie, status } = req.query;

        const filter = {};

        // Text search on name, authorName, category
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { authorName: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }

        if (category) {
            filter.category = { $regex: category, $options: 'i' };
        }

        if (isBook !== undefined) {
            filter.isBook = isBook === 'true';
        }

        if (isMovie !== undefined) {
            filter.isMovie = isMovie === 'true';
        }

        if (status) {
            filter.status = status;
        }

        const products = await Product.find(filter).sort({ productId: 1 });

        res.status(200).json({
            status: 'success',
            results: products.length,
            data: { products }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Delete a product (admin only) — marks status as 'Lost' (soft delete).
 * For hard delete, use deleteOne.
 */
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({ productId: req.params.productId });

        if (!product) {
            return res.status(404).json({
                status: 'fail',
                message: `No product found with productId ${req.params.productId}`
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Product deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};
