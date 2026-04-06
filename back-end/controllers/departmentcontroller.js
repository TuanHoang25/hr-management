import Department from "../models/Department.js";
import { respondSuccess, respondServerError, respondNotFound } from '../utils/apiResponse.js';

// Function to generate department code (DEPT_XXXXX)
const generateDepartmentCode = () => {
    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `DEPT_${randomCode}`;
};

const getdepartment = async (req, res) => {
    try {
        const departments = await Department.find();
        return respondSuccess(res, { departments }, 'Get departments success', 200);
    } catch (error) {
        return respondServerError(res, "Server error , can't get department", error.message);
    }
}

const adddepartment = async (req, res) => {
    try {
        const { name, description } = req.body;
        const generatedCode = generateDepartmentCode();
        const newDepartment = new Department({ name, description, departmentCode: generatedCode });
        await newDepartment.save();
        return respondSuccess(res, { department: newDepartment }, 'Add department success', 201);
    } catch (error) {
        return respondServerError(res, "Server error , can't add department", error.message);
    }
}

const editDepartment = async (req, res) => {
    const { id } = req.params; // Lấy id từ params
    const { name, description } = req.body; // Lấy thông tin từ body
    try {
        const updatedDepartment = await Department.findByIdAndUpdate(
            id,
            { name, description },
            { new: true } // Trả về tài liệu đã cập nhật
        );
        if (!updatedDepartment) {
            return respondNotFound(res, "Department not found");
        }
        return respondSuccess(res, { department: updatedDepartment }, 'Update department success', 200);
    } catch (error) {
        return respondServerError(res, "Server error, can't update department", error.message);
    }
}

const deleteDepartment = async (req, res) => {
    const { id } = req.params; // Lấy id từ params
    try {
        const deletedDepartment = await Department.findByIdAndDelete(id); // Tìm và xóa department theo id
        if (!deletedDepartment) {
            return respondNotFound(res, "Department not found");
        }
        return respondSuccess(res, { message: "Department deleted successfully" }, 'Department deleted', 200);
    } catch (error) {
        return respondServerError(res, "Server error, can't delete department", error.message);
    }
}


export { adddepartment, getdepartment, editDepartment, deleteDepartment };