
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { approveLeaveRequest, createLeaveRequest, getLeaveRequests, upload } from "../controllers/leavecontroller.js";

const router = express.Router();

/**
 * @swagger
 * /api/leave/create:
 *   post:
 *     summary: Create a leave request
 *     tags: [Leave]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - startDate
 *               - endDate
 *               - leaveType
 *               - reason
 *             properties:
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               leaveType:
 *                 type: string
 *                 enum: ["Lý do cá nhân", "Lịch công tác", "Lý do sức khỏe", "Thời tiết", "Lý do gia đình"]
 *                 description: Type of leave request
 *               reason:
 *                 type: string
 *                 description: Reason for leave
 *               proof:
 *                 type: string
 *                 format: binary
 *                 description: Optional proof document (medical certificate, etc.)
 *     responses:
 *       201:
 *         description: Leave request created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Leave'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/create', authMiddleware, upload.single('proof'), createLeaveRequest);

/**
 * @swagger
 * /api/leave/{id}:
 *   get:
 *     summary: Get leave requests for a user
 *     tags: [Leave]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID to fetch leave requests
 *     responses:
 *       200:
 *         description: List of leave requests
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Leave'
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', authMiddleware, getLeaveRequests);

/**
 * @swagger
 * /api/leave/status:
 *   post:
 *     summary: Update leave request status (Approve/Reject)
 *     tags: [Leave]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - requestId
 *               - status
 *             properties:
 *               requestId:
 *                 type: string
 *                 description: Leave request ID
 *               status:
 *                 type: string
 *                 enum: ["Pending", "Approved", "Rejected"]
 *                 description: Updated status of the leave request
 *     responses:
 *       200:
 *         description: Leave request status updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Leave'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/leaveStatus', authMiddleware, approveLeaveRequest);
export default router;