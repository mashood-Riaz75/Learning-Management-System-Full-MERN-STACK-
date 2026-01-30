import express from "express";
import {
  addStudent,
  getMyStudents,
  studentCount,
  updateStudent
} from "../controllers/teacherController.js";
import { protect, teacherOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/add-student", protect, teacherOnly, addStudent);
router.get("/students", protect, teacherOnly, getMyStudents);
router.get("/students/count", protect, teacherOnly, studentCount);
router.put("/student/:studentId", protect, teacherOnly, updateStudent);

export default router;
