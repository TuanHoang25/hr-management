import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    deadline: {
        type: Date,
        required: true,
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        required: true,
    },
    referenceFiles: [{
        fileName: String,
        fileUrl: String,
        cloudinaryId: String,
    }],
    status: {
        type: String,
        enum: ["Chưa nộp", "Đã nộp"],
        default: "Chưa nộp"
    },
    submittedFiles: [{
        fileName: String,
        fileUrl: String,
        cloudinaryId: String,
        submittedAt: {
            type: Date,
            default: Date.now
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now,
    },
    evaluation: {
        score: {
            type: Number,
            min: 0,
            max: 10,
            default: null
        },
        comment: {
            type: String,
            default: null
        },
        evaluatedAt: {
            type: Date,
            default: null
        }
    }
});

export default mongoose.model("Task", taskSchema); 