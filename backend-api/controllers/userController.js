const jwt = require('jsonwebtoken');
const User = require('../models/user');
const config = require('../config');

// Helper function to sign JWT token
const signToken = (id) => {
    return jwt.sign({ id }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn
    });
};

/**
 * Create a new user (signup).
 * The very first user ever registered automatically becomes admin.
 */
exports.signup = async (req, res) => {
    try {
        const { name, password } = req.body;

        const userCount = await User.countDocuments();
        const role = userCount === 0 ? 'admin' : 'user';

        const newUser = await User.create({ name, password, role });

        // Remove password from output
        newUser.password = undefined;

        const token = signToken(newUser._id);
        console.log(token);


        res.status(201).json({
            status: 'success',
            token,
            data: { user: newUser }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Log in a user using userId (integer) + password.
 */
exports.login = async (req, res) => {
    try {
        const { userId, password } = req.body;

        if (!userId || !password) {
            return res.status(400).json({
                status: 'fail',
                message: 'Please provide userId and password'
            });
        }

        const user = await User.findOne({ userId }).select('+password');

        if (!user || !(await user.checkPassword(password, user.password))) {
            return res.status(401).json({
                status: 'fail',
                message: 'Incorrect userId or password'
            });
        }

        // Check if account is active
        if (!user.isActive) {
            return res.status(403).json({
                status: 'fail',
                message: 'Your account has been deactivated. Please contact an admin.'
            });
        }

        const token = signToken(user._id);
        user.password = undefined;

        res.status(200).json({
            status: 'success',
            token,
            data: { user }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Get current user profile.
 */
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.status(200).json({
            status: 'success',
            data: { user }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Get all users (admin only).
 */
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ userId: 1 });

        res.status(200).json({
            status: 'success',
            results: users.length,
            data: { users }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Get a single user by userId (integer) — admin only.
 */
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findOne({ userId: req.params.userId });

        if (!user) {
            return res.status(404).json({
                status: 'fail',
                message: `No user found with userId ${req.params.userId}`
            });
        }

        res.status(200).json({
            status: 'success',
            data: { user }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Update a user's isActive or role — admin only.
 */
exports.updateUser = async (req, res) => {
    try {
        const allowedFields = ['isActive', 'role'];
        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'Please provide at least one field to update: isActive, role'
            });
        }

        const user = await User.findOneAndUpdate(
            { userId: req.params.userId },
            updateData,
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                status: 'fail',
                message: `No user found with userId ${req.params.userId}`
            });
        }

        res.status(200).json({
            status: 'success',
            data: { user }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};
