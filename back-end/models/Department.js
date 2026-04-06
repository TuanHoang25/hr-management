import mongoose from "mongoose";
const departmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    departmentCode: {
        type: String,
        required: true,
        unique: true,
    },
    description: {
        type: String,
        required: true,
    },
    staffCount: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
    __v: {
        type: Number,
        select: false
    },
});
const Department = mongoose.model("Department", departmentSchema);
export default Department;