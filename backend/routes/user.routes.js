import express from "express"
import userController from "../controllers/user.controller.js";
import {protect} from "../middlewares/auth_middleware.js"
import { upload } from "../config/multer.js";


const userRouter = express.Router();

userRouter.route("/api/auth/register")
.post(userController.registerUser)

userRouter.route("/api/auth/login")
.post(userController.loginUser)

userRouter.route("/api/auth/verify-otp")
.post(userController.verifyOTP);

userRouter.route("/api/auth/resend-otp")
.post(userController.resendOTP);

userRouter.route("/api/my-profile")           // jis k pass token ho ga whi es route ko access kry ga 
.get( protect, userController.getProfile)  

userRouter.route("/api/refresh")
.post(userController.refreshAccessToken)

userRouter.route("/api/forgot-password")
.post(userController.forgotPassword)

userRouter.route("/api/reset-password/:token")  
.post(userController.resetPassword)

userRouter.route("/api/upload-image")
.post(protect, upload.single("image"), userController.uploadProfileImage)

export default userRouter