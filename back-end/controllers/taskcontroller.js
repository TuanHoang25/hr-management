import Task from "../models/Task.js";
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import { uploadToCloudinary, removeFromCloudinary } from "../utils/cloudinary.js";
import { respondSuccess, respondCreated, respondServerError, respondNotFound, respondBadRequest } from '../utils/apiResponse.js';

// ========== UTILITY FUNCTIONS ==========

/**
 * Tạo Task Code tự động
 * Format: TASK-YYYYMMDD-XXXXX
 */
const generateTaskCode = async () => {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD

    // Đếm số task được tạo hôm nay
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const count = await Task.countDocuments({
        createdAt: { $gte: startOfDay, $lt: endOfDay }
    });

    const sequence = String(count + 1).padStart(5, '0');
    return `TASK-${dateStr}-${sequence}`;
};

/**
 * Validate timeline
 */
const validateTimeline = (startDate, deadline, estimatedTime) => {
    const start = new Date(startDate);
    const end = new Date(deadline);

    if (start >= end) {
        return { valid: false, message: "Ngày bắt đầu phải trước deadline" };
    }

    if (end <= new Date()) {
        return { valid: false, message: "Deadline phải ở tương lai" };
    }

    if (!estimatedTime || !estimatedTime.value || estimatedTime.value <= 0) {
        return { valid: false, message: "Thời gian dự kiến phải > 0" };
    }

    return { valid: true };
};



// ========== 1. CREATE TASK (Người tạo: Admin/Manager) ==========
/**
 * API tạo công việc mới với tất cả thông tin chi tiết
 * POST /api/task/create
 */
const createTask = async (req, res) => {
    try {
        const {
            title, description, startDate, deadline, priority, category, tags,
            assignedToEmail, departmentId, projectId,
            estimatedTime
        } = req.body;

        const files = req.files || [];
        const createdByUserId = req.user._id; // Từ middleware auth

        // ===== VALIDATION =====
        // Kiểm tra thông tin cơ bản
        if (!title || !description || !assignedToEmail || !category) {
            return respondBadRequest(res, "Vui lòng cung cấp: title, description, assignedToEmail, category");
        }

        // Validate timeline
        const timelineValidation = validateTimeline(startDate, deadline, estimatedTime);
        if (!timelineValidation.valid) {
            return respondBadRequest(res, timelineValidation.message);
        }

        // ===== LẤY THÔNG TIN CÁC ĐỐI TƯỢNG =====
        // Lấy creator (từ req.user)
        const creator = await Employee.findOne({ userId: createdByUserId });
        if (!creator) {
            return respondNotFound(res, "Không tìm thấy thông tin employee của người tạo");
        }

        // Lấy Assignee
        const assignedUser = await User.findOne({ email: assignedToEmail });
        if (!assignedUser) {
            return respondNotFound(res, "Không tìm thấy nhân viên có email: " + assignedToEmail);
        }
        const assignedEmployee = await Employee.findOne({ userId: assignedUser._id });
        if (!assignedEmployee) {
            return respondNotFound(res, "Không tìm thấy thông tin employee cho email: " + assignedToEmail);
        }



        // ===== UPLOAD FILES =====
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

        const referenceFiles = [];
        if (files && files.length > 0) {
            for (const file of files) {
                if (!allowedTypes.includes(file.mimetype)) {
                    return respondBadRequest(res, "Định dạng file không được hỗ trợ: " + file.mimetype);
                }
                const uploadResult = await uploadToCloudinary(file, "task-documents");
                referenceFiles.push({
                    fileName: file.originalname,
                    fileUrl: uploadResult.url,
                    cloudinaryId: uploadResult.public_id,
                });
            }
        }

        // ===== TẠO TASK =====
        const taskCode = await generateTaskCode();

        const newTask = new Task({
            // Identity & Classification
            taskCode,
            title,
            description,
            priority: priority || "MEDIUM",
            category,
            tags: tags || [],
            projectId: projectId || null,
            departmentId: departmentId || null,

            // Stakeholders
            createdBy: creator._id,
            assignedTo: assignedEmployee._id,

            // Timeline
            startDate: new Date(startDate),
            deadline: new Date(deadline),
            estimatedTime: estimatedTime,
            actualTime: null,
            completedAt: null,

            // Status & Progress
            status: "TODO",
            progressPercentage: 0,
            checklists: [],

            // Files & Results
            referenceFiles,
            submittedFiles: [],
            resultDescription: null,
            resultLink: null,

            // Comments
            comments: [],
        });

        await newTask.save();

        // Populate để trả về thông tin đầy đủ
        await newTask.populate([
            { path: 'createdBy', populate: { path: 'userId', select: 'email name' } },
            { path: 'assignedTo', populate: { path: 'userId', select: 'email name' } }
        ]);

        return respondCreated(res, newTask, `Tạo công việc ${taskCode} thành công`);
    } catch (error) {
        console.error("Lỗi khi tạo công việc:", error);
        return respondServerError(res, "Lỗi khi tạo công việc", error.message);
    }
};

// ========== 2. GET TASKS ==========

/**
 * Admin: Lấy tất cả công việc
 * GET /api/task/all
 */
const getAllTasks = async (req, res) => {
    try {
        const { status, priority, category, departmentId, page = 1, limit = 10 } = req.query;

        // Build filter
        const filter = { isArchived: false };
        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (category) filter.category = category;
        if (departmentId) filter.departmentId = departmentId;

        const skip = (page - 1) * limit;

        const tasks = await Task.find(filter)
            .populate([
                { path: 'createdBy', populate: { path: 'userId', select: 'email name' } },
                { path: 'assignedTo', populate: { path: 'userId', select: 'email name' } }
            ])
            .skip(skip)
            .limit(Number(limit))
            .sort({ createdAt: -1 });

        const total = await Task.countDocuments(filter);

        return respondSuccess(res, {
            tasks,
            pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
        }, 'Lấy danh sách công việc thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi lấy danh sách công việc", error.message);
    }
};

/**
 * Nhân viên: Lấy công việc của mình
 * GET /api/task/my-tasks
 */
const getMyTasks = async (req, res) => {
    try {
        const userId = req.user._id;
        const { status, page = 1, limit = 10 } = req.query;

        const employee = await Employee.findOne({ userId });
        if (!employee) {
            return respondNotFound(res, "Không tìm thấy thông tin employee");
        }

        const filter = {
            assignedTo: employee._id,
            isArchived: false
        };
        if (status) filter.status = status;

        const skip = (page - 1) * limit;

        const tasks = await Task.find(filter)
            .populate([
                { path: 'createdBy', populate: { path: 'userId', select: 'email name' } },
                { path: 'assignedTo', populate: { path: 'userId', select: 'email name' } }
            ])
            .skip(skip)
            .limit(Number(limit))
            .sort({ deadline: 1 });

        const total = await Task.countDocuments(filter);

        return respondSuccess(res, {
            tasks,
            pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
        }, 'Lấy công việc của tôi thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi lấy công việc", error.message);
    }
};

/**
 * Lấy chi tiết một công việc
 * GET /api/task/detail/:taskId
 */
const getTaskDetail = async (req, res) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId)
            .populate([
                { path: 'createdBy', populate: { path: 'userId', select: 'email name' } },
                { path: 'assignedTo', populate: { path: 'userId', select: 'email name' } },
                {
                    path: 'comments',
                    populate: { path: 'author', populate: { path: 'userId', select: 'email name' } }
                }
            ]);

        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        return respondSuccess(res, task, 'Lấy chi tiết công việc thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi lấy chi tiết công việc", error.message);
    }
};

// ========== 3. UPDATE TASK STATUS & PROGRESS ==========

/**
 * Cập nhật trạng thái công việc
 * PUT /api/task/update-status/:taskId
 * Body: { status, progressPercentage }
 */
const updateTaskStatus = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status, progressPercentage } = req.body;

        const allowedStatuses = ["TODO", "IN_PROGRESS", "REVIEWING", "DONE", "CANCELLED", "OVERDUE"];

        if (!allowedStatuses.includes(status)) {
            return respondBadRequest(res, "Trạng thái không hợp lệ: " + status);
        }

        if (progressPercentage !== undefined && (progressPercentage < 0 || progressPercentage > 100)) {
            return respondBadRequest(res, "Tiến độ phải từ 0 đến 100");
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        // UPDATE
        task.status = status;
        if (progressPercentage !== undefined) task.progressPercentage = progressPercentage;

        // Nếu đánh dấu là DONE, lưu thời gian hoàn thành
        if (status === "DONE" && !task.completedAt) {
            task.completedAt = new Date();
        }

        // Nếu quay lại IN_PROGRESS, xóa completedAt
        if (status !== "DONE" && task.completedAt) {
            task.completedAt = null;
        }

        await task.save();

        await task.populate([
            { path: 'createdBy', populate: { path: 'userId', select: 'email name' } },
            { path: 'assignedTo', populate: { path: 'userId', select: 'email name' } }
        ]);

        return respondSuccess(res, task, 'Cập nhật trạng thái công việc thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi cập nhật trạng thái", error.message);
    }
};

// ========== 4. SUBMIT TASK (Nhân viên nộp kết quả) ==========

/**
 * Nhân viên: Nộp file kết quả
 * POST /api/task/submit/:taskId
 * Body: { resultDescription, resultLink }
 * Files: submittedFiles[]
 */
const submitTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { resultDescription, resultLink } = req.body;
        const files = req.files || [];

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        // Kiểm tra deadline
        if (new Date() > new Date(task.deadline)) {
            task.status = "OVERDUE";
            await task.save();
            return respondBadRequest(res, "Công việc đã quá hạn nộp");
        }

        // Kiểm tra định dạng file
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

        const submittedFiles = [];
        if (files && files.length > 0) {
            for (const file of files) {
                if (!allowedTypes.includes(file.mimetype)) {
                    return respondBadRequest(res, "Định dạng file không được hỗ trợ");
                }

                const uploadResult = await uploadToCloudinary(file, "task-submissions");
                submittedFiles.push({
                    fileName: file.originalname,
                    fileUrl: uploadResult.url,
                    cloudinaryId: uploadResult.public_id,
                });
            }
        }

        // CẬP NHẬT TASK
        task.submittedFiles = [...task.submittedFiles, ...submittedFiles];
        task.resultDescription = resultDescription || task.resultDescription;
        task.resultLink = resultLink || task.resultLink;
        task.status = "REVIEWING"; // Chuyển sang trạng thái chờ duyệt
        task.progressPercentage = 100;

        await task.save();

        await task.populate([
            { path: 'createdBy', populate: { path: 'userId', select: 'email name' } },
            { path: 'assignedTo', populate: { path: 'userId', select: 'email name' } }
        ]);

        return respondSuccess(res, task, 'Nộp công việc thành công, chờ duyệt', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi nộp công việc", error.message);
    }
};

// ========== 5. CHECKLIST / SUB-TASKS ==========

/**
 * Thêm checklist item
 * POST /api/task/add-checklist/:taskId
 * Body: { title, description }
 */
const addChecklist = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { title, description } = req.body;

        if (!title) {
            return respondBadRequest(res, "Vui lòng cung cấp title cho checklist");
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        const checklistItem = {
            title,
            description: description || "",
            completed: false,
            order: task.checklists.length + 1,
        };

        task.checklists.push(checklistItem);
        await task.save();

        return respondSuccess(res, task.checklists, 'Thêm checklist thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi thêm checklist", error.message);
    }
};

/**
 * Cập nhật checklist item
 * PUT /api/task/update-checklist/:taskId/:checklistId
 * Body: { title, description, completed }
 */
const updateChecklist = async (req, res) => {
    try {
        const { taskId, checklistId } = req.params;
        const { title, description, completed } = req.body;

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        const checklistItem = task.checklists.id(checklistId);
        if (!checklistItem) {
            return respondNotFound(res, "Không tìm thấy checklist item");
        }

        if (title) checklistItem.title = title;
        if (description !== undefined) checklistItem.description = description;
        if (completed !== undefined) checklistItem.completed = completed;

        await task.save();

        return respondSuccess(res, task.checklists, 'Cập nhật checklist thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi cập nhật checklist", error.message);
    }
};

/**
 * Xóa checklist item
 * DELETE /api/task/delete-checklist/:taskId/:checklistId
 */
const deleteChecklist = async (req, res) => {
    try {
        const { taskId, checklistId } = req.params;

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        task.checklists.id(checklistId).remove();
        await task.save();

        return respondSuccess(res, task.checklists, 'Xóa checklist thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi xóa checklist", error.message);
    }
};

// ========== 6. COMMENTS ==========

/**
 * Thêm comment
 * POST /api/task/add-comment/:taskId
 * Body: { content }
 * Files: commentAttachments[] (optional)
 */
const addComment = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { content } = req.body;
        const files = req.files || [];
        const userId = req.user._id;

        if (!content) {
            return respondBadRequest(res, "Vui lòng cung cấp nội dung comment");
        }

        const employee = await Employee.findOne({ userId });
        if (!employee) {
            return respondNotFound(res, "Không tìm thấy thông tin employee");
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        // Upload file đính kèm
        const attachments = [];
        if (files && files.length > 0) {
            for (const file of files) {
                const uploadResult = await uploadToCloudinary(file, "task-comments");
                attachments.push({
                    fileName: file.originalname,
                    fileUrl: uploadResult.url,
                    cloudinaryId: uploadResult.public_id,
                });
            }
        }

        const comment = {
            author: employee._id,
            content,
            attachments,
        };

        task.comments.push(comment);
        await task.save();

        // Populate để trả về đầy đủ
        await task.populate({
            path: 'comments',
            populate: { path: 'author', populate: { path: 'userId', select: 'email name' } }
        });

        return respondSuccess(res, task.comments, 'Thêm comment thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi thêm comment", error.message);
    }
};

/**
 * Xóa comment
 * DELETE /api/task/delete-comment/:taskId/:commentId
 */
const deleteComment = async (req, res) => {
    try {
        const { taskId, commentId } = req.params;

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        const comment = task.comments.id(commentId);
        if (!comment) {
            return respondNotFound(res, "Không tìm thấy comment");
        }

        // Xóa file từ Cloudinary
        for (const attachment of comment.attachments) {
            await removeFromCloudinary(attachment.cloudinaryId);
        }

        comment.remove();
        await task.save();

        return respondSuccess(res, task.comments, 'Xóa comment thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi xóa comment", error.message);
    }
};

// ========== 7. EVALUATION ==========

/**
 * Đánh giá công việc
 * POST /api/task/evaluate/:taskId
 * Body: { score, comment }
 */
const evaluateTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { score, comment } = req.body;
        const userId = req.user._id;

        if (score === undefined || score < 0 || score > 10) {
            return respondBadRequest(res, "Điểm đánh giá phải từ 0 đến 10");
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        if (task.status !== "REVIEWING") {
            return respondBadRequest(res, "Chỉ có thể đánh giá công việc ở trạng thái REVIEWING");
        }

        const employee = await Employee.findOne({ userId });

        task.evaluation = {
            score: Number(score),
            comment: comment || "",
            evaluatedBy: employee._id,
            evaluatedAt: new Date(),
        };

        // Nếu được duyệt (score >= 7), chuyển sang DONE
        if (score >= 7) {
            task.status = "DONE";
        } else {
            task.status = "IN_PROGRESS"; // Quay lại để sửa
        }

        await task.save();

        await task.populate([
            { path: 'evaluation.evaluatedBy', populate: { path: 'userId', select: 'email name' } }
        ]);

        return respondSuccess(res, task, 'Đánh giá công việc thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi đánh giá công việc", error.message);
    }
};

// ========== 8. DELETE TASK ==========

/**
 * Xóa công việc (Admin)
 * DELETE /api/task/delete/:taskId
 */
const deleteTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        // Xóa file từ Cloudinary
        for (const file of task.referenceFiles) {
            await removeFromCloudinary(file.cloudinaryId);
        }
        for (const file of task.submittedFiles) {
            await removeFromCloudinary(file.cloudinaryId);
        }
        for (const comment of task.comments) {
            for (const attachment of comment.attachments) {
                await removeFromCloudinary(attachment.cloudinaryId);
            }
        }

        await Task.findByIdAndDelete(taskId);

        return respondSuccess(res, { message: `Xóa công việc ${task.taskCode} thành công` }, 'Xóa công việc thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi xóa công việc", error.message);
    }
};

// ========== 9. ARCHIVE TASK ==========

/**
 * Lưu trữ (archive) công việc thay vì xóa
 * PUT /api/task/archive/:taskId
 */
const archiveTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId);
        if (!task) {
            return respondNotFound(res, "Không tìm thấy công việc");
        }

        task.isArchived = true;
        await task.save();

        return respondSuccess(res, { message: `Lưu trữ công việc ${task.taskCode} thành công` }, 'Lưu trữ công việc thành công', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi khi lưu trữ công việc", error.message);
    }
};

// ========== EXPORTS ==========
export {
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
}; 