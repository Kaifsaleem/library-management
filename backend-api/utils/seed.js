const User = require('../models/user');
const logger = require('./logger');

/**
 * Seeds a default admin user if no users exist in the database.
 */
const seedAdmin = async () => {
    try {
        const userCount = await User.countDocuments();
        
        if (userCount === 0) {
            logger.info('No users found in database. Creating default admin...');
            
            await User.create({
                name: 'Default Admin',
                password: 'password123', // In a real app, this should be changed immediately
                role: 'admin'
            });
            
            logger.info('Default admin created successfully!');
            logger.info('Login with userId: 1 and password: password123');
        }
    } catch (error) {
        logger.error(`Error seeding admin: ${error.message}`);
    }
};

module.exports = seedAdmin;
