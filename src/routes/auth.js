import { Router } from "express";
import { loginValidation } from "../validation/auth.js";
import { login, register } from "../controlller/auth.js";
import { registerValidation } from "../validation/auth.js";

const authRouter = Router();

authRouter.post('/login', loginValidation, login);
authRouter.post('/register', registerValidation, register);

export default authRouter;