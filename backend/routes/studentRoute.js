import express from "express";
import {
  getMyProfile,
  getStudentsByTeacher,
  uploadProfileImage,
} from "../controllers/studentController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { roleCheck } from "../middlewares/errorMiddleware.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

// get logged-in student profile
router.get("/me", protect, getMyProfile);

// teacher → get own students
router.get(
  "/teacher/students",
  protect,
  roleCheck("teacher"),
  getStudentsByTeacher
);

// ✅ FIXED IMAGE UPLOAD ROUTE
router.put(
  "/upload-image",
  protect,
  upload.single("profileImage"), // 🔥 MATCH FRONTEND
  uploadProfileImage
);

export default router;
