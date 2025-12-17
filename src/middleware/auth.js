import { logger } from "../helper/logger.js";
import Jwt from 'jsonwebtoken';
import { ResponseCode, ResponseMsg } from "../utils/Response.js";
import { User } from "../models/user.js";

export const createJwt = async (payload, expireAfter7Days) => {
    try {
        let jwtOptions;

        if (expireAfter7Days) {
            jwtOptions = {
                expiresIn: '7d',
            };
        }

        const token = Jwt.sign(payload, process.env.JWT_SECRET || 'creatorFlow9', jwtOptions);

        return token;
    } catch (error) {
        logger.error(`Error ${error}`);
    }
};

export const verifyUserLogin = async (req, res, next) => {
    try {
        let token = req.headers?.authorization;

        if (typeof token === 'string') {
            token = token.split(' ')[1];

            if (!token) {
                return res.status(ResponseCode.UNAUTHORIZED).json({
                    status: ResponseCode.UNAUTHORIZED,
                    message: ResponseMsg.NOT_AUTHORIZE,
                    success: false,
                });
            }

            const data = Jwt.verify(token, process.env.JWT_SECRET || 'creatorFlow9');

            console.log(" data :", data);


            if (data.userId) {
                const user = await User.findOne({ where: { id: data.userId } });

                if (!user) {
                    return res.status(ResponseCode.UNAUTHORIZED).json({
                        status: ResponseCode.UNAUTHORIZED,
                        message: ResponseMsg.USER_NOT_EXIST,
                        success: false,
                    });
                }

                if (user !== null) {
                    req.user = user;
                    req.userId = user?.id;
                    return next();
                }
            }

            return res.status(ResponseCode.UNAUTHORIZED).json({
                status: ResponseCode.UNAUTHORIZED,
                message: ResponseMsg.NOT_AUTHORIZE,
                success: false,
            });
        } else {
            return res.status(ResponseCode.UNAUTHORIZED).json({
                status: ResponseCode.UNAUTHORIZED,
                message: ResponseMsg.NOT_AUTHORIZE,
                success: false,
            });
        }
    } catch (error) {
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.NOT_AUTHORIZE,
            success: false,
        });
    }
};