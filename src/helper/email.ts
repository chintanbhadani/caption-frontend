import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { logger } from './logger';
import { MailOptionsInterface, MailSubject, V1MailOptions } from '../types/interface';
import ejs from 'ejs';
import path from 'path';
import { toNewZealand } from '../utils/constants';
import moment from 'moment';

dotenv.config();

const serverUrl = process.env.SERVER_URL;

const host = process.env.SMTP_HOST,
    port = Number(process.env.SMTP_PORT),
    user = process.env.SMTP_USER,
    pass = process.env.SMTP_PWD;

/**
 * @Sendgrid
 */

const transporter = nodemailer.createTransport({
    host,
    port,
    auth: {
        user,
        pass,
    },
});

const from = process.env.NOREPLY_EMAIL;

export const sendMail = async (toEmail: string, data: string, subject: MailSubject) => {
    return await new Promise((resolve, reject) => {
        const messageOptions = {
            from: 'no-reply@arohaconsulting.co.nz',
            to: toEmail,
            subject,
            html: data,
        };

        transporter.sendMail(messageOptions, (error) => {
            if (error) {
                logger.error(`Error in sendMail ${error}`);
                logger.error(`Error in ${subject} and email is ${toEmail}`);
                return reject(0);
            }

            logger.error(`Mail sent successfully for ${subject}`);
            logger.error(`${toEmail} in send mail`);
            return resolve(1);
        });
    });
};

export const sendMailWithTemplate = (data: MailOptionsInterface) => {
    return new Promise((resolve, reject) => {
        let templatePath = path.join(__dirname, '..', '..', 'src', 'template', `${data.for}.ejs`);

        if (__dirname.includes('build')) {
            templatePath = path.join(__dirname, '..', '..', '..', 'src', 'template', `${data.for}.ejs`);
        }

        const newZealandStartDate = toNewZealand(data?.startDate?.getTime() ?? 1);
        const getStartTime = moment(newZealandStartDate).format('hh:mm a');
        const getStartDate = moment(newZealandStartDate).format('MM/DD/YYYY');

        const newZealandEndDate = toNewZealand(data?.endDate?.getTime() ?? 1);
        const getEndTime = moment(newZealandEndDate).format('hh:mm a');
        const getEndDate = moment(newZealandEndDate).format('MM/DD/YYYY');

        ejs.renderFile(
            templatePath,
            {
                name: data.name,
                email: data.toEmail,
                password: data.password,
                note: data.note,
                startDate: getStartDate,
                endDate: getEndDate,
                startTime: getStartTime,
                endTime: getEndTime,
                centreName: data.centreName,
                schedulerName: data.schedulerName,
                position: data.position,
                mobileNumber: data.mobileNumber,
                deviceInfo: data.deviceInfo,
                version: data.version,
                messages: data.messages,
                userType: data.userType,
                serverUrl,
                reason: data.reason,
                docLink: data.docLink,
            },
            (err, tempData) => {
                if (err) {
                    logger.error(`Error in sendMailWithTemplate ${err}`);
                    logger.error(`Error in ${data.subject} and email is ${data.toEmail}`);

                    return reject(0);
                }

                const messageOptions = {
                    from,
                    to: data.toEmail,
                    subject: data.subject,
                    html: tempData,
                };

                transporter.sendMail(messageOptions, (error) => {
                    if (error) {
                        logger.error(`Error in sendMailWithTemplate ${error}`);
                        logger.error(`Error in ${data.subject} and email is ${data.toEmail}`);

                        return reject(0);
                    }

                    logger.error(`Mail sent successfully for ${data.subject}`);
                    logger.error(`${data.toEmail} in send mail`);
                    return resolve(1);
                });
            }
        );
    });
};

export const v1SendMailWithTemplate = <T extends V1MailOptions>(data: T) => {
    return new Promise((resolve, reject) => {
        let templatePath = path.join(__dirname, '..', '..', 'src', 'template', `${data.for}.ejs`);

        if (__dirname.includes('build')) {
            templatePath = path.join(__dirname, '..', '..', '..', 'src', 'template', `${data.for}.ejs`);
        }

        ejs.renderFile(
            templatePath,
            {
                serverUrl,
                ...data,
            },
            (err, tempData) => {
                if (err) {
                    logger.error(`Error in sendMailWithTemplate ${err}`);
                    logger.error(`Error in ${data.subject} and email is ${data.toEmail}`);

                    return reject(0);
                }

                const messageOptions = {
                    from,
                    to: data.toEmail,
                    subject: data.subject,
                    html: tempData,
                };

                transporter.sendMail(messageOptions, (error) => {
                    if (error) {
                        logger.error(`Error in sendMailWithTemplate ${error}`);
                        logger.error(`Error in ${data.subject} and email is ${data.toEmail}`);

                        return reject(0);
                    }

                    logger.error(`Mail sent successfully for ${data.subject}`);
                    logger.error(`${data.toEmail} in send mail`);
                    return resolve(1);
                });
            }
        );
    });
};
