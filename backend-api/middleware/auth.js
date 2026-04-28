const jwt = require('jsonwebtoken');
const { promisify } = require('util');
const User = require('../models/user');
const config = require('../config');
const { decode } = require('punycode');

/**
 * Middleware to protect routes from unauthorized access
 */
exports.protect = async (req, res, next) => {
    try {
        // 1) Get token from Authorization header
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                status: 'fail',
                message: 'You are not logged in. Please log in to get access'
            });
        }

        // 2) Verify token
        const decoded = await promisify(jwt.verify)(token, config.jwtSecret);
        console.log(decoded);

        // 3) Check if user still exists
        const currentUser = await User.findById(decoded.id);
        if (!currentUser) {
            return res.status(401).json({
                status: 'fail',
                message: 'The user belonging to this token no longer exists'
            });
        }

        // Grant access to protected route
        req.user = currentUser;
        next();
    } catch (error) {
        return res.status(401).json({
            status: 'fail',
            message: 'Invalid token or token expired'
        });
    }
};

/**
 * Middleware to restrict access to certain roles
 */
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                status: 'fail',
                message: 'You do not have permission to perform this action'
            });
        }
        next();
    };
};
