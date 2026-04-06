
import Leave from '../models/Leave.js';
import path from 'path';
import multer from 'multer';
import { respondSuccess, respondCreated, respondServerError, respondNotFound, respondBadRequest } from '../utils/apiResponse.js';
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/leaves'); // Đường dẫn lưu trữ hình ảnh
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Tạo tên file duy nhất
    },
});
const upload = multer({ storage: storage });
// Tạo đơn xin nghỉ phép
const createLeaveRequest = async (req, res) => {
    const { leaveType, startDate, endDate, reason } = req.body;
    const employeeId = req.user._id;
    try {
        const leaveRequest = new Leave({ employeeId, leaveType, startDate, endDate, reason, proof: req.file ? req.file.filename : "" });
        await leaveRequest.save();
        return respondCreated(res, { leaveRequest }, 'Create leave request success');
    } catch (error) {
        return respondServerError(res, "Có lỗi xảy ra khi tạo đơn xin nghỉ phép.", error.message);
    }
};

// Lấy danh sách đơn xin nghỉ phép của nhân viên
const getLeaveRequests = async (req, res) => {
    const { employeeId } = req.params;
    try {
        const leaveRequests = await Leave.find(employeeId);
        return respondSuccess(res, { leaveRequests }, 'Get leave requests success', 200);
    } catch (error) {
        return respondServerError(res, "Có lỗi xảy ra khi lấy danh sách đơn xin nghỉ phép.", error.message);
    }
};

// Duyệt đơn xin nghỉ phép
const approveLeaveRequest = async (req, res) => {
    const { requestId, status } = req.body;
    try {
        const leaveRequest = await Leave.findById(requestId);
        if (!leaveRequest) {
            return respondNotFound(res, "Đơn xin nghỉ phép không tồn tại.");
        }

        // Kiểm tra nếu không có minh chứng
        if (!leaveRequest.proof && status === 'Approved') {
            return respondBadRequest(res, "Cần bổ sung minh chứng trước khi duyệt.");
        }

        leaveRequest.status = status;
        await leaveRequest.save();
        return respondSuccess(res, { leaveRequest }, 'Approve/update leave request success', 200);
    } catch (error) {
        return respondServerError(res, "Có lỗi xảy ra khi duyệt đơn xin nghỉ phép.", error.message);
    }
};
export { createLeaveRequest, getLeaveRequests, approveLeaveRequest, upload };
