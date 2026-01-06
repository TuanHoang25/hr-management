import express from "express";
import multer from "multer";
import { createTask, submitTask, getAllTasks, getEmployeeTasks, getTaskDetail, deleteTask, evaluateTask } from "../controllers/taskController.js";
import authMiddleware from "../middleware/authMiddleware.js";
const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // Giới hạn 10MB
    }
});

// Admin routes
router.post("/create", authMiddleware, upload.array('files'), createTask);
router.get("/all", authMiddleware, getAllTasks);
router.get("/detail/:taskId", authMiddleware, getTaskDetail);

// Employee routes
router.post("/submit/:taskId", authMiddleware, upload.array('files'), submitTask);
router.get("/employee", authMiddleware, getEmployeeTasks);

// Thêm route xóa task
router.delete("/delete/:taskId", authMiddleware, deleteTask);

// Thêm route đánh giá
router.post("/evaluate/:taskId", authMiddleware, evaluateTask);

export default router; 