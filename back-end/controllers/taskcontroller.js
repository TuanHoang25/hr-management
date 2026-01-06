import Task from "../models/Task.js";
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import { uploadToCloudinary, removeFromCloudinary } from "../utils/cloudinary.js";

// Admin: Tạo công việc mới
const createTask = async (req, res) => {
    try {
        const { title, description, deadline, employeeEmail } = req.body;
        const files = req.files;

        // Đầu tiên tìm user với email được cung cấp
        const user = await User.findOne({ email: employeeEmail });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy email nhân viên trong hệ thống"
            });
        }

        // Sau đó tìm employee dựa trên userId
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thông tin nhân viên cho email này"
            });
        }

        // Kiểm tra định dạng file
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

        for (const file of files) {
            if (!allowedTypes.includes(file.mimetype)) {
                return res.status(400).json({
                    message: "Định dạng file không được hỗ trợ"
                });
            }
        }

        // Upload files lên Cloudinary
        const referenceFiles = [];
        for (const file of files) {
            const result = await uploadToCloudinary(file, "admin-document");
            referenceFiles.push({
                fileName: file.originalname,
                fileUrl: result.url,
                cloudinaryId: result.public_id
            });
        }

        const task = new Task({
            title,
            description,
            deadline: new Date(deadline),
            assignedTo: employee._id,
            referenceFiles
        });

        await task.save();

        res.status(201).json({
            success: true,
            message: "Tạo công việc thành công",
            task
        });
    } catch (error) {
        console.error("Lỗi khi tạo công việc:", error);
        res.status(500).json({
            success: false,
            message: "Lỗi khi tạo công việc",
            error: error.message
        });
    }
};

// Nhân viên: Nộp file công việc
const submitTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const files = req.files;
        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({ message: "Không tìm thấy công việc" });
        }

        // Kiểm tra deadline
        if (new Date() > new Date(task.deadline)) {
            return res.status(400).json({ message: "Đã quá hạn nộp" });
        }

        // Kiểm tra định dạng file
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

        for (const file of files) {
            if (!allowedTypes.includes(file.mimetype)) {
                return res.status(400).json({
                    message: "Định dạng file không được hỗ trợ"
                });
            }
        }

        // Upload files lên Cloudinary
        const submittedFiles = [];
        for (const file of files) {
            const result = await uploadToCloudinary(file, "employee-task");
            submittedFiles.push({
                fileName: file.originalname,
                fileUrl: result.url,
                cloudinaryId: result.public_id,
                submittedAt: new Date()
            });
        }

        task.submittedFiles = [...task.submittedFiles, ...submittedFiles];
        task.status = "Đã nộp";
        await task.save();

        res.json({ message: "Nộp file thành công", task });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Lấy danh sách tất cả công việc
const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate({
                path: 'assignedTo',
                populate: {
                    path: 'userId',
                    select: 'email'
                }
            });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Nhân viên: Lấy danh sách công việc của mình
const getEmployeeTasks = async (req, res) => {
    try {
        const userId = req.user._id;
        const employeeId = await Employee.findOne({ userId });
        const tasks = await Task.find({ assignedTo: employeeId });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin: Lấy chi tiết công việc của một nhân viên
const getTaskDetail = async (req, res) => {
    try {
        const { taskId } = req.params;
        const task = await Task.findById(taskId)
            .populate({
                path: 'assignedTo',
                populate: {
                    path: 'userId',
                    select: 'email'
                }
            });

        if (!task) {
            return res.status(404).json({ message: "Không tìm thấy công việc" });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Thêm hàm xóa task (và các file liên quan)
const deleteTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({ message: "Không tìm thấy công việc" });
        }

        // Xóa các file tham khảo
        for (const file of task.referenceFiles) {
            await removeFromCloudinary(file.cloudinaryId);
        }

        // Xóa các file đã nộp
        for (const file of task.submittedFiles) {
            await removeFromCloudinary(file.cloudinaryId);
        }

        await Task.findByIdAndDelete(taskId);
        res.json({ message: "Xóa công việc thành công" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const evaluateTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { score, comment } = req.body;

        if (score < 0 || score > 10) {
            return res.status(400).json({
                success: false,
                message: "Điểm đánh giá phải từ 0 đến 10"
            });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy công việc"
            });
        }

        if (task.status !== "Đã nộp") {
            return res.status(400).json({
                success: false,
                message: "Chỉ có thể đánh giá công việc đã nộp"
            });
        }

        task.evaluation = {
            score: Number(score),
            comment,
            evaluatedAt: new Date()
        };

        await task.save();

        res.json({
            success: true,
            message: "Đánh giá công việc thành công",
            task
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi khi đánh giá công việc",
            error: error.message
        });
    }
};

// Cập nhật route
export { createTask, submitTask, getAllTasks, getEmployeeTasks, getTaskDetail, deleteTask, evaluateTask }; 