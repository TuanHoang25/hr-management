import mongoose from "mongoose";
import { Schema } from "mongoose";

const taskSchema = new mongoose.Schema({
    // ========== 1. IDENTITY & CLASSIFICATION ==========
    taskCode: {
        type: String,
        unique: true,
        required: true,
        // Format: TASK-YYYYMMDD-XXXXX (ví dụ: TASK-20240101-00001)
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },
    priority: {
        type: String,
        enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
        default: "MEDIUM",
    },
    category: {
        type: String,
        enum: ["Họp hành", "Lập trình", "Thiết kế", "Tuyển dụng", "Báo cáo", "Khác"],
        required: true,
    },
    tags: [{
        type: String,
        trim: true,
    }],
    projectId: {
        type: Schema.Types.ObjectId,
        ref: "Project", // Có thể thêm model Project sau
        default: null,
    },
    departmentId: {
        type: Schema.Types.ObjectId,
        ref: "Department",
        default: null,
    },

    // ========== 2. STAKEHOLDERS (Những người tham gia) ==========
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "Employee",
        required: true, // Người tạo task (thường là Manager/Lead)
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: "Employee",
        required: true, // Người thực hiện chính
    },

    // ========== 3. TIMELINE & ESTIMATION ==========
    startDate: {
        type: Date,
        required: true,
    },
    deadline: {
        type: Date,
        required: true,
    },
    estimatedTime: {
        value: Number, // Ví dụ: 4
        unit: { type: String, enum: ["minutes", "hours", "days", "weeks"], default: "hours" },
        // Lưu dưới dạng: { value: 4, unit: "hours" } = 4 giờ
    },
    actualTime: {
        value: Number,
        unit: { type: String, enum: ["minutes", "hours", "days", "weeks"] },
    },
    completedAt: {
        type: Date,
        default: null,
    },

    // ========== 4. STATUS & PROGRESS ==========
    status: {
        type: String,
        enum: ["TODO", "IN_PROGRESS", "REVIEWING", "DONE", "CANCELLED", "OVERDUE"],
        default: "TODO",
    },
    progressPercentage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
    },
    checklists: [{
        _id: {
            type: Schema.Types.ObjectId,
            auto: true,
        },
        title: {
            type: String,
            required: true,
        },
        completed: {
            type: Boolean,
            default: false,
        },
        description: String,
        order: Number, // Thứ tự
        createdAt: {
            type: Date,
            default: Date.now,
        },
    }],

    // ========== 5. ATTACHMENTS & RESULTS ==========
    referenceFiles: [{
        fileName: String,
        fileUrl: String,
        cloudinaryId: String,
        uploadedAt: {
            type: Date,
            default: Date.now,
        },
    }],
    submittedFiles: [{
        fileName: String,
        fileUrl: String,
        cloudinaryId: String,
        submittedAt: {
            type: Date,
            default: Date.now,
        },
    }],
    resultDescription: String, // Mô tả kết quả khi hoàn thành
    resultLink: String, // Link đến sản phẩm/báo cáo

    // ========== 6. COMMENTS & DISCUSSION ==========
    comments: [{
        _id: {
            type: Schema.Types.ObjectId,
            auto: true,
        },
        author: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        attachments: [{
            fileName: String,
            fileUrl: String,
            cloudinaryId: String,
        }],
        createdAt: {
            type: Date,
            default: Date.now,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    }],

    // ========== EVALUATION & METRICS ==========
    evaluation: {
        score: {
            type: Number,
            min: 0,
            max: 10,
            default: null,
        },
        comment: String,
        evaluatedBy: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
        },
        evaluatedAt: Date,
    },



    // ========== METADATA ==========
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
    isArchived: {
        type: Boolean,
        default: false,
    },
    __v: {
        type: Number,
        select: false
    }
}, { timestamps: true });

export default mongoose.model("Task", taskSchema); 