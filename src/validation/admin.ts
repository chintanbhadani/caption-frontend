import { NextFunction, Request, Response } from 'express';
import { deleteObject } from 'firebase/storage';
import Joi from 'joi';
import { logger } from '../helper/logger';
import AgeGroup from '../models/ageGroup';
import Break from '../models/break';
import District from '../models/district';
import Position from '../models/position';
import Region from '../models/region';
import Reliever from '../models/reliever';
import Scheduler from '../models/scheduler';
import Suburb from '../models/suburb';
import { ResponseCode, ResponseMsg } from '../utils/Response';
import {
    DocumentTypeValue,
    documentStatus,
    errMessageFormatter,
    gradeType,
    primaryProofType,
    primaryProofTypeReqDate,
    queryConstantValue,
    relieverStatus,
    repeatDayValue,
    secondaryProofType,
    secondaryProofTypeReqDate,
    signUpPlatform,
    taxCode,
} from '../utils/constants';
import {
    arrayOfNumberReqValidation,
    arrayValidation,
    booleanReqValidation,
    booleanValidation,
    dateReqValidation,
    dateValidation,
    dobReqValidation,
    dobValidation,
    emailReqValidation,
    emailValidation,
    enumValidation,
    integerReqValidation,
    integerValidation,
    mobileNumberReqValidation,
    mobileNumberValidation,
    numberArrayReqValidation,
    numberArrayValidation,
    numberReqValidation,
    numberValidation,
    passwordValidation,
    stringReqValidation,
    stringValidation,
    unavailabilityDateArray,
    validationTableId,
} from './constant';

const fileWilBeInReliever = [
    'cv',
    'academicTranscripts',
    'portrait',
    'workingEligibility',
    'primaryProofFile',
    'secondaryProofFile',
    'workingHoursLetter',
    'IRDFile',
];

export const validatePageAndLimit = <const>{
    page: numberValidation.label('Page'),
    limit: numberValidation.label('Limit'),
    search: stringValidation.label('Search'),
    showIsActive: booleanValidation,
    orderFieldName: stringValidation,
    orderBy: stringValidation.valid('ASC', 'DESC'),
};

export function loginValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            email: emailReqValidation,
            password: stringReqValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function updateGlobalSettingValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            updateJob: numberValidation,
            withdrawJob: numberValidation,
            OTPResend: numberValidation,
            OTPExpire: numberValidation,
            cancelJob: numberValidation,
            createJob: numberValidation,
            deactivationEmail: emailReqValidation,
            contactUsEmail: emailReqValidation,
            birthday: stringValidation,
            workAnniversary: stringValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function getReportValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const relievers = (await Reliever.findAll({ paranoid: false })).map((ele) => ele.dataValues.relieverId),
            schedulers = (await Scheduler.findAll({ paranoid: false })).map((ele) => ele.dataValues.schedulerId);

        const validation = Joi.object({
            schedulerId: validationTableId(schedulers, ResponseMsg.RELIEVER_NOT_EXIST).optional(),
            relieverId: validationTableId(relievers, ResponseMsg.RELIEVER_NOT_EXIST).optional(),
            from: dateReqValidation,
            to: dateReqValidation,
        }).xor('schedulerId', 'relieverId');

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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function changePasswordValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            oldPassword: passwordValidation,
            newPassword: passwordValidation.disallow(Joi.ref('oldPassword')),
            confirmPassword: passwordValidation.equal(Joi.ref('newPassword')),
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function addSchedulerValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            email: emailReqValidation,
            mobileNumber: mobileNumberReqValidation,
            name: stringReqValidation,
            dob: dobValidation().allow(null),
            profileImg: stringValidation.allow(null),
            centre: numberArrayReqValidation,
        });

        const { error } = validation.validate(req.body);

        if (error) {
            if (req?.profileStorage) {
                await deleteObject(req.profileStorage);

                logger.error(`Error in deleteObject ,addSchedulerValidation 1 ${req.profileStorage}`);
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

export async function updateSchedulerValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            email: emailValidation,
            mobileNumber: mobileNumberValidation,
            name: stringValidation,
            dob: dobValidation().allow(null),
            profileImg: stringValidation.allow(null),
            centre: numberArrayReqValidation,
        });

        const { error } = validation.validate(req.body);

        if (error) {
            if (req?.profileStorage) {
                await deleteObject(req.profileStorage);
                logger.error(`Error in deleteObject ,updateSchedulerValidation 1 ${req.profileStorage}`);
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

export function activateDeactivateValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            isActive: booleanReqValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function addCentreValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            centreName: stringReqValidation,
            suburbId: numberReqValidation,
            streetAddress: stringReqValidation,
            addressLine: stringValidation,
            postalCode: stringReqValidation.min(4).max(4).allow(null).trim().not('').label('Postal code'),
            showSelectReliever: booleanValidation,
            schedulerId: numberArrayValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function updateCentreValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            centreName: stringValidation,
            suburbId: integerReqValidation,
            addressLine: stringValidation,
            streetAddress: stringValidation,
            postalCode: stringReqValidation.min(4).max(4).allow(null).trim().not('').label('Postal code'),
            showSelectReliever: booleanValidation,
            schedulerId: arrayOfNumberReqValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function addRelieverValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const positions = (await Position.findAll()).map((e) => e.positionId);
        const regions = (await Region.findAll()).map((e) => e.regionId);
        const districts = (await District.findAll()).map((e) => e.districtId);
        const suburb = (await Suburb.findAll()).map((e) => e.suburbId);

        const validation = Joi.object({
            email: emailReqValidation.trim().not('').label('Email'),
            mobileNumber: mobileNumberReqValidation.allow(null).trim().not('').label('Mobile number'),
            name: stringReqValidation.trim().not('').label('Name'),
            position: validationTableId(positions, 'Enter valid position').label('Position'),
            dob: dobReqValidation().allow(null).label('DOB'),
            wage: Joi.number()
                .allow(null)
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.required(),
                    otherwise: Joi.optional(),
                })
                .label('Wage'),
            registrationNo: Joi.allow(null)
                .when('position', { is: 1, then: numberReqValidation.not(null) })
                .label('Registration Number'),
            expiryOfRegistration: Joi.allow(null)
                .when('position', { is: 1, then: dateReqValidation.not(null) })
                .label('Registration expiry date'),
            aidCertificate: Joi.boolean().label('Aid certificate'),
            expiryOfAidCertificate: dateValidation
                .allow(null)
                .when('aidCertificate', { is: true, then: dateReqValidation, otherwise: Joi.optional() })
                .label('Aid certificate expiry date'),
            region: validationTableId(regions, 'Enter valid regions').label('Region'),
            district: validationTableId(districts, 'Enter valid districts').label('District'),
            suburb: validationTableId(suburb, 'Enter valid suburb').label('Suburb'),
            isActive: booleanValidation,
            about: stringValidation.allow(null).trim().not('').label('About'),
            streetAddress: stringReqValidation.allow(null).trim().not('').label('Street address'),
            addressLine: stringValidation.allow(null).trim().not('').label('Address line'),
            grade: stringValidation
                .valid(...gradeType)
                .allow(null)
                .trim()
                .not('')
                .label('Grade'),
            postalCode: stringReqValidation.min(4).max(4).allow(null).trim().not('').label('Postal code'),
            unavailability: unavailabilityDateArray('Select valid date').label('Unavailability date'),
            signUpPlatform: stringReqValidation
                .valid(...signUpPlatform)
                .trim()
                .not('')
                .label('Sign up platform'),
            primaryProofType: stringReqValidation
                .valid(...primaryProofType)
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null),
                })
                .trim()
                .not('')
                .label('Primary proof'),
            secondaryProofType: stringReqValidation
                .valid(...secondaryProofType)
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null),
                })
                .trim()
                .not('')
                .label('Secondary proof'),
            IRDNumber: stringReqValidation
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null).optional(),
                })
                .min(7)
                .max(10)
                .label('IRD number'),
            taxCode: stringValidation
                .valid(...taxCode)
                .trim()
                .not('')
                .allow(null)
                .label('Tax code'),
            kiwiSaver: booleanValidation.allow(null).label('Kiwi saver'),
            bank: stringReqValidation
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null),
                })
                .trim()
                .not('')
                .label('Bank name'),
            account: stringReqValidation
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null),
                })
                .trim()
                .not('')
                .label('Account number'),
            password: passwordValidation
                .trim()
                .not('')
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null).optional(),
                })
                .trim()
                .not('')
                .label('Password'),
            otp: numberReqValidation
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null).optional(),
                })
                .label('OTP'),
            confirmPassword: passwordValidation
                .equal(Joi.ref('password'))
                .messages({ 'any.only': ResponseMsg.PASSWORD_NOT_SAME })
                .when('signUpPlatform', {
                    is: 'Admin',
                    then: Joi.allow(null).optional(),
                })
                .trim()
                .not('')
                .label('Confirm password'),
            expiryOfPrimaryProofType: dateValidation.label('Primary proof expiry date'),
            expiryOfSecondaryProofType: dateValidation.label('Secondary proof expiry date'),
        }).custom((value, helper) => {
            if (primaryProofTypeReqDate.includes(value?.primaryProofType) && !value.expiryOfPrimaryProofType) {
                return helper.message({
                    custom: 'Primary proof expiry date contains invalid value',
                });
            }

            if (secondaryProofTypeReqDate.includes(value?.secondaryProofType) && !value.expiryOfSecondaryProofType) {
                return helper.message({
                    custom: 'Secondary primary Proof expiry date contains invalid value',
                });
            }
        });

        const { error } = validation.validate(req.body);

        const signupType = req.body.signUpPlatform !== 'Admin';

        const fileValidation = Joi.object(
            Object.assign(
                {},
                ...fileWilBeInReliever.map((itm) => {
                    return {
                        [itm]: signupType
                            ? itm === 'academicTranscripts'
                                ? Joi.any().when('position', { is: 1, then: Joi.any().required(), otherwise: Joi.any() })
                                : itm === 'portrait'
                                ? Joi.any()
                                : itm === 'workingHoursLetter'
                                ? Joi.any()
                                : Joi.any().required().label(`${itm} File`)
                            : Joi.any(),
                    };
                })
            )
        );

        const { error: fileError } = fileValidation.validate(req.files, { allowUnknown: true });

        if (error || fileError) {
            logger.error(`Error in addRelieverValidation ${error?.message || fileError?.message}`);

            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error?.message || fileError?.message || ''),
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

export async function updateRelieverValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const positions = (await Position.findAll()).map((e) => e.positionId);
        const regions = (await Region.findAll()).map((e) => e.regionId);
        const districts = (await District.findAll()).map((e) => e.districtId);
        const suburb = (await Suburb.findAll()).map((e) => e.suburbId);

        const validation = Joi.object({
            email: emailReqValidation,
            mobileNumber: mobileNumberReqValidation,
            name: stringReqValidation,
            position: numberReqValidation.valid(...positions),
            dob: dobValidation().allow(null),
            wage: numberValidation,
            region: numberReqValidation.valid(...regions),
            district: numberReqValidation.valid(...districts),
            suburb: numberReqValidation.valid(...suburb),
            isActive: booleanValidation,
            registrationNo: Joi.allow(null).when('position', { is: '1', then: numberReqValidation.not(null) }),
            expiryOfRegistration: Joi.allow(null).when('position', { is: '1', then: dateReqValidation.not(null) }),
            aidCertificate: Joi.boolean().custom((val) => queryConstantValue.slice(0, 1).includes(val)),
            expiryOfAidCertificate: dateValidation.allow(null).when('aidCertificate', { is: true, then: dateReqValidation }),
            about: stringValidation.allow(null),
            profileImg: stringValidation.allow(null),
            streetAddress: stringValidation.allow(null),
            addressLine: stringValidation.allow(null),
            grade: stringValidation.valid(...gradeType).allow(null),
            postalCode: stringValidation.allow(null).min(4).max(4),
            unavailability: unavailabilityDateArray('Select valid date'),
            primaryProofType: stringValidation.valid(...primaryProofType).allow(null),
            secondaryProofType: stringValidation.valid(...secondaryProofType).allow(null),
            IRDNumber: stringValidation.min(7).max(10).allow(null),
            taxCode: stringValidation.allow(null),
            kiwiSaver: booleanValidation.allow(null),
            bank: stringValidation.allow(null),
            account: stringValidation.allow(null),
            ...Object.assign(
                {},
                ...fileWilBeInReliever.map((itm) => {
                    return { [itm]: Joi.any() };
                })
            ),
            expiryOfPrimaryProofType: dateValidation.label('Primary proof expiry date'),
            expiryOfSecondaryProofType: dateValidation.label('Secondary proof expiry date'),
        });

        const { error } = validation.validate(req.body);

        const fileValidation = Joi.object(
            Object.assign(
                {},
                ...fileWilBeInReliever.map((itm) => {
                    return { [itm]: Joi.any() };
                })
            )
        );

        const { error: fileError } = fileValidation.validate(req.files, { allowUnknown: true });

        if (error || fileError) {
            return res.status(ResponseCode.BAD_REQUEST).json({
                status: ResponseCode.BAD_REQUEST,
                message: errMessageFormatter(error?.message || fileError?.message || ''),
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

export function addBreakValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            breakTime: stringReqValidation,
            time: numberReqValidation,
            isActive: Joi.boolean(),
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function updateBreakValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            breakTime: stringReqValidation,
            time: numberReqValidation,
            isActive: booleanValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function addPositionValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            name: stringReqValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function updatePositionValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            name: stringValidation,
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
        logger.error(`Error ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function createJobByAdminValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const breaks = (await Break.findAll()).map((e) => e.breakId);
        const schedulers = (await Scheduler.findAll()).map((e) => e.schedulerId);

        const ageGroups = (await AgeGroup.findAll()).map((e) => e.ageGroupId);
        const positions = (await Position.findAll()).map((e) => e.positionId);

        const validation = Joi.object({
            breakId: validationTableId(breaks, ResponseMsg.BREAK_NOT_EXIST),
            scheduler: validationTableId(schedulers, ResponseMsg.SCHEDULER_NOT_EXIST),
            repeat: enumValidation([...repeatDayValue], 'Enter valid repeat value'),
            startDate: dateReqValidation,
            endDate: dateValidation.allow(null).when('repeat', { is: 'Every week', then: Joi.required() }).min(Joi.ref('startDate')),
            centre: numberReqValidation,
            ageGroupId: validationTableId(ageGroups, ResponseMsg.AGE_OF_GROUP_NOT_EXIST),
            positionId: validationTableId(positions, ResponseMsg.POSITION_NOT_EXIST),
            note: stringValidation.allow('', null),
            noOfRelievers: numberReqValidation,
            relieverSelection: booleanValidation,
            inFavorite: booleanValidation,
            inDistrict: booleanValidation,
            notifyRelievers: booleanValidation,
            sendSpecific: booleanValidation,
            reliever: numberArrayValidation.allow(null).when('sendSpecific', {
                is: true,
                then: Joi.array().length(Joi.ref('noOfRelievers')).required().messages({
                    'array.length':
                        'Please note that you can only select relievers as required for this job. Adjust your selection accordingly.',
                }),
            }),
            daysOfWeek: arrayValidation,
            analytics: booleanValidation,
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
        logger.error(`Error in createJobByAdminValidation${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export async function getCentresBySchedulerValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const schedulers = (await Scheduler.findAll()).map((e) => e.schedulerId);

        const validation = Joi.object({
            schedulerId: validationTableId(schedulers, ResponseMsg.SCHEDULER_NOT_EXIST),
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

export async function getRelieverListValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const positions = (await Position.findAll()).map((e) => e.positionId);

        const validation = Joi.object({
            date: stringReqValidation,
            status: enumValidation([...relieverStatus], 'Enter valid status'),
            positionId: validationTableId(positions, ResponseMsg.POSITION_NOT_EXIST),
            page: integerReqValidation,
            limit: integerReqValidation,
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

export function invoiceCreateValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            description: stringReqValidation,
            schedulerId: integerReqValidation,
            amount: integerReqValidation,
            fromDate: dateReqValidation,
            toDate: dateReqValidation,
            dueDate: dateReqValidation,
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
        logger.error(`Error in invoiceCreateValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function invoiceUpdateValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            description: stringValidation,
            schedulerId: integerValidation,
            invoiceId: integerReqValidation,
            amount: integerReqValidation,
            fromDate: dateReqValidation,
            toDate: dateReqValidation,
            invoiceFile: stringValidation,
            dueDate: dateReqValidation,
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
        logger.error(`Error in invoiceUpdateValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function relieverHoursUpdateValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            clockIn: dateValidation,
            clockOut: dateValidation.ruleset.greater(Joi.ref('clockIn')).rule({ message: 'Clock out must be greater than clock in' }),
            breakTime: numberValidation,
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
        logger.error(`Error in relieverHoursUpdateValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function updateRelieverDocumentValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            status: stringReqValidation.valid(...documentStatus),
            documentId: integerReqValidation,
            expiryDate: dateValidation.allow(null),
            documentType: stringReqValidation.valid(...DocumentTypeValue),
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
        logger.error(`Error updateRelieverDocumentValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}

export function timeSheetListValidation(req: Request, res: Response, next: NextFunction) {
    try {
        const validation = Joi.object({
            ...validatePageAndLimit,
            isApproved: booleanValidation.label('isApproved'),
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
        logger.error(`Error updateRelieverDocumentValidation ${error}`);

        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.VALIDATION_ERROR,
            success: false,
        });
    }
}
