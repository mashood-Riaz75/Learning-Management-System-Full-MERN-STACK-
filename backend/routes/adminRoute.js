import express from "express";
import {
  adminLogin,
  registerAdmin,
  getAllStudents,
  searchStudents,
  getStudentCount,
  scheduleStudentDeletion,
  getScheduledDeletions,
  cancelScheduledDeletion,
  getDeletionStatus,
  getPendingTeachers,
  getApprovedTeachers,
  approveTeacher,
  rejectTeacher,
  deleteStudent,
  deleteMultipleStudents
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerAdmin);
router.post("/login", adminLogin);

// Protected admin routes
router.get("/students/count", protect, adminOnly, getStudentCount);
router.get("/students", protect, adminOnly, getAllStudents);
router.get("/students/search", protect, adminOnly, searchStudents);

// Delete routes
router.delete("/student/:studentId", protect, adminOnly, deleteStudent);
router.post("/students/delete-multiple", protect, adminOnly, deleteMultipleStudents);

// Scheduled deletion routes
router.post("/delete-schedule", protect, adminOnly, scheduleStudentDeletion);
router.get("/scheduled-deletions", protect, adminOnly, getScheduledDeletions);
router.get("/deletion-status/:deletionId", protect, adminOnly, getDeletionStatus);
router.put("/cancel-deletion/:deletionId", protect, adminOnly, cancelScheduledDeletion);

// Teacher approval routes
router.get("/teachers/pending", protect, adminOnly, getPendingTeachers);
router.get("/teachers/approved", protect, adminOnly, getApprovedTeachers);
router.put("/teachers/approve/:teacherId", protect, adminOnly, approveTeacher);
router.put("/teachers/reject/:teacherId", protect, adminOnly, rejectTeacher);

export default router;
