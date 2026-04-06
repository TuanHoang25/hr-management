import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { respondNotFound, respondServerError } from '../utils/apiResponse.js';

const verifyUser = async (req, res, next) => {
    try {
        const token = req.headers.authorization && req.headers.authorization.split(' ')[1];
        if (!token) {
            return respondNotFound(res, 'No token provided');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return respondNotFound(res, 'Invalid token');
        }
        const user = await User.findById({ _id: decoded._id }).select('-password');
        if (!user) {
            return respondNotFound(res, 'User not found');
        }
        req.user = user;
        next();
    } catch (error) {
        return respondServerError(res, 'Loi Server (-99)', error.message);
    }
}
export default verifyUser;