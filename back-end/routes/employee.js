import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { addEmployee, editEmployee, getEmployee, getEmployeeProfile, getUser, deleteEmployee, upload } from "../controllers/employeecontroller.js"
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import { respondSuccess, respondServerError } from '../utils/apiResponse.js';

const router = express.Router();

/**
 * @swagger
 * /api/employee:
 *   get:
 *     summary: Get all employees
 *     tags: [Employees]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all employees
 *       401:
 *         description: Unauthorized
 */
router.get("/", authMiddleware, getEmployee);

/**
 * @swagger
 * /api/employee/user:
 *   get:
 *     summary: Get current user information
 *     tags: [Employees]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Current user information
 *       401:
 *         description: Unauthorized
 */
router.get("/user", authMiddleware, getUser);

/**
 * @swagger
 * /api/employee/{id}:
 *   get:
 *     summary: Get employee profile by ID
 *     tags: [Employees]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID (employeeId field value, format Emp_XXXXX)
 *     responses:
 *       200:
 *         description: Employee profile details
 *       404:
 *         description: Employee not found
 *       401:
 *         description: Unauthorized
 */
router.get("/:id", authMiddleware, getEmployeeProfile);

/**
 * @swagger
 * /api/employee/create:
 *   post:
 *     summary: Create a new employee with user account
 *     tags: [Employees]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - departmentCode
 *               - designation
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 description: Full name of employee
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 description: Password for user account
 *               dob:
 *                 type: string
 *                 format: date
 *                 description: Date of birth
 *               gender:
 *                 type: string
 *                 enum: ["Male", "Female", "Other"]
 *               maritalStatus:
 *                 type: string
 *               designation:
 *                 type: string
 *                 description: Job title/position
 *               departmentCode:
 *                 type: string
 *                 description: Department Code (format DEPT_XXXXX)
 *               location:
 *                 type: string
 *                 description: Work location
 *               role:
 *                 type: string
 *                 enum: ["user", "admin"]
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Employee profile image
 *     responses:
 *       201:
 *         description: Employee created successfully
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
 *       400:
 *         description: Bad request or employee already exists
 *       401:
 *         description: Unauthorized
 */
router.post("/create", authMiddleware, upload.single('image'), addEmployee);

/**
 * @swagger
 * /api/employee/{id}:
 *   put:
 *     summary: Edit employee information
 *     tags: [Employees]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID (employeeId field value, format Emp_XXXXX)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               dob:
 *                 type: string
 *                 format: date
 *               gender:
 *                 type: string
 *               maritalStatus:
 *                 type: string
 *               designation:
 *                 type: string
 *               departmentCode:
 *                 type: string
 *                 description: Department Code (format DEPT_XXXXX)
 *               location:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Employee updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Employee'
 *       404:
 *         description: Employee not found
 *       401:
 *         description: Unauthorized
 */
router.put("/:id", authMiddleware, upload.single('image'), editEmployee);

/**
 * @swagger
 * /api/employee/check-email:
 *   get:
 *     summary: Check if email exists and get employee data
 *     tags: [Employees]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: Email to check
 *     responses:
 *       200:
 *         description: Email check result
 *       401:
 *         description: Unauthorized
 */
router.get("/check-email", authMiddleware, async (req, res) => {
    try {
        const { email } = req.query;
        const user = await User.findOne({ email });

        if (!user) {
            return respondSuccess(res, { exists: false }, 'Check email success', 200);
        }

        const employee = await Employee.findOne({ userId: user._id });

        return respondSuccess(res, {
            exists: !!employee,
            employeeData: employee ? {
                employeeId: employee.employeeId,
                department: employee.departmentCode
            } : null
        }, 'Check email success', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi kiểm tra email", error.message);
    }
});

/**
 * @swagger
 * /api/employee/{id}:
 *   delete:
 *     summary: Delete employee and associated user account
 *     tags: [Employees]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID (employeeId field value, format Emp_XXXXX)
 *     responses:
 *       200:
 *         description: Employee and user deleted successfully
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
 *         description: Employee not found
 *       401:
 *         description: Unauthorized
 */
router.delete("/:id", authMiddleware, deleteEmployee);

export default router;