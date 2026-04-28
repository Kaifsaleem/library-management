const mongoose = require('mongoose');

/**
 * Counter schema for auto-incrementing integer IDs.
 * Each document tracks the last used sequence number for a given model name.
 */
const counterSchema = new mongoose.Schema({
    _id: { type: String, required: true },  // e.g. 'userId', 'productId', 'membershipId'
    seq: { type: Number, default: 0 }
});

const Counter = mongoose.model('Counter', counterSchema);

/**
 * Returns the next sequential integer ID for the given counter name.
 * @param {string} counterName - Name of the counter (e.g. 'userId')
 * @returns {Promise<number>} The next integer ID
 */
const getNextSequence = async (counterName) => {
    const counter = await Counter.findByIdAndUpdate(
        counterName,
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    );
    return counter.seq;
};

module.exports = { Counter, getNextSequence };
