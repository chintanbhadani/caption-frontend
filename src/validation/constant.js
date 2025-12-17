import Joi from 'joi';

export const dobValidation = () => {
    const a = Date.now() - 1000 * 60 * 60 * 24 * 365 * 18;
    return Joi.date().max(a).message('Enter valid DOB');
};

export const dobReqValidation = () => {
    const a = Date.now() - 1000 * 60 * 60 * 24 * 365 * 18;
    return Joi.date().required().max(a).message('Enter valid DOB');
};

export const stringValidation = Joi.string();

export const stringReqValidation = stringValidation.required();

export const emailReqValidation = stringReqValidation.email().messages({
    'any.required': 'email is required',
    'string.email': 'Enter valid email',
});

export const emailValidation = stringValidation.email();

export const passwordValidation = stringReqValidation.min(8);

export const mobileNumberReqValidation = stringReqValidation.min(5).max(15).message('Enter valid mobile number');

export const mobileNumberValidation = stringValidation.min(5).max(15).message('Enter valid mobile number');

export const booleanValidation = Joi.boolean();

export const booleanReqValidation = Joi.boolean().strict(true).required();

export const integerReqValidation = Joi.number().integer();

export const integerValidation = Joi.number().integer();

export const numberValidation = Joi.number().required();

export const arrayOfNumberReqValidation = Joi.array().items(integerReqValidation).required();

export const arrayOfNumberValidation = Joi.array().items(integerReqValidation);

export const numberReqValidation = integerReqValidation.required();

export const dateValidation = Joi.date();

export const expiryDateValidation = (message) => {
    const currentDate = new Date();

    return Joi.array().items(dateValidation.min(currentDate)).allow(null).messages({ 'array.base': message, 'date.min': message });
};
export const expiryOfAidCertificate = (message, relieverDate, bodyDate) => {
    const currentDate = new Date();
    if (relieverDate !== bodyDate || relieverDate === null) {
        return dateValidation.min(currentDate).allow(null).messages({ 'date.min': message });
    }

    return dateValidation.allow(null);
};

export const dateReqValidation = Joi.date().required();

export const arrayValidation = Joi.array().items(stringValidation);

export const numberArrayValidation = Joi.array().items(integerReqValidation);

export const numberArrayReqValidation = numberArrayValidation.min(1).required();

export const enumValidation = (value, message) => {
    return stringValidation.valid(...value).messages({ 'any.only': message });
};

export const validationTableId = (id, message) => {
    if (id.length <= 0) {
        id.push(0);
    }
    return numberReqValidation.valid(...id).messages({ 'any.only': message });
};

export const unavailabilityDateArray = (message) => {
    const currentDate = new Date();

    currentDate.setDate(currentDate.getDate() - 1);

    const lastDayOfNextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 3, 0);

    return Joi.array()
        .items(dateValidation.min(currentDate).max(lastDayOfNextMonth))
        .allow(null)
        .messages({ 'array.base': message, 'date.min': message, 'date.max': message });
};

export const checkFileTimeStamp = (filePath, forMatch) => {
    const timeStampOfFile = filePath.slice(filePath.lastIndexOf('_') + 1, filePath.lastIndexOf('.'));
    return filePath.includes(forMatch) && !isNaN(+timeStampOfFile) && +timeStampOfFile < Date.now() - 5 * 60 * 1000;
};
