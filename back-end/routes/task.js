import express from "express";
import multer from "multer";
import {
    createTask,
    getAllTasks,
    getMyTasks,
    getTaskDetail,
    updateTaskStatus,
    submitTask,
    addChecklist,
    updateChecklist,
    deleteChecklist,
    addComment,
    deleteComment,
    evaluateTask,
    deleteTask,
    archiveTask
} from "../controllers/taskController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // Giới hạn 10MB
    }
});

/**
 * @swagger
 * /api/task/create:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - deadline
 *               - assignedToEmail
 *               - category
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               deadline:
 *                 type: string
 *                 format: date
 *               priority:
 *                 type: string
 *                 enum: ["LOW", "MEDIUM", "HIGH", "URGENT"]
 *               category:
 *                 type: string
 *                 enum: ["Họp hành", "Lập trình", "Thiết kế", "Tuyển dụng", "Báo cáo", "Khác"]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               assignedToEmail:
 *                 type: string
 *               departmentId:
 *                 type: string
 *                 description: "MongoDB ObjectId of department (optional)"
 *               projectId:
 *                 type: string
 *                 description: "MongoDB ObjectId of project (optional)"
 *               estimatedTime:
 *                 type: object
 *                 required:
 *                   - value
 *                 properties:
 *                   value:
 *                     type: number
 *                   unit:
 *                     type: string
 *                     enum: ["minutes", "hours", "days", "weeks"]
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: "Reference files for the task"
 *     responses:
 *       201:
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: Bad request or validation error
 *       401:
 *         description: Unauthorized
 */
router.post("/create", authMiddleware, upload.array('files'), createTask);

/**
 * @swagger
 * /api/task/all:
 *   get:
 *     summary: Get all tasks with pagination and filters
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of tasks per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: ["TODO", "IN_PROGRESS", "REVIEWING", "DONE", "CANCELLED", "OVERDUE"]
 *         description: Filter by task status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: ["LOW", "MEDIUM", "HIGH", "URGENT"]
 *         description: Filter by task priority
 *     responses:
 *       200:
 *         description: List of all tasks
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
 *                     $ref: '#/components/schemas/Task'
 *       401:
 *         description: Unauthorized
 */
router.get("/all", authMiddleware, getAllTasks);

/**
 * @swagger
 * /api/task/my-tasks:
 *   get:
 *     summary: Get tasks assigned to current user
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's assigned tasks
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
 *                     $ref: '#/components/schemas/Task'
 *       401:
 *         description: Unauthorized
 */
router.get("/my-tasks", authMiddleware, getMyTasks);

/**
 * @swagger
 * /api/task/detail/{taskId}:
 *   get:
 *     summary: Get detailed information about a specific task
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 *       401:
 *         description: Unauthorized
 */
router.get("/detail/:taskId", authMiddleware, getTaskDetail);

/**
 * @swagger
 * /api/task/update-status/{taskId}:
 *   put:
 *     summary: Update task status and progress percentage
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: ["TODO", "IN_PROGRESS", "REVIEWING", "DONE", "CANCELLED", "OVERDUE"]
 *               progressPercentage:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *     responses:
 *       200:
 *         description: Task status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: Bad request
 *       404:
 *         description: Task not found
 */
router.put("/update-status/:taskId", authMiddleware, updateTaskStatus);

/**
 * @swagger
 * /api/task/submit/{taskId}:
 *   post:
 *     summary: Submit task result and completed files
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               resultDescription:
 *                 type: string
 *                 description: Description of the completed task result
 *               resultLink:
 *                 type: string
 *                 description: URL to the task result or deliverable
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Completed task files/deliverables
 *     responses:
 *       200:
 *         description: Task submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 */
router.post("/submit/:taskId", authMiddleware, upload.array('files'), submitTask);

/**
 * @swagger
 * /api/task/add-checklist/{taskId}:
 *   post:
 *     summary: Add a checklist item to task
 *     tags: [Tasks - Checklist]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 description: Checklist item title
 *               description:
 *                 type: string
 *                 description: Checklist item description
 *     responses:
 *       201:
 *         description: Checklist item added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 */
router.post("/add-checklist/:taskId", authMiddleware, addChecklist);

/**
 * @swagger
 * /api/task/update-checklist/{taskId}/{checklistId}:
 *   put:
 *     summary: Update checklist item status
 *     tags: [Tasks - Checklist]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: checklistId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               completed:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Checklist item updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Not found
 */
router.put("/update-checklist/:taskId/:checklistId", authMiddleware, updateChecklist);

/**
 * @swagger
 * /api/task/delete-checklist/{taskId}/{checklistId}:
 *   delete:
 *     summary: Delete checklist item from task
 *     tags: [Tasks - Checklist]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: checklistId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Checklist item deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Not found
 */
router.delete("/delete-checklist/:taskId/:checklistId", authMiddleware, deleteChecklist);

/**
 * @swagger
 * /api/task/add-comment/{taskId}:
 *   post:
 *     summary: Add comment to task with optional attachments
 *     tags: [Tasks - Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 description: Comment text
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Optional attachments for the comment
 *     responses:
 *       201:
 *         description: Comment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 */
router.post("/add-comment/:taskId", authMiddleware, upload.array('files'), addComment);

/**
 * @swagger
 * /api/task/delete-comment/{taskId}/{commentId}:
 *   delete:
 *     summary: Delete comment from task
 *     tags: [Tasks - Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comment deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Not found
 */
router.delete("/delete-comment/:taskId/:commentId", authMiddleware, deleteComment);

/**
 * @swagger
 * /api/task/evaluate/{taskId}:
 *   post:
 *     summary: Evaluate and score completed task (Manager only)
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - score
 *             properties:
 *               score:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 10
 *               comment:
 *                 type: string
 *                 description: Evaluation comment/feedback
 *     responses:
 *       200:
 *         description: Task evaluated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 */
router.post("/evaluate/:taskId", authMiddleware, evaluateTask);

/**
 * @swagger
 * /api/task/delete/{taskId}:
 *   delete:
 *     summary: Delete task permanently
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           description: Task ID
 *     responses:
 *       200:
 *         description: Task deleted permanently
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
 *         description: Task not found
 */
router.delete("/delete/:taskId", authMiddleware, deleteTask);

/**
 * @swagger
 * /api/task/archive/{taskId}:
 *   put:
 *     summary: Archive task (soft delete/hide task)
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           description: Task ID
 *     responses:
 *       200:
 *         description: Task archived successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task not found
 */
router.put("/archive/:taskId", authMiddleware, archiveTask);

export default router; 