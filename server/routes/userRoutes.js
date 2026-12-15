
import express from "express";

import {
    getUserById,
    getUserResumes,
    loginUser,
    registerUser,
    forgotPassword,
    verifyResetOTP,
    resetPassword
} from "../controllers/userController.js";

import protect from "../middlewares/authMiddleware.js";

const userRouter = express.Router();

// Existing authentication routes
userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);

// Forgot password routes
userRouter.post("/forgot-password", forgotPassword);
userRouter.post("/verify-reset-otp", verifyResetOTP);
userRouter.post("/reset-password", resetPassword);

// Existing protected routes
userRouter.get("/data", protect, getUserById);
userRouter.get("/resumes", protect, getUserResumes);

export default userRouter;
