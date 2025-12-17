import Joi from 'joi';
import { logger } from '../helper/logger.js';
import { ResponseCode, ResponseMsg } from '../utils/Response.js';
import { errMessageFormatter } from '../utils/constants.js';
import { emailReqValidation, passwordValidation } from './constant.js';

export function loginValidation(req, res, next) {
    try {
        const validation = Joi.object({
            email: emailReqValidation,
            password: passwordValidation,
        });

        const { error } = validation.validate(req.body);

        if (error) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error.message),
                success: false,
            });
        } else {
            return next();
        }
    } catch (error) {
        logger.error(`Error in loginValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function registerValidation(req, res, next) {
    try {
        const validation = Joi.object({
            email: emailReqValidation,
            password: passwordValidation,
        });

        const { error } = validation.validate(req.body);

        if (error) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error.message),
                success: false,
            });
        } else {
            return next();
        }
    } catch (error) {
        logger.error(`Error in registerValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function setPasswordValidation(req, res, next) {
    try {
        const validation = Joi.object({
            oldPassword: passwordValidation,
            newPassword: passwordValidation.disallow(Joi.ref('oldPassword')).messages({ 'any.invalid': ResponseMsg.SAME_PASSWORD }),
            confirmPassword: passwordValidation.equal(Joi.ref('newPassword')).messages({ 'any.only': ResponseMsg.CONFIRM_PASSWORD }),
        });

        const { error } = validation.validate(req.body);

        if (error) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error.message),
                success: false,
            });
        } else {
            return next();
        }
    } catch (error) {
        logger.error(`Error in setPasswordValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function forgotValidation(req, res, next) {
    try {
        const validation = Joi.object({
            email: emailReqValidation,
        });

        const { error } = validation.validate(req.body);

        if (error) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error.message),
                success: false,
            });
        } else {
            return next();
        }
    } catch (error) {
        logger.error(`Error in forgotValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function changePasswordValidation(req, res, next) {
    try {
        const validation = Joi.object({
            oldPassword: passwordValidation,
            newPassword: passwordValidation
                .disallow(Joi.ref('oldPassword'))
                .messages({ 'any.invalid': 'New password must be different than current password' }),
            confirmPassword: passwordValidation
                .equal(Joi.ref('newPassword'))
                .messages({ 'any.only': 'Confirm password must be same as new password' }),
            deviceId: stringReqValidation,
        });

        const { error } = validation.validate(req.body);

        if (error) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error.message),
                success: false,
            });
        } else {
            return next();
        }
    } catch (error) {
        logger.error(`Error in changePasswordValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}
