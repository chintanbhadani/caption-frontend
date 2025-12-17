import { createJwt } from "../middleware/auth.js";
import { User } from "../models/user.js";
import { ResponseCode, ResponseMsg } from "../utils/Response.js";
import bcrypt from 'bcrypt';

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } })

        if (!user) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: ResponseMsg.USER_NOT_EXIST,
                success: false,
            });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);

        if (!isPasswordMatch) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: ResponseMsg.INVALID_CREDENTIALS,
                success: false,
            });
        }

        const token = await createJwt({
            userId: user.id,
        });


        res.status(ResponseCode.OK).json({
            status: ResponseCode.OK,
            message: ResponseMsg.LOGIN_SUCCESS,
            success: true,
            data: { user: user, token: token }
        });
    } catch (error) {
        console.log(error);
        res.status(ResponseCode.SERVER_ERROR).json({
            status: ResponseCode.SERVER_ERROR,
            message: ResponseMsg.SERVER_ERROR,
            success: false,
        });
    }
};

export const register = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } })

        if (user) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: ResponseMsg.USER_ALREADY_EXIST,
                success: false,
            });
        }

        const salt = await bcrypt.genSalt(8);
        const hashedPassword = await bcrypt.hash(password, salt);

        const createdUser = await User.create({
            email,
            password: hashedPassword
        });

        res.status(ResponseCode.CREATED).json({
            status: ResponseCode.CREATED,
            message: ResponseMsg.USER_REGISTER_SUCCESS,
            success: true,
        });
    } catch (error) {
        console.log(error);
        res.status(ResponseCode.SERVER_ERROR).json({
            status: ResponseCode.SERVER_ERROR,
            message: ResponseMsg.SERVER_ERROR,
            success: false,
        });
    }
};

export const logout = (req, res) => {

    res.send('Logout');
};

export const forgotPassword = (req, res) => {
    res.send('Forgot Password');
};

export const resetPassword = (req, res) => {
    res.send('Reset Password');
};
