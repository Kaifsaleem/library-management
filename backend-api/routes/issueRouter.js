const express = require('express');
const issueController = require('../controllers/issueController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All issue routes require authentication + admin role
router.use(authMiddleware.protect);

// ─── Overdue shortcut must be registered BEFORE /:issueId ─────────────────────

/**
 * @swagger
 * /issues/overdue:
 *   get:
 *     summary: Get all currently overdue issues (admin only)
 *     description: Returns all Active issues where dueDate is in the past and the book has not been returned.
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of overdue issues
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: object
 *                   properties:
 *                     issues:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Issue'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/overdue', issueController.getOverdueIssues);

// ─── Main CRUD routes ─────────────────────────────────────────────────────────

/**
 * @swagger
 * /issues:
 *   get:
 *     summary: Get all issues with optional filters (admin only)
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, Active, Returned, Rejected]
 *         description: Filter by issue status
 *       - in: query
 *         name: membershipId
 *         schema:
 *           type: integer
 *         description: Filter by membershipId
 *       - in: query
 *         name: productId
 *         schema:
 *           type: integer
 *         description: Filter by productId
 *       - in: query
 *         name: overdue
 *         schema:
 *           type: boolean
 *         description: If true, returns only Active issues past their dueDate
 *     responses:
 *       200:
 *         description: List of issues
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 results:
 *                   type: integer
 *                 data:
 *                   type: object
 *                   properties:
 *                     issues:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Issue'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/', issueController.getAllIssues);

/**
 * @swagger
 * /issues:
 *   post:
 *     summary: Create a new issue request (admin only)
 *     description: Creates a Pending issue request for a member. The product must be Available and the membership must be Active.
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - membershipId
 *               - productId
 *             properties:
 *               membershipId:
 *                 type: integer
 *               productId:
 *                 type: integer
 *               finePerDay:
 *                 type: number
 *                 default: 5
 *                 description: Custom fine rate in INR per overdue day (defaults to 5)
 *               remarks:
 *                 type: string
 *     responses:
 *       201:
 *         description: Issue request created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     issue:
 *                       $ref: '#/components/schemas/Issue'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.post('/', issueController.createIssueRequest);

/**
 * @swagger
 * /issues/{issueId}:
 *   get:
 *     summary: Get a single issue by issueId (admin only)
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Issue found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     issue:
 *                       $ref: '#/components/schemas/Issue'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/:issueId', issueController.getIssue);

/**
 * @swagger
 * /issues/{issueId}/approve:
 *   patch:
 *     summary: Approve a pending issue request (admin only)
 *     description: Transitions status from Pending → Active, sets issueDate to now, sets dueDate, and marks the product as Issued.
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - dueDate
 *             properties:
 *               dueDate:
 *                 type: string
 *                 format: date
 *                 description: Expected return date
 *     responses:
 *       200:
 *         description: Issue approved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     issue:
 *                       $ref: '#/components/schemas/Issue'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.patch('/:issueId/approve', issueController.approveIssue);

/**
 * @swagger
 * /issues/{issueId}/reject:
 *   patch:
 *     summary: Reject a pending issue request (admin only)
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               remarks:
 *                 type: string
 *                 description: Optional reason for rejection
 *     responses:
 *       200:
 *         description: Issue request rejected
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     issue:
 *                       $ref: '#/components/schemas/Issue'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.patch('/:issueId/reject', issueController.rejectIssue);

/**
 * @swagger
 * /issues/{issueId}/return:
 *   patch:
 *     summary: Return a book/movie (admin only)
 *     description: |
 *       Marks the issue as Returned. Automatically:
 *       - Sets returnDate to now
 *       - Calculates fine if returned after dueDate (fine = overdue days × finePerDay)
 *       - Restores product status to Available
 *       - Adds fine amount to membership.amountPending
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Book returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: "Book returned 3 day(s) late. Fine: ₹15 added to membership."
 *                 data:
 *                   type: object
 *                   properties:
 *                     issue:
 *                       $ref: '#/components/schemas/Issue'
 *                     overdueDays:
 *                       type: integer
 *                     fineAmount:
 *                       type: number
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.patch('/:issueId/return', issueController.returnBook);

/**
 * @swagger
 * /issues/{issueId}/fine-paid:
 *   patch:
 *     summary: Mark the fine on a returned issue as paid (admin only)
 *     description: Sets finePaid to true and deducts fineAmount from membership.amountPending.
 *     tags: [Admin - Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Fine marked as paid
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     issue:
 *                       $ref: '#/components/schemas/Issue'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.patch('/:issueId/fine-paid', issueController.markFinePaid);

module.exports = router;
