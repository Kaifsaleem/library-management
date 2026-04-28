const Issue = require('../models/issue');
const Product = require('../models/product');
const Membership = require('../models/membership');

// ─── Helper ──────────────────────────────────────────────────────────────────

/**
 * Calculate overdue fine in INR.
 * @param {Date} dueDate
 * @param {Date} returnDate
 * @param {number} finePerDay
 * @returns {number} fine amount (0 if returned on time)
 */
const calculateFine = (dueDate, returnDate, finePerDay) => {
    const msPerDay = 1000 * 60 * 60 * 24;
    const overdueDays = Math.ceil((new Date(returnDate) - new Date(dueDate)) / msPerDay);
    return overdueDays > 0 ? overdueDays * finePerDay : 0;
};

// ─── Create Issue Request ─────────────────────────────────────────────────────

/**
 * POST /api/issues
 * Admin creates a new issue request for a member. Status starts as Pending.
 */
exports.createIssueRequest = async (req, res) => {
    try {
        const { membershipId, productId, finePerDay, remarks } = req.body;

        // 1. Check membership exists and is active
        const membership = await Membership.findOne({ membershipId });
        if (!membership) {
            return res.status(404).json({
                status: 'fail',
                message: `No membership found with membershipId ${membershipId}`
            });
        }
        if (membership.status !== 'Active') {
            return res.status(400).json({
                status: 'fail',
                message: 'Cannot create issue for an Inactive membership'
            });
        }

        // 2. Check product exists and is available
        const product = await Product.findOne({ productId });
        if (!product) {
            return res.status(404).json({
                status: 'fail',
                message: `No product found with productId ${productId}`
            });
        }
        if (product.status !== 'Available') {
            return res.status(400).json({
                status: 'fail',
                message: `Product "${product.name}" is currently ${product.status} and cannot be issued`
            });
        }

        // 3. Check no existing pending/active issue for the same product
        const existingIssue = await Issue.findOne({
            productId,
            status: { $in: ['Pending', 'Active'] }
        });
        if (existingIssue) {
            return res.status(400).json({
                status: 'fail',
                message: `Product "${product.name}" already has an open issue request (issueId: ${existingIssue.issueId})`
            });
        }

        const issue = await Issue.create({
            membershipId,
            productId,
            finePerDay: finePerDay || 5,
            remarks: remarks || null
        });

        res.status(201).json({
            status: 'success',
            data: { issue }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

// ─── Get All Issues ───────────────────────────────────────────────────────────

/**
 * GET /api/issues
 * Query params: status, membershipId, productId, overdue
 */
exports.getAllIssues = async (req, res) => {
    try {
        const { status, membershipId, productId, overdue } = req.query;
        const filter = {};

        if (status) filter.status = status;
        if (membershipId) filter.membershipId = Number(membershipId);
        if (productId) filter.productId = Number(productId);

        // overdue=true → Active issues past their dueDate
        if (overdue === 'true') {
            filter.status = 'Active';
            filter.dueDate = { $lt: new Date() };
            filter.returnDate = null;
        }

        const issues = await Issue.find(filter).sort({ issueId: -1 });

        res.status(200).json({
            status: 'success',
            results: issues.length,
            data: { issues }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

// ─── Get Overdue Issues ───────────────────────────────────────────────────────

/**
 * GET /api/issues/overdue
 * Shortcut: all Active issues where dueDate < now
 */
exports.getOverdueIssues = async (req, res) => {
    try {
        const issues = await Issue.find({
            status: 'Active',
            dueDate: { $lt: new Date() },
            returnDate: null
        }).sort({ dueDate: 1 });

        res.status(200).json({
            status: 'success',
            results: issues.length,
            data: { issues }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

// ─── Get Single Issue ─────────────────────────────────────────────────────────

/**
 * GET /api/issues/:issueId
 */
exports.getIssue = async (req, res) => {
    try {
        const issue = await Issue.findOne({ issueId: Number(req.params.issueId) });

        if (!issue) {
            return res.status(404).json({
                status: 'fail',
                message: `No issue found with issueId ${req.params.issueId}`
            });
        }

        res.status(200).json({
            status: 'success',
            data: { issue }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

// ─── Approve Issue ────────────────────────────────────────────────────────────

/**
 * PATCH /api/issues/:issueId/approve
 * Body: { dueDate: "2024-05-01" }
 * Transitions Pending → Active, sets issueDate & dueDate, marks product as Issued.
 */
exports.approveIssue = async (req, res) => {
    try {
        const { dueDate } = req.body;

        if (!dueDate) {
            return res.status(400).json({
                status: 'fail',
                message: 'Please provide a dueDate for the issue'
            });
        }

        const issue = await Issue.findOne({ issueId: Number(req.params.issueId) });

        if (!issue) {
            return res.status(404).json({
                status: 'fail',
                message: `No issue found with issueId ${req.params.issueId}`
            });
        }

        if (issue.status !== 'Pending') {
            return res.status(400).json({
                status: 'fail',
                message: `Only Pending issues can be approved. Current status: ${issue.status}`
            });
        }

        const issueDateNow = new Date();
        if (new Date(dueDate) <= issueDateNow) {
            return res.status(400).json({
                status: 'fail',
                message: 'dueDate must be in the future'
            });
        }

        // Re-verify product is still available
        const product = await Product.findOne({ productId: issue.productId });
        if (!product || product.status !== 'Available') {
            return res.status(400).json({
                status: 'fail',
                message: `Product is no longer available (current status: ${product?.status || 'not found'})`
            });
        }

        // Update issue
        issue.status = 'Active';
        issue.issueDate = issueDateNow;
        issue.dueDate = new Date(dueDate);
        issue.issuedBy = req.user.userId;
        await issue.save();

        // Mark product as Issued
        product.status = 'Issued';
        await product.save();

        res.status(200).json({
            status: 'success',
            message: `Issue approved. "${product.name}" is now issued to membershipId ${issue.membershipId}.`,
            data: { issue }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

// ─── Reject Issue ─────────────────────────────────────────────────────────────

/**
 * PATCH /api/issues/:issueId/reject
 * Body: { remarks: "reason" } (optional)
 */
exports.rejectIssue = async (req, res) => {
    try {
        const issue = await Issue.findOne({ issueId: Number(req.params.issueId) });

        if (!issue) {
            return res.status(404).json({
                status: 'fail',
                message: `No issue found with issueId ${req.params.issueId}`
            });
        }

        if (issue.status !== 'Pending') {
            return res.status(400).json({
                status: 'fail',
                message: `Only Pending issues can be rejected. Current status: ${issue.status}`
            });
        }

        issue.status = 'Rejected';
        if (req.body.remarks) issue.remarks = req.body.remarks;
        await issue.save();

        res.status(200).json({
            status: 'success',
            message: 'Issue request rejected.',
            data: { issue }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

// ─── Return Book ──────────────────────────────────────────────────────────────

/**
 * PATCH /api/issues/:issueId/return
 * Marks the issue as Returned, calculates fine if overdue,
 * updates product status to Available, and adds fine to membership.amountPending.
 */
exports.returnBook = async (req, res) => {
    try {
        const issue = await Issue.findOne({ issueId: Number(req.params.issueId) });

        if (!issue) {
            return res.status(404).json({
                status: 'fail',
                message: `No issue found with issueId ${req.params.issueId}`
            });
        }

        if (issue.status !== 'Active') {
            return res.status(400).json({
                status: 'fail',
                message: `Only Active issues can be returned. Current status: ${issue.status}`
            });
        }

        const returnDate = new Date();
        const fine = calculateFine(issue.dueDate, returnDate, issue.finePerDay);

        // Update issue
        issue.status = 'Returned';
        issue.returnDate = returnDate;
        issue.fineAmount = fine;
        await issue.save();

        // Restore product availability
        await Product.findOneAndUpdate(
            { productId: issue.productId },
            { status: 'Available' }
        );

        // Add fine to membership's amountPending
        if (fine > 0) {
            await Membership.findOneAndUpdate(
                { membershipId: issue.membershipId },
                { $inc: { amountPending: fine } }
            );
        }

        const overdueDays = fine > 0
            ? Math.ceil((returnDate - new Date(issue.dueDate)) / (1000 * 60 * 60 * 24))
            : 0;

        res.status(200).json({
            status: 'success',
            message: fine > 0
                ? `Book returned ${overdueDays} day(s) late. Fine: ₹${fine} added to membership.`
                : 'Book returned on time. No fine.',
            data: {
                issue,
                overdueDays,
                fineAmount: fine
            }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};

// ─── Mark Fine Paid ───────────────────────────────────────────────────────────

/**
 * PATCH /api/issues/:issueId/fine-paid
 * Marks fine as collected and deducts it from membership.amountPending.
 */
exports.markFinePaid = async (req, res) => {
    try {
        const issue = await Issue.findOne({ issueId: Number(req.params.issueId) });

        if (!issue) {
            return res.status(404).json({
                status: 'fail',
                message: `No issue found with issueId ${req.params.issueId}`
            });
        }

        if (issue.status !== 'Returned') {
            return res.status(400).json({
                status: 'fail',
                message: 'Fine can only be marked paid for Returned issues'
            });
        }

        if (issue.fineAmount === 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'No fine is applicable for this issue'
            });
        }

        if (issue.finePaid) {
            return res.status(400).json({
                status: 'fail',
                message: 'Fine has already been marked as paid'
            });
        }

        issue.finePaid = true;
        await issue.save();

        // Deduct from membership pending amount
        await Membership.findOneAndUpdate(
            { membershipId: issue.membershipId },
            { $inc: { amountPending: -issue.fineAmount } }
        );

        res.status(200).json({
            status: 'success',
            message: `Fine of ₹${issue.fineAmount} marked as paid. Membership dues updated.`,
            data: { issue }
        });
    } catch (error) {
        res.status(400).json({ status: 'fail', message: error.message });
    }
};
