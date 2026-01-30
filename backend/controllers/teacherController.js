import User from "../models/userModel.js";
import Student from "../models/studentModel.js";
import generatePassword from "../utils/generatePassword.js";
import sendEmail from "../utils/sendEmail.js";

/**
 * ADD STUDENT
 */
export const addStudent = async (req, res) => {
  const { name, email, rollNo, gender, department, courses } = req.body;

  if (!name || !email || !rollNo || !gender || !department || !courses?.length) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ message: "Student email already exists" });
  }

  const password = generatePassword();

  // Create student user
  const studentUser = await User.create({
    name,
    email,
    password,
    role: "student"
  });

  // Create student profile
  const student = await Student.create({
    user: studentUser._id,
    teacher: req.user._id,
    rollNo,
    gender,
    department,
    courses
  });

  // Send credentials
  await sendEmail({
    to: email,
    subject: "Your LMS Login Credentials",
    html: `
      <h3>Welcome to LMS</h3>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Password:</strong> ${password}</p>
      <p>Please login and change your password.</p>
    `
  });

  res.status(201).json({
    message: "Student added successfully",
    student
  });
};

/**
 * GET TEACHER STUDENTS
 */
export const getMyStudents = async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { "user.name": { $regex: req.query.search, $options: "i" } },
          { "user.email": { $regex: req.query.search, $options: "i" } }
        ]
      }
    : {};

  const students = await Student.find({ teacher: req.user._id })
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.json(students);
};

/**
 * STUDENT COUNT
 */
export const studentCount = async (req, res) => {
  const count = await Student.countDocuments({ teacher: req.user._id });
  res.json({ count });
};

/**
 * UPDATE STUDENT
 */
export const updateStudent = async (req, res) => {
  const { studentId } = req.params;
  const { name, email, rollNo, gender, department, courses } = req.body;

  if (!name || !email || !rollNo || !gender || !department || !courses?.length) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const student = await Student.findById(studentId);
  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  // Check if teacher owns this student
  if (student.teacher.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Unauthorized" });
  }

  // Update user info
  await User.findByIdAndUpdate(student.user, {
    name,
    email
  });

  // Update student info
  const updatedStudent = await Student.findByIdAndUpdate(
    studentId,
    {
      rollNo,
      gender,
      department,
      courses
    },
    { new: true }
  ).populate("user", "name email");

  res.json({
    message: "Student updated successfully",
    student: updatedStudent
  });
};
