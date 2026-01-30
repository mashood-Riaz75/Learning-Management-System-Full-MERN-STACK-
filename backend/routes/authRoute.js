import express from "express";
import { loginUser, registerTeacher } from "../controllers/authController.js";

const router = express.Router();

router.post("/register-teacher", registerTeacher);
router.post("/login", loginUser);

export default router;
