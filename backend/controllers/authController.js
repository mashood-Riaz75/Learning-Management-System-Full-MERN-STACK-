import User from "../models/userModel.js";
import jwt from "jsonwebtoken";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Teacher Register
export const registerTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const teacher = await User.create({
      name,
      email,
      password,
      role: "teacher",
      status: "pending"
    });

    res.status(201).json({
      message: "Teacher registration successful. Please wait for admin approval.",
      user: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
        status: teacher.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Student Register
export const registerStudent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const student = await User.create({
      name,
      email,
      password,
      role: "student"
    });

    res.status(201).json({
      token: generateToken(student._id),
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
        role: student.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login (Teacher + Student)
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.role === "admin") {
      return res.status(403).json({ message: "Please use admin login" });
    }

    // Check if teacher is approved
    if (user.role === "teacher" && user.status !== "accepted") {
      return res.status(403).json({ 
        message: user.status === "pending" 
          ? "Your account is pending admin approval" 
          : "Your account has been rejected"
      });
    }

    res.json({
      token: generateToken(user._id),
      role: user.role,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

