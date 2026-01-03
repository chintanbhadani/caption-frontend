import multer from 'multer';
import { logger } from '../helper/logger.js';
import { ResponseCode, ResponseMsg } from '../utils/Response.js';
import { MAX_FILE_SIZE, validImageTypes } from '../utils/constants.js';

const limits = { fileSize: MAX_FILE_SIZE };

// File filter for image validation
const imageValidation = (req, file, callback) => {
    if (validImageTypes.includes(file.mimetype)) {
        callback(null, true);
    } else {
        callback(new Error('Invalid file type. Please upload a valid image.'));
    }
};

// Configure multer for local memory storage (no file saved to disk)
const uploadImageMulter = multer({
    storage: multer.memoryStorage(),
    fileFilter: imageValidation,
    limits
}).single('image');

export const uploadImage = function (req, res, next) {
    try {
        uploadImageMulter(req, res, async (err) => {
            if (err) {
                logger.error(`File upload error: ${err.message}`);
                return res.status(ResponseCode.BAD_REQUEST).json({
                    status: ResponseCode.BAD_REQUEST,
                    message: err.message || ResponseMsg.PLEASE_UPLOAD_VALID_FILE,
                    success: false,
                });
            }

            const file = req.file;

            // console.log(" file upload :: ", file);


            if (!file) {
                return next();
            }

            try {
                // Convert image buffer to base64 for OpenRouter API
                const base64Image = file.buffer.toString('base64');
                const mimeType = file.mimetype;

                console.log(" mimeType :: ", mimeType);

                // Create data URL format for OpenRouter
                const imageDataUrl = `data:${mimeType};base64,${base64Image}`;

                console.log(" imageDataUrl :: ", imageDataUrl);

                // Store the base64 data URL in request object
                req.image = imageDataUrl;

                // Optional: Also store original file info if needed
                req.fileInfo = {
                    originalname: file.originalname,
                    mimetype: file.mimetype,
                    size: file.size
                };

                next();
            } catch (processingError) {
                logger.error(`Error processing image: ${processingError}`);
                return res.status(ResponseCode.BAD_REQUEST).json({
                    status: ResponseCode.BAD_REQUEST,
                    message: ResponseMsg.SERVER_ERROR,
                    success: false,
                });
            }
        });
    } catch (error) {
        logger.error(`Error in uploadImage middleware: ${error}`);
        return res.status(ResponseCode.BAD_REQUEST).json({
            status: ResponseCode.BAD_REQUEST,
            message: ResponseMsg.SERVER_ERROR,
            success: false,
        });
    }
};