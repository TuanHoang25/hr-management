import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { generateQRCode, scanQRCode, getAllAttendanceRecords, getAttendanceSummary, getAttendanceHistory } from "../controllers/attendencecontroller.js";
const router = express.Router();

/**
 * @swagger
 * /api/attendance/getqr:
 *   get:
 *     summary: Generate QR code for attendance check-in/out
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: QR code generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   type: object
 *                   properties:
 *                     qrCodeValue:
 *                       type: string
 *                       description: QR code value (ISO timestamp)
 *       401:
 *         description: Unauthorized
 */
router.get("/getqr", authMiddleware, generateQRCode);

/**
 * @swagger
 * /api/attendance/scan:
 *   post:
 *     summary: Scan QR code to record attendance (check-in/out)
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qrCodeValue
 *             properties:
 *               qrCodeValue:
 *                 type: string
 *                 description: QR code data scanned (ISO timestamp)
 *     responses:
 *       200:
 *         description: Attendance recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Attendence'
 *       400:
 *         description: Invalid or missing QR code
 *       401:
 *         description: Unauthorized
 */
router.post("/scan", authMiddleware, scanQRCode);

/**
 * @swagger
 * /api/attendance/records:
 *   get:
 *     summary: Get all attendance records with filters
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: employeeId
 *         schema:
 *           type: string
 *         description: Filter by employee ID
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Attendance records retrieved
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
 *                     $ref: '#/components/schemas/Attendence'
 *       401:
 *         description: Unauthorized
 */
router.get("/records", authMiddleware, getAllAttendanceRecords);

/**
 * @swagger
 * /api/attendance/summary:
 *   get:
 *     summary: Get attendance summary statistics
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Attendance summary retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   type: object
 *                   properties:
 *                     totalDays:
 *                       type: integer
 *                     presentDays:
 *                       type: integer
 *                     absentDays:
 *                       type: integer
 *                     attendanceRate:
 *                       type: number
 *       401:
 *         description: Unauthorized
 */
router.get("/summary", authMiddleware, getAttendanceSummary);

/**
 * @swagger
 * /api/attendance/history:
 *   get:
 *     summary: Get employee attendance history by month/year
 *     tags: [Attendance]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Month (1-12)
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *         description: Year (e.g., 2026)
 *     responses:
 *       200:
 *         description: Attendance history retrieved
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
 *                     $ref: '#/components/schemas/Attendence'
 *       401:
 *         description: Unauthorized
 */
router.get("/history", authMiddleware, getAttendanceHistory);
export default router;