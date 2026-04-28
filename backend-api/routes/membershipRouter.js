const express = require('express');
const membershipController = require('../controllers/membershipController');
const authMiddleware = require('../middleware/auth');
const validators = require('../middleware/validators');

const router = express.Router();

// All membership routes require authentication + admin role
router.use(authMiddleware.protect);

/**
 * @swagger
 * /memberships:
 *   get:
 *     summary: Get all memberships (admin only)
 *     tags: [Admin - Memberships]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Active, Inactive]
 *         description: Filter by membership status
 *       - in: query
 *         name: memberName
 *         schema:
 *           type: string
 *         description: Partial name search (case-insensitive)
 *     responses:
 *       200:
 *         description: List of memberships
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
 *                     memberships:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Membership'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/', membershipController.getAllMemberships);

/**
 * @swagger
 * /memberships/{membershipId}:
 *   get:
 *     summary: Get a single membership by membershipId (admin only)
 *     tags: [Admin - Memberships]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: membershipId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Integer membership ID
 *     responses:
 *       200:
 *         description: Membership found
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
 *                     membership:
 *                       $ref: '#/components/schemas/Membership'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/:membershipId', membershipController.getMembership);


router.use(authMiddleware.restrictTo('admin'));
/**
 * @swagger
 * /memberships:
 *   post:
 *     summary: Create a new membership (admin only)
 *     tags: [Admin - Memberships]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - memberName
 *               - contactNumber
 *               - contactAddress
 *               - aadharCardNo
 *               - startDate
 *               - endDate
 *             properties:
 *               memberName:
 *                 type: string
 *               contactNumber:
 *                 type: string
 *                 description: 10-digit mobile number
 *               contactAddress:
 *                 type: string
 *               aadharCardNo:
 *                 type: string
 *                 description: 12-digit Aadhar card number (unique)
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [Active, Inactive]
 *               amountPending:
 *                 type: number
 *                 description: Outstanding fine amount
 *     responses:
 *       201:
 *         description: Membership created successfully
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
 *                     membership:
 *                       $ref: '#/components/schemas/Membership'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.post('/', validators.validateMembership, membershipController.createMembership);

/**
 * @swagger
 * /memberships/{membershipId}:
 *   patch:
 *     summary: Update a membership (admin only)
 *     tags: [Admin - Memberships]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: membershipId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               memberName:
 *                 type: string
 *               contactNumber:
 *                 type: string
 *               contactAddress:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [Active, Inactive]
 *               amountPending:
 *                 type: number
 *     responses:
 *       200:
 *         description: Membership updated successfully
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
 *                     membership:
 *                       $ref: '#/components/schemas/Membership'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.patch('/:membershipId', membershipController.updateMembership);

/**
 * @swagger
 * /memberships/{membershipId}:
 *   delete:
 *     summary: Delete a membership (admin only)
 *     tags: [Admin - Memberships]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: membershipId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Membership deleted successfully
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
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.delete('/:membershipId', membershipController.deleteMembership);

module.exports = router;
