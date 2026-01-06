import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { addEmployee, editEmployee, getEmployee, getEmployeeProfile, getUser, upload } from "../controllers/employeecontroller.js"
import User from "../models/User.js";
import Employee from "../models/Employee.js";

const router = express.Router();

router.get("/", authMiddleware, getEmployee);
router.get("/user", authMiddleware, getUser);
router.get("/:id", authMiddleware, getEmployeeProfile);
router.post("/create", authMiddleware, upload.single('image'), addEmployee);
router.get("/:id", authMiddleware, editEmployee);
router.put("/:id", authMiddleware, editEmployee);
router.get("/check-email", authMiddleware, async (req, res) => {
    try {
        const { email } = req.query;
        const user = await User.findOne({ email });

        if (!user) {
            return res.json({ exists: false });
        }

        const employee = await Employee.findOne({ userId: user._id });

        res.json({
            exists: !!employee,
            employeeData: employee ? {
                employeeId: employee.employeeId,
                department: employee.department
            } : null
        });
    } catch (error) {
        res.status(500).json({
            exists: false,
            error: "Lỗi khi kiểm tra email"
        });
    }
});

export default router;