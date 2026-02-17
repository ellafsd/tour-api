import express from "express";
import {signup, login, logout, forgotPassword, resetPassword, updatePassword} from "../controller/authController.js";
import { protect } from "../middlewares/protect.js";


const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", protect, logout);

router.post("/forgot-password", forgotPassword);

router.patch("/reset-password/:token", resetPassword);

router.patch("/update-password", protect, updatePassword);


export default router;