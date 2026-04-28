const mongoose = require('mongoose');
const { getNextSequence } = require('./counter');

/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       required:
 *         - name
 *         - authorName
 *         - category
 *         - cost
 *         - procurementDate
 *       properties:
 *         productId:
 *           type: integer
 *           description: Auto-incremented integer product ID
 *         name:
 *           type: string
 *           description: Name of the product (book/movie title)
 *         authorName:
 *           type: string
 *           description: Author or director name
 *         category:
 *           type: string
 *           description: Genre or category (e.g. Fiction, Drama)
 *         status:
 *           type: string
 *           enum: [Available, Issued, Lost]
 *           default: Available
 *           description: Current availability status
 *         cost:
 *           type: number
 *           description: Cost/price of the product
 *         procurementDate:
 *           type: string
 *           format: date
 *           description: Date the product was procured
 *         isBook:
 *           type: boolean
 *           default: false
 *           description: True if this product is a book
 *         isMovie:
 *           type: boolean
 *           default: false
 *           description: True if this product is a movie
 *       example:
 *         productId: 1
 *         name: "The Great Gatsby"
 *         authorName: "F. Scott Fitzgerald"
 *         category: "Fiction"
 *         status: "Available"
 *         cost: 299
 *         procurementDate: "2024-01-15"
 *         isBook: true
 *         isMovie: false
 */
const productSchema = new mongoose.Schema({
    productId: {
        type: Number,
        unique: true
    },
    name: {
        type: String,
        required: [true, 'Please provide a product name'],
        trim: true
    },
    authorName: {
        type: String,
        required: [true, 'Please provide an author or director name'],
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Please provide a category'],
        trim: true
    },
    status: {
        type: String,
        enum: ['Available', 'Issued', 'Lost'],
        default: 'Available'
    },
    cost: {
        type: Number,
        required: [true, 'Please provide the cost'],
        min: [0, 'Cost cannot be negative']
    },
    procurementDate: {
        type: Date,
        required: [true, 'Please provide the procurement date']
    },
    isBook: {
        type: Boolean,
        default: false
    },
    isMovie: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Auto-assign productId before first save
productSchema.pre('save', async function (next) {
    if (this.isNew) {
        this.productId = await getNextSequence('productId');
    }
    next();
});

// Index for search performance
productSchema.index({ name: 'text', authorName: 'text', category: 'text' });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
