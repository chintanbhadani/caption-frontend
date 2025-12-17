import { Router } from "express";
import authRouter from "./auth.js";
import { generateOpenRouterCaption } from "../controlller/openai.js";
import userRouter from "./user.js";

const allRoutes = Router();

allRoutes.use('/auth', authRouter);
allRoutes.use('/caption', userRouter);

export default allRoutes;