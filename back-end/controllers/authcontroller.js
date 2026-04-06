import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Employee from '../models/Employee.js';
import { respondSuccess, respondServerError, respondNotFound, respondBadRequest } from '../utils/apiResponse.js';

const login = async (req, res) => {
    try {
        const { name, password } = req.body;
        //  console.log(`Received login request for Name: ${name}`);
        const user = await User.findOne({ name });
        // console.log({ name, password });
        if (!user) {
            console.log('Account not found in database');
            return respondNotFound(res, 'Khong tìm thay tai khoan');
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return respondNotFound(res, 'Password khong chinh xac');
        }
        const employee = await Employee.findOne({ userId: user._id });
        if (employee) {
            employee.location = req.body.location;
            await employee.save();
        }
        const token = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '10d' });
        return respondSuccess(res, { token, user: { email: user.email, name: user.name, _id: user._id, role: user.role, image: user.image } }, 'Login successful', 200);
    } catch (error) {
        console.error('Error during login:', error);
        return respondServerError(res, 'Loi server', error.message);
    }
};

const verify = async (req, res) => {
    return respondSuccess(res, { user: req.user }, 'Token valid', 200);
};

/**
 * API Đổi mật khẩu
 * Yêu cầu người dùng nhập mật khẩu cũ để xác minh danh tính
 * POST /api/auth/change-password
 * Body: {
 *   currentPassword: string,
 *   newPassword: string,
 *   confirmPassword: string
 * }
 */
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        const userId = req.user._id; // Từ middleware auth

        // Kiểm tra input
        if (!currentPassword || !newPassword || !confirmPassword) {
            return respondBadRequest(res, 'Vui lòng cung cấp mật khẩu cũ, mới và xác nhận');
        }

        // Kiểm tra mật khẩu mới và xác nhận khớp
        if (newPassword !== confirmPassword) {
            return respondBadRequest(res, 'Mật khẩu mới và xác nhận không khớp');
        }

        // Kiểm tra độ dài mật khẩu
        if (newPassword.length < 6) {
            return respondBadRequest(res, 'Mật khẩu mới phải ít nhất 6 ký tự');
        }

        // Kiểm tra mật khẩu mới không giống mật khẩu cũ
        if (currentPassword === newPassword) {
            return respondBadRequest(res, 'Mật khẩu mới phải khác mật khẩu cũ');
        }

        // Lấy user từ database (kèm password)
        const user = await User.findById(userId);
        if (!user) {
            return respondNotFound(res, 'Không tìm thấy người dùng');
        }

        // Xác minh mật khẩu cũ
        const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordCorrect) {
            return respondBadRequest(res, 'Mật khẩu cũ không chính xác');
        }

        // Hash mật khẩu mới
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        // Cập nhật mật khẩu
        user.password = hashedNewPassword;
        await user.save();

        return respondSuccess(res,
            { message: 'Đổi mật khẩu thành công' },
            'Đổi mật khẩu thành công',
            200
        );
    } catch (error) {
        console.error('Error during password change:', error);
        return respondServerError(res, 'Lỗi khi đổi mật khẩu', error.message);
    }
};

export { login, verify, changePassword };