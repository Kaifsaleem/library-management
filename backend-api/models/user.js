const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { getNextSequence } = require('./counter');

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - password
 *       properties:
 *         userId:
 *           type: integer
 *           description: Auto-incremented integer user ID
 *         isActive:
 *           type: boolean
 *           default: true
 *           description: Whether the user account is active
 *         role:
 *           type: string
 *           enum: [user, admin]
 *           default: user
 *           description: User role
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Account creation timestamp
 *       example:
 *         userId: 1
 *         isActive: true
 *         role: user
 *         createdAt: "2024-01-01T00:00:00.000Z"
 */
const userSchema = new mongoose.Schema({
    userId: {
        type: Number,
        unique: true
    },
    name: {
        type: String,
        required: [true, 'Please provide a name'],
    },
    isActive: {
        type: Boolean,
        default: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 8,
        select: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Auto-assign userId before first save
userSchema.pre('save', async function (next) {
    if (this.isNew) {
        this.userId = await getNextSequence('userId');
    }
    next();
});

// Password encryption middleware
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Method to check if password is correct
userSchema.methods.checkPassword = async function (candidatePassword, userPassword) {
    return await bcrypt.compare(candidatePassword, userPassword);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
