import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../helper/logger';
import { ResponseCode, ResponseMsg } from '../utils/Response';
import {
    arrayOfNumberValidation,
    arrayValidation,
    booleanReqValidation,
    booleanValidation,
    dateReqValidation,
    dateValidation,
    dobValidation,
    emailReqValidation,
    enumValidation,
    integerReqValidation,
    mobileNumberReqValidation,
    numberReqValidation,
    numberValidation,
    stringReqValidation,
    stringValidation,
    validationTableId,
} from './constant';
import { errMessageFormatter, minJobTime, repeatDayValue } from '../utils/constants';
import Break from '../models/break';
import AgeOfGroup from '../models/ageGroup';
import Position from '../models/position';
import Job from '../models/job';
import Reliever from '../models/reliever';
import moment from 'moment';
import Centre from '../models/centre';
import { deleteObject } from 'firebase/storage';

const jobValidation = {
    repeat: enumValidation([...repeatDayValue], 'Enter valid repeat value'),
    startDate: dateReqValidation,
    endDate: dateReqValidation
        .when('repeat', {
            is: 'Every week',
            then: Joi.date().min(
                Joi.ref('startDate', {
                    adjust(value) {
                        return moment(value).add(7, 'days');
                    },
                })
            ),
        })
        .min(
            Joi.ref('startDate', {
                adjust(value) {
                    return moment(value).add(minJobTime, 'hours');
                },
            })
        )
        .messages({ 'date.min': ResponseMsg.ENTER_VALID_END_DATE }),
    centre: numberReqValidation,
    note: stringValidation.allow(null, ''),
    noOfRelievers: numberReqValidation,
    relieverSelection: booleanValidation,
    inFavorite: booleanValidation,
    inDistrict: booleanValidation,
    sendSpecific: booleanValidation,
    analytics: booleanValidation.optional(),
    reliever: arrayOfNumberValidation
        .when('sendSpecific', { is: true, then: Joi.required() })
        .min(Joi.ref('noOfRelievers'))
        .empty(Joi.array().length(0))
        .messages({ 'array.min': 'Please select mentioned amount of relievers', 'any.required': 'Please select reliever' }),
    daysOfWeek: arrayValidation.required().when('repeat', { is: "Don't repeat", then: Joi.allow(null).optional() }),
};

export async function createJobValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const breaks = (await Break.findAll({ where: { isActive: true } })).map((e) => e.breakId);

        const ageGroups = (await AgeOfGroup.findAll({ where: { isActive: true } })).map((e) => e.ageGroupId);
        const positions = (await Position.findAll({ where: { isActive: true } })).map((e) => e.positionId);

        const validation = Joi.object({
            ...jobValidation,
            breakId: validationTableId(breaks, 'enter valid break'),
            ageGroupId: validationTableId(ageGroups, 'enter valid ageGroup'),
            position: validationTableId(positions, 'enter valid position'),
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
        logger.error(`Error in createJobValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function updateJobValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const breaks = (await Break.findAll()).map((e) => e.breakId);

        const ageGroups = (await AgeOfGroup.findAll()).map((e) => e.ageGroupId);
        const positions = (await Position.findAll()).map((e) => e.positionId);

        const validation = Joi.object({
            ...jobValidation,
            breakId: validationTableId(breaks, 'enter valid break'),
            ageGroupId: validationTableId(ageGroups, 'enter valid ageGroup'),
            position: validationTableId(positions, 'enter valid position'),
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
        logger.error(`Error in updateJobValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function changeJobStatusForSchedulerValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const jobs = (await Job.findAll()).map((e) => e.jobId);
        const relievers = (await Reliever.findAll()).map((e) => e.relieverId);

        const validation = Joi.object({
            status: Joi.string().valid('accepted').required().messages({ 'any.only': ResponseMsg.SELECT_VALID_STATUS }),
            jobId: validationTableId(jobs, 'Enter valid jobId'),
            relieverId: validationTableId(relievers, 'Enter valid relieverId'),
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
        logger.error(`Error in changeJobStatusForSchedulerValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function cancelJobStatusForSchedulerValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const jobs = (await Job.findAll()).map((e) => e.jobId);

        const validation = Joi.object({
            jobId: validationTableId(jobs, 'Enter valid jobId'),
            reason: stringReqValidation,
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
        logger.error(`Error in cancelJobStatusForSchedulerValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function addFeedBackValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const centres = (await Centre.findAll()).map((e) => e.centreId);
        const relievers = (await Reliever.findAll({ where: { isActive: true } })).map((e) => e.relieverId);

        const validation = Joi.object({
            centreId: validationTableId(centres, 'Enter valid centre'),
            relieverId: validationTableId(relievers, 'Enter valid reliever'),
            jobId: integerReqValidation,
            rating: numberValidation.precision(1).positive().disallow(0).max(5).min(0.5),
            feedBack: stringReqValidation,
        });

        const { error } = validation.validate(req.body, { convert: false });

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
        logger.error(`Error in addFeedBackValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function notificationOnOfValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            notificationEnabled: booleanReqValidation,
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
        logger.error(`Error in notificationOnOfValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}
export function validateSendDocMailURL(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            relieverId: numberReqValidation,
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
        logger.error(`Error in validateSendDocMailURL ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}
export function validateGetRelieverDoc(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            token: stringReqValidation,
            password: stringReqValidation,
        });

        const { error } = validation.validate(req.query);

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
        logger.error(`Error in validateGetReliverDoc ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function searchRelieverValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const positions = (await Position.findAll()).map((e) => e.positionId);

        const validation = Joi.object({
            positionId: validationTableId(positions, ResponseMsg.POSITION_NOT_EXIST),
        });

        const { error } = validation.validate(req.params);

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
        logger.error(`Error in getCentresBySchedulerValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function favoriteRelieverForCentreValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const relievers = (await Reliever.findAll()).map((e) => e.relieverId);
        const centres = (await Centre.findAll()).map((e) => e.centreId);

        const validation = Joi.object({
            relieverId: validationTableId(relievers, ResponseMsg.RELIEVER_NOT_FOUND),
            centreId: validationTableId(centres, ResponseMsg.CENTRE_NOT_EXISTS),
        });

        const { error } = validation.validate(req.params);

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
        logger.error(`Error in getCentresBySchedulerValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function schedulerUpdateProfileValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            email: emailReqValidation,
            mobileNumber: mobileNumberReqValidation,
            name: stringReqValidation,
            dob: dobValidation().allow(null),
            profileImg: stringValidation.allow(null),
            about: stringValidation.allow('', null),
        });

        const { error } = validation.validate(req.body);

        if (error) {
            if (req?.profileStorage) {
                await deleteObject(req.profileStorage);
                logger.error(`Error in deleteObject ,schedulerUpdateProfileValidation 1 ${req.profileStorage}`);
            }

            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error.message),
                success: false,
            });
        } else {
            return next();
        }
    } catch (error) {
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function validateUpdateRelieverStatus(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            isApproved: booleanReqValidation.optional(),
            clockIn: dateValidation.optional().allow('', null),
            clockOut: dateValidation.optional().allow('', null),
            breakTime: numberValidation.optional().allow('', null),
            note: stringValidation.optional().allow('', null),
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
        logger.error(`Error in validateUpdateRelieverStatus ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function validateRelieverListForUnapprovedJobTime(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            date: stringReqValidation,
            centreId: numberReqValidation,
        });

        const { error } = validation.validate(req.query);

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
        logger.error(`Error in validateRelieverListForUnapproveJobTime ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}
