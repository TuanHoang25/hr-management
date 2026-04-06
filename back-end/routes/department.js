import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { adddepartment, getdepartment, editDepartment, deleteDepartment } from "../controllers/departmentcontroller.js";

const router = express.Router();

/**
 * @swagger
 * /api/department/create:
 *   post:
 *     summary: Create a new department
 *     tags: [Departments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 description: Department name
 *               description:
 *                 type: string
 *                 description: Department description
 *               staffCount:
 *                 type: integer
 *                 description: Number of staff (auto-calculated)
 *                 default: 0
 *     responses:
 *       201:
 *         description: Department created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Department'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post("/create", authMiddleware, adddepartment);

/**
 * @swagger
 * /api/department:
 *   get:
 *     summary: Get all departments
 *     tags: [Departments]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all departments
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
 *                     $ref: '#/components/schemas/Department'
 *       401:
 *         description: Unauthorized
 */
router.get("/", authMiddleware, getdepartment);

/**
 * @swagger
 * /api/department/{id}:
 *   get:
 *     summary: Get department details
 *     tags: [Departments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Department'
 *       404:
 *         description: Department not found
 *       401:
 *         description: Unauthorized
 */
router.get("/:id", authMiddleware, editDepartment);

/**
 * @swagger
 * /api/department/{id}:
 *   put:
 *     summary: Update department information
 *     tags: [Departments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Department updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Department'
 *       404:
 *         description: Department not found
 *       401:
 *         description: Unauthorized
 */
router.put("/:id", authMiddleware, editDepartment);

/**
 * @swagger
 * /api/department/{id}:
 *   delete:
 *     summary: Delete a department
 *     tags: [Departments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department deleted successfully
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
 *                     message:
 *                       type: string
 *       404:
 *         description: Department not found
 *       401:
 *         description: Unauthorized
 */
router.delete("/:id", authMiddleware, deleteDepartment);
export default router;