const mongoose = require('mongoose');
const { getNextSequence } = require('./counter');

/**
 * @swagger
 * components:
 *   schemas:
 *     Issue:
 *       type: object
 *       required:
 *         - membershipId
 *         - productId
 *       properties:
 *         issueId:
 *           type: integer
 *           description: Auto-incremented integer issue ID
 *         membershipId:
 *           type: integer
 *           description: ID of the membership holder
 *         productId:
 *           type: integer
 *           description: ID of the product being issued
 *         status:
 *           type: string
 *           enum: [Pending, Active, Returned, Rejected]
 *           default: Pending
 *         requestDate:
 *           type: string
 *           format: date-time
 *           description: When the issue request was created
 *         issueDate:
 *           type: string
 *           format: date-time
 *           description: When the book was physically issued (set on approval)
 *         dueDate:
 *           type: string
 *           format: date-time
 *           description: Expected return date (set by admin on approval)
 *         returnDate:
 *           type: string
 *           format: date-time
 *           description: Actual return date (set on return action)
 *         finePerDay:
 *           type: number
 *           default: 5
 *           description: Fine rate in INR per overdue day
 *         fineAmount:
 *           type: number
 *           default: 0
 *           description: Total fine calculated on return
 *         finePaid:
 *           type: boolean
 *           default: false
 *           description: Whether the fine has been collected
 *         issuedBy:
 *           type: integer
 *           description: userId of the admin who approved
 *         remarks:
 *           type: string
 *           description: Optional notes (e.g. rejection reason)
 *         isOverdue:
 *           type: boolean
 *           description: Virtual — true if Active and past dueDate
 *       example:
 *         issueId: 1
 *         membershipId: 1
 *         productId: 3
 *         status: Active
 *         requestDate: "2024-04-01T09:00:00.000Z"
 *         issueDate: "2024-04-02T10:00:00.000Z"
 *         dueDate: "2024-04-16T10:00:00.000Z"
 *         returnDate: null
 *         finePerDay: 5
 *         fineAmount: 0
 *         finePaid: false
 *         issuedBy: 1
 *         isOverdue: false
 */
const issueSchema = new mongoose.Schema(
    {
        issueId: {
            type: Number,
            unique: true
        },
        membershipId: {
            type: Number,
            required: [true, 'Please provide a membershipId']
        },
        productId: {
            type: Number,
            required: [true, 'Please provide a productId']
        },
        status: {
            type: String,
            enum: ['Pending', 'Active', 'Returned', 'Rejected'],
            default: 'Pending'
        },
        requestDate: {
            type: Date,
            default: Date.now
        },
        issueDate: {
            type: Date,
            default: null
        },
        dueDate: {
            type: Date,
            default: null
        },
        returnDate: {
            type: Date,
            default: null
        },
        finePerDay: {
            type: Number,
            default: 5,
            min: [0, 'Fine per day cannot be negative']
        },
        fineAmount: {
            type: Number,
            default: 0,
            min: [0, 'Fine amount cannot be negative']
        },
        finePaid: {
            type: Boolean,
            default: false
        },
        issuedBy: {
            type: Number,
            default: null
        },
        remarks: {
            type: String,
            trim: true,
            default: null
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Virtual: isOverdue — true when Active and past dueDate
issueSchema.virtual('isOverdue').get(function () {
    if (this.status !== 'Active' || !this.dueDate) return false;
    return new Date() > new Date(this.dueDate);
});

// Auto-assign issueId before first save
issueSchema.pre('save', async function (next) {
    if (this.isNew) {
        this.issueId = await getNextSequence('issueId');
    }
    next();
});

const Issue = mongoose.model('Issue', issueSchema);

module.exports = Issue;
