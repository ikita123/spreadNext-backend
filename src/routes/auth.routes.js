import express from "express";
import { sendOtpController, verifyOtpController } from "../controllers/otp.controller.js";
import { registerUser, loginUser } from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/send-otp", sendOtpController);
router.post("/verify-otp", verifyOtpController);

router.post("/register", registerUser);
router.post("/login", loginUser);

export default router;
