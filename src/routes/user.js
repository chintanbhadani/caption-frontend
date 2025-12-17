import { Router } from "express";
import { generateOpenRouterCaption } from "../controlller/openai.js";
import { verifyUserLogin } from "../middleware/auth.js";
import { uploadImage } from "../firebase/documentUpload.js";

const userRouter = Router();

userRouter.post('/generate', verifyUserLogin, uploadImage, generateOpenRouterCaption);

export default userRouter;