import { Router } from "express";
import { forgetPassword, profile, singin, singUp, verifyEmail } from "../Controllers/Auth.controller.js";
import { authenticate } from "../Middleware/Auth.Middleware.js";
const router = Router()

router.post("/singup",singUp)
router.post("/singin", singin)
router.post("/verify-email", verifyEmail)
router.post("/forget-password", forgetPassword)
router.get("/profile", authenticate, profile)


export default router