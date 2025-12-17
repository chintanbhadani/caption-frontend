import { NextFunction, Request, Response } from 'express';
import Joi from 'joi';
import { logger } from '../helper/logger';
import District from '../models/district';
import Job from '../models/job';
import Position from '../models/position';
import Region from '../models/region';
import Reliever from '../models/reliever';
import RelieverJobTime from '../models/relieverJobTime';
import Suburb from '../models/suburb';
import { ResponseCode, ResponseMsg } from '../utils/Response';
import {
    errMessageFormatter,
    primaryProofType,
    primaryProofTypeReqDate,
    secondaryProofType,
    secondaryProofTypeReqDate,
    typeForRelieverJobList,
} from '../utils/constants';
import {
    booleanValidation,
    dateValidation,
    dobValidation,
    emailReqValidation,
    enumValidation,
    expiryOfAidCertificate,
    integerReqValidation,
    integerValidation,
    mobileNumberReqValidation,
    numberReqValidation,
    stringReqValidation,
    stringValidation,
    unavailabilityDateArray,
    validationTableId,
} from './constant';

export async function changeJobStatusForRelieverValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const jobs = (await Job.findAll()).map((e) => e.jobId);

        const validation = Joi.object({
            status: Joi.string()
                .valid('applied', 'ignored', 'withdrawn')
                .required()
                .messages({ 'any.only': ResponseMsg.SELECT_VALID_STATUS }),
            jobId: validationTableId(jobs, 'Enter valid jobId'),
            reason: stringValidation.when('status', { is: 'withdrawn', then: Joi.required() }),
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
        logger.error(`Error in changeJobStatusForRelieverValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function updateRelieverValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const positions = (await Position.findAll()).map((e) => e.positionId);
        const regions = (await Region.findAll()).map((e) => e.regionId);
        const districts = (await District.findAll()).map((e) => e.districtId);
        const suburb = (await Suburb.findAll()).map((e) => e.suburbId);
        const reliever = await Reliever.findOne({ where: { relieverId: req.relieverId } });

        const relieverDate = reliever?.expiryOfAidCertificate ?? null;
        const registrationExpiryDate = reliever?.expiryOfRegistration ?? null;

        const validation = Joi.object({
            email: emailReqValidation,
            mobileNumber: mobileNumberReqValidation,
            name: stringReqValidation,
            position: validationTableId(positions, 'Enter valid position'),
            dob: dobValidation().allow(null),
            region: validationTableId(regions, 'Enter valid regions'),
            district: validationTableId(districts, 'Enter valid districts'),
            suburb: validationTableId(suburb, 'Enter valid suburb'),
            about: stringValidation.allow('', null),
            aidCertificate: Joi.boolean(),
            expiryOfAidCertificate: expiryOfAidCertificate(
                'Select valid expiry Of AidCertificate',
                relieverDate,
                req.body.expiryOfAidCertificate
            ).when('aidCertificate', {
                is: true,
                then: Joi.required(),
            }),
            profileImg: stringValidation.allow(null),
            date: unavailabilityDateArray('Select valid date'),
            registrationNo: integerReqValidation.when('position', { is: 1, then: numberReqValidation }),
            expiryOfRegistration: expiryOfAidCertificate(
                'Select valid expiry of registration',
                registrationExpiryDate,
                req.body.expiryOfRegistration
            ).when('position', { is: 1, then: Joi.required() }),
            primaryProofType: stringValidation.valid(...primaryProofType).allow(null),
            secondaryProofType: stringValidation.valid(...secondaryProofType).allow(null),
            expiryOfPrimaryProofType: dateValidation,
            wage: Joi.number(),
            expiryOfSecondaryProofType: dateValidation,
        })
            .custom((value, helper) => {
                if (primaryProofTypeReqDate.includes(value?.primaryProofType) && !value.expiryOfPrimaryProofType) {
                    return helper.error('any.valid');
                }

                if (secondaryProofTypeReqDate.includes(value?.secondaryProofType) && !value.expiryOfSecondaryProofType) {
                    return helper.error('any.valid');
                }

                return true;
            })
            .messages({ 'any.valid': 'Expiry date contains invalid value' });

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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function getJobListValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            type: enumValidation([...typeForRelieverJobList], 'Enter valid type value'),
            applied: booleanValidation,
            accepted: booleanValidation,
            byDate: booleanValidation,
            toDay: booleanValidation,
            from: dateValidation.allow('null'),
            to: dateValidation.allow('null'),
            limit: integerReqValidation,
            page: integerReqValidation,
            analytics: booleanValidation,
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
        logger.error(`Error in getCentresBySchedulerValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function jobTimeValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const jobTimes = (await RelieverJobTime.findAll()).map((e) => e.id);

        const validation = Joi.object({
            jobTimeId: validationTableId(jobTimes, 'Enter valid job time Id'),
            clockIn: dateValidation,
            clockOut: dateValidation,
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
        logger.error(`Error in jobTimeValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function updateJobTimeValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const jobs = (await RelieverJobTime.findAll()).map((e) => e.id);

        const validation = Joi.object({
            jobTimeId: validationTableId(jobs, 'Enter valid job time id'),
            clockIn: dateValidation.optional().allow('', null),
            clockOut: dateValidation.optional().allow('', null),
            breakTime: stringValidation.optional().allow('', null),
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
        logger.error(`Error in jobTimeValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function getJobTimeByIdValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const jobTimeId = (await RelieverJobTime.findAll()).map((e) => e.id);

        const validation = Joi.object({
            jobTimeId: validationTableId(jobTimeId, ResponseMsg.JOB_TIME_NOT_EXIST),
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
        logger.error(`Error in getJobTimeByIdValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}
export async function getRelieverJobTimeSheetValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const jobs = (await Job.findAll()).map((e) => e.jobId);

        const validation = Joi.object({
            jobId: validationTableId(jobs, 'Enter valid jobId'),
            limit: integerValidation,
            page: integerValidation,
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
        logger.error(`Error in getRelieverJobTimeSheetValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function timeSheetCentreListValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            isPrevData: booleanValidation,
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
        logger.error(`Error in timeSheetCentreListValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}
