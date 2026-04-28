const mongoose = require('mongoose');
const { getNextSequence } = require('./counter');

/**
 * @swagger
 * components:
 *   schemas:
 *     Membership:
 *       type: object
 *       required:
 *         - memberName
 *         - contactNumber
 *         - contactAddress
 *         - aadharCardNo
 *         - startDate
 *         - endDate
 *       properties:
 *         membershipId:
 *           type: integer
 *           description: Auto-incremented integer membership ID
 *         memberName:
 *           type: string
 *           description: Full name of the member
 *         contactNumber:
 *           type: string
 *           description: Contact phone number
 *         contactAddress:
 *           type: string
 *           description: Residential address of the member
 *         aadharCardNo:
 *           type: string
 *           description: Aadhar card number (12 digits)
 *         startDate:
 *           type: string
 *           format: date
 *           description: Membership start date
 *         endDate:
 *           type: string
 *           format: date
 *           description: Membership end date
 *         status:
 *           type: string
 *           enum: [Active, Inactive]
 *           default: Active
 *           description: Current membership status
 *         amountPending:
 *           type: number
 *           default: 0
 *           description: Outstanding fine/dues amount
 *       example:
 *         membershipId: 1
 *         memberName: "Rahul Sharma"
 *         contactNumber: "9876543210"
 *         contactAddress: "123, MG Road, Mumbai - 400001"
 *         aadharCardNo: "123456789012"
 *         startDate: "2024-01-01"
 *         endDate: "2025-01-01"
 *         status: "Active"
 *         amountPending: 0
 */
const membershipSchema = new mongoose.Schema({
    membershipId: {
        type: Number,
        unique: true
    },
    memberName: {
        type: String,
        required: [true, 'Please provide the member name'],
        trim: true
    },
    contactNumber: {
        type: String,
        required: [true, 'Please provide a contact number'],
        trim: true,
        match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit contact number']
    },
    contactAddress: {
        type: String,
        required: [true, 'Please provide a contact address'],
        trim: true
    },
    aadharCardNo: {
        type: String,
        required: [true, 'Please provide the Aadhar card number'],
        trim: true,
        unique: true,
        match: [/^[0-9]{12}$/, 'Aadhar card number must be 12 digits']
    },
    startDate: {
        type: Date,
        required: [true, 'Please provide the membership start date']
    },
    endDate: {
        type: Date,
        required: [true, 'Please provide the membership end date']
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    },
    amountPending: {
        type: Number,
        default: 0,
        min: [0, 'Amount pending cannot be negative']
    }
}, {
    timestamps: true
});

// Auto-assign membershipId before first save
membershipSchema.pre('save', async function (next) {
    if (this.isNew) {
        this.membershipId = await getNextSequence('membershipId');
    }
    next();
});

const Membership = mongoose.model('Membership', membershipSchema);

module.exports = Membership;
