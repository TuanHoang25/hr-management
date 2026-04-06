
import User from '../models/User.js'; // Giả sử bạn có model User để kiểm tra userId
import bcrypt from 'bcrypt';
import multer from 'multer';
import path from 'path';
import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import { respondSuccess, respondCreated, respondServerError, respondNotFound, respondBadRequest } from '../utils/apiResponse.js';

// Cấu hình multer để lưu trữ hình ảnh
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images'); // Đường dẫn lưu trữ hình ảnh
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Tạo tên file duy nhất
    },
});

const upload = multer({ storage: storage }); // Chỉ định trường hình ảnh

// Function generate employeeId (Emp_XXXXX)
const generateEmployeeId = () => {
    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `Emp_${randomCode}`;
};

const getUser = async (req, res) => {
    try {
        const users = await User.find();
        return respondSuccess(res, { users }, 'Get user list success', 200);
    } catch (error) {
        return respondServerError(res, "Server error , can't get User", error.message);
    }
};

const getEmployee = async (req, res) => {
    try {
        const employees = await Employee.find().populate("userId", { password: 0 }).populate("departmentId");
        return respondSuccess(res, { employees }, 'Get employees success', 200);
    } catch (error) {
        return respondServerError(res, "Server error , can't get Employee", error.message);
    }
};
const getEmployeeProfile = async (req, res) => {
    const { id } = req.params;
    try {
        const employees = await Employee.findOne({ employeeId: id }).populate("userId", { password: 0 }).populate("departmentId");
        if (!employees) {
            return respondNotFound(res, "Employee profile not found");
        }
        return respondSuccess(res, { employees }, 'Get employee profile success', 200);
    } catch (error) {
        return respondServerError(res, "Server error, can't get Profile Employee", error.message);
    }
};
// Hàm thêm nhân viên
const addEmployee = async (req, res) => {
    try {
        const { name, email, password, dob, gender, maritalStatus, designation, departmentCode, role } = req.body;
        console.log(req.body);

        const user = await User.findOne({ email });
        if (user) {
            return respondBadRequest(res, "employee registered");
        }

        // Find department by departmentCode
        const department = await Department.findOne({ departmentCode });
        if (!department) {
            return respondNotFound(res, "Department not found");
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role,
            image: req.file ? req.file.filename : ""
        })
        const saveUser = await newUser.save();

        // Generate employeeId automatically
        const generatedEmployeeId = generateEmployeeId();

        const newEmployee = new Employee({
            userId: saveUser._id,
            employeeId: generatedEmployeeId,
            gender,
            dob,
            maritalStatus,
            designation,
            departmentId: department._id,
        });
        await newEmployee.save();
        return respondCreated(res, { message: "Create Employee successfully", employeeId: generatedEmployeeId }, 'Create employee successfully');
    } catch (error) {
        return respondServerError(res, "Server error , can't add Employee", error.message);
    }

};

const editEmployee = async (req, res) => {
    const { id } = req.params; // employeeId từ params
    const { name, email, dob, gender, maritalStatus, designation, departmentCode } = req.body;

    try {
        // Tìm nhân viên theo employeeId
        const employee = await Employee.findOne({ employeeId: id });
        if (!employee) {
            return respondNotFound(res, "Employee not found");
        }
        const user = await User.findById({ _id: employee.userId });
        if (!user) {
            return respondNotFound(res, "User not found");
        }

        // Find department by departmentCode if provided
        let departmentId = employee.departmentId; // Keep existing if not provided
        if (departmentCode) {
            const department = await Department.findOne({ departmentCode });
            if (!department) {
                return respondNotFound(res, "Department not found");
            }
            departmentId = department._id;
        }

        // Prepare user update object
        const userUpdateData = { name, email };
        if (req.file) {
            userUpdateData.image = req.file.filename;
        }

        const updateUser = await User.findByIdAndUpdate({ _id: employee.userId }, userUpdateData);
        const updateEmployee = await Employee.findOneAndUpdate(
            { employeeId: id },
            {
                maritalStatus,
                designation,
                departmentId,
                dob,
                gender,
            },
            { new: true }
        );
        if (!updateEmployee || !updateUser) {
            return respondNotFound(res, "Both user and employee document not found");
        }
        return respondSuccess(res, { user: updateUser, employee: updateEmployee, message: "Cập nhật nhân viên thành công" }, 'Update employee success', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi máy chủ, không thể cập nhật nhân viên", error.message);
    }

};

const deleteEmployee = async (req, res) => {
    const { id } = req.params; // employeeId từ params

    try {
        // Tìm nhân viên theo employeeId
        const employee = await Employee.findOne({ employeeId: id });
        if (!employee) {
            return respondNotFound(res, "Employee not found");
        }

        // Get userId before deleting employee
        const userId = employee.userId;

        // Delete employee document
        await Employee.findOneAndDelete({ employeeId: id });

        // Delete user document
        await User.findByIdAndDelete(userId);

        return respondSuccess(res, { message: "Employee and associated user deleted successfully" }, 'Delete employee success', 200);
    } catch (error) {
        return respondServerError(res, "Lỗi máy chủ, không thể xóa nhân viên", error.message);
    }
};

export { addEmployee, getEmployee, getUser, getEmployeeProfile, editEmployee, deleteEmployee, upload };