const Membership = require('../models/membership');

/**
 * Create a new membership (admin only).
 */
exports.createMembership = async (req, res) => {
    try {
        const {
            memberName,
            contactNumber,
            contactAddress,
            aadharCardNo,
            startDate,
            endDate,
            status,
            amountPending
        } = req.body;

        // Validate endDate > startDate
        if (new Date(endDate) <= new Date(startDate)) {
            return res.status(400).json({
                status: 'fail',
                message: 'End date must be after start date'
            });
        }

        const membership = await Membership.create({
            memberName,
            contactNumber,
            contactAddress,
            aadharCardNo,
            startDate,
            endDate,
            status,
            amountPending
        });

        res.status(201).json({
            status: 'success',
            data: { membership }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Update a membership (admin only).
 */
exports.updateMembership = async (req, res) => {
    try {
        // Validate endDate > startDate if both are provided
        if (req.body.startDate && req.body.endDate) {
            if (new Date(req.body.endDate) <= new Date(req.body.startDate)) {
                return res.status(400).json({
                    status: 'fail',
                    message: 'End date must be after start date'
                });
            }
        }

        const membership = await Membership.findOneAndUpdate(
            { membershipId: req.params.membershipId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!membership) {
            return res.status(404).json({
                status: 'fail',
                message: `No membership found with membershipId ${req.params.membershipId}`
            });
        }

        res.status(200).json({
            status: 'success',
            data: { membership }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Get a single membership by membershipId (admin only).
 */
exports.getMembership = async (req, res) => {
    try {
        const membership = await Membership.findOne({ membershipId: req.params.membershipId });

        if (!membership) {
            return res.status(404).json({
                status: 'fail',
                message: `No membership found with membershipId ${req.params.membershipId}`
            });
        }

        res.status(200).json({
            status: 'success',
            data: { membership }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Get all memberships (admin only).
 * Query params: status (Active/Inactive), memberName (partial search)
 */
exports.getAllMemberships = async (req, res) => {
    try {
        const { status, memberName } = req.query;
        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (memberName) {
            filter.memberName = { $regex: memberName, $options: 'i' };
        }

        const memberships = await Membership.find(filter).sort({ membershipId: 1 });

        res.status(200).json({
            status: 'success',
            results: memberships.length,
            data: { memberships }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

/**
 * Delete a membership (admin only).
 */
exports.deleteMembership = async (req, res) => {
    try {
        const membership = await Membership.findOneAndDelete({ membershipId: req.params.membershipId });

        if (!membership) {
            return res.status(404).json({
                status: 'fail',
                message: `No membership found with membershipId ${req.params.membershipId}`
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Membership deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};
