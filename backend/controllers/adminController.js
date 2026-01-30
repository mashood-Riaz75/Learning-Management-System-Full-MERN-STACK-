import User from "../models/userModel.js";
import Student from "../models/studentModel.js";
import ScheduledDeletion from "../models/scheduledDeletionModel.js";
import jwt from "jsonwebtoken";
import generatePassword from "../utils/generatePassword.js";
import sendEmail from "../utils/sendEmail.js";
import { getRemainingTime } from "../utils/cronJobs.js";
import { emitToUser, emitToAll } from "../utils/socketHandler.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Admin Register (Only for initial setup)
export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Password validation (minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 number, 1 special character)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        message: "Password must be at least 8 characters with uppercase, lowercase, number, and special character" 
      });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const admin = await User.create({
      name,
      email,
      password,
      role: "admin"
    });

    res.status(201).json({
      token: generateToken(admin._id),
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      },
      message: "Admin registered successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin Login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const admin = await User.findOne({ email });
    if (!admin || admin.role !== "admin") {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({
      token: generateToken(admin._id),
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      },
      message: "Admin login successful"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin Add Student
export const adminAddStudent = async (req, res) => {
  try {
    const { name, email, rollNo, gender, department, courses, teacher } = req.body;

    if (!name || !email || !rollNo || !gender || !department || !courses?.length) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Student email already exists" });
    }

    // Validate teacher exists if provided
    let teacherId = teacher;
    if (teacher) {
      const teacherUser = await User.findOne({ _id: teacher, role: "teacher" });
      if (!teacherUser) {
        return res.status(400).json({ message: "Invalid teacher ID" });
      }
      teacherId = teacher;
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
      teacher: teacherId || null,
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
      student: {
        ...student.toObject(),
        user: {
          name: studentUser.name,
          email: studentUser.email,
          role: studentUser.role
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all students with pagination and search
export const getAllStudents = async (req, res) => {
  try {
    const { page = 1, search = "", limit = 5 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // First, find users matching search criteria
    let userFilter = {};
    if (search && search.trim()) {
      userFilter = {
        $or: [
          { name: { $regex: search, $options: "i" } }
        ]
      };
    }

    // Find matching users
    const matchingUsers = await User.find(userFilter).select("_id");
    const userIds = matchingUsers.map(u => u._id);

    // If search didn't match any users, return empty
    if (search && userIds.length === 0) {
      return res.json({
        students: [],
        pagination: {
          currentPage: pageNum,
          totalPages: 0,
          totalStudents: 0,
          studentsPerPage: limitNum
        }
      });
    }

    // Build student filter
    let studentFilter = {};
    if (search && userIds.length > 0) {
      studentFilter = { user: { $in: userIds } };
    }

    // Get total count for filtered results
    const totalFilteredStudents = await Student.countDocuments(studentFilter);

    // Get students with pagination
    const students = await Student.find(studentFilter)
      .populate({
        path: "user",
        select: "name email profileImage"
      })
      .populate("teacher", "name email")
      .limit(limitNum)
      .skip(skip)
      .sort({ createdAt: -1 });

    res.json({
      students: students,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalFilteredStudents / limitNum),
        totalStudents: totalFilteredStudents,
        studentsPerPage: limitNum
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search students
export const searchStudents = async (req, res) => {
  try {
    const { query, page = 1, limit = 5 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    if (!query || query.trim() === "") {
      return res.status(400).json({ message: "Search query required" });
    }

    const students = await Student.find()
      .populate({
        path: "user",
        select: "name email profileImage",
        match: {
          $or: [
            { name: { $regex: query, $options: "i" } },
            { email: { $regex: query, $options: "i" } }
          ]
        }
      })
      .populate("teacher", "name email")
      .limit(limitNum)
      .skip(skip);

    const filteredStudents = students.filter(s => s.user !== null);

    const totalCount = await Student.countDocuments();

    res.json({
      students: filteredStudents,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(filteredStudents.length / limitNum),
        totalStudents: filteredStudents.length,
        studentsPerPage: limitNum
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get total students count
export const getStudentCount = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.find().populate("user").then(
      docs => docs.filter(d => d.user !== null).length
    );

    res.json({
      totalStudents,
      activeStudents
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Schedule deletion for single or multiple students
export const scheduleStudentDeletion = async (req, res) => {
  try {
    const { studentIds, timerDuration = 10, reason = "Admin deletion" } = req.body;
    const adminId = req.user.id;

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ message: "Student IDs are required" });
    }

    // Validate all students exist
    const students = await Student.find({ _id: { $in: studentIds } }).select("user");
    if (students.length !== studentIds.length) {
      return res.status(400).json({ message: "One or more students not found" });
    }

    const userIds = students.map(s => s.user);

    // Create scheduled deletion
    const scheduledTime = new Date(Date.now() + timerDuration * 1000);

    const scheduledDeletion = await ScheduledDeletion.create({
      studentIds,
      userIds,
      scheduledFor: scheduledTime,
      timerDuration,
      createdBy: adminId,
      reason,
      status: "pending"
    });

    res.status(201).json({
      message: `Deletion scheduled for ${timerDuration} seconds`,
      data: {
        deletionId: scheduledDeletion._id,
        studentCount: studentIds.length,
        timerDuration,
        scheduledFor: scheduledTime,
        remainingTime: timerDuration
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all scheduled deletions
export const getScheduledDeletions = async (req, res) => {
  try {
    const scheduledDeletions = await ScheduledDeletion.find({
      status: "pending"
    })
      .populate("studentIds", "rollNo")
      .populate("userIds", "name email")
      .populate("createdBy", "name email")
      .sort({ scheduledFor: 1 });

    // Add remaining time for each deletion
    const deletionsWithTime = scheduledDeletions.map(deletion => ({
      ...deletion.toObject(),
      remainingTime: getRemainingTime(deletion.scheduledFor)
    }));

    res.json({
      message: "Scheduled deletions retrieved",
      data: deletionsWithTime
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel scheduled deletion
export const cancelScheduledDeletion = async (req, res) => {
  try {
    const { deletionId } = req.params;

    const scheduledDeletion = await ScheduledDeletion.findById(deletionId);
    if (!scheduledDeletion) {
      return res.status(404).json({ message: "Scheduled deletion not found" });
    }

    if (scheduledDeletion.status !== "pending") {
      return res.status(400).json({
        message: `Cannot cancel a ${scheduledDeletion.status} deletion`
      });
    }

    scheduledDeletion.status = "cancelled";
    scheduledDeletion.cancelledAt = new Date();
    await scheduledDeletion.save();

    res.json({
      message: "Deletion cancelled successfully",
      data: scheduledDeletion
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get deletion status for real-time updates
export const getDeletionStatus = async (req, res) => {
  try {
    const { deletionId } = req.params;

    const scheduledDeletion = await ScheduledDeletion.findById(deletionId)
      .populate("studentIds", "rollNo")
      .populate("userIds", "name email");

    if (!scheduledDeletion) {
      return res.status(404).json({ message: "Scheduled deletion not found" });
    }

    const remainingTime = getRemainingTime(scheduledDeletion.scheduledFor);

    res.json({
      message: "Deletion status retrieved",
      data: {
        ...scheduledDeletion.toObject(),
        remainingTime: remainingTime > 0 ? remainingTime : 0,
        isCompleted: scheduledDeletion.status === "completed" || remainingTime <= 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Get all pending teachers
export const getPendingTeachers = async (req, res) => {
  try {
    const pendingTeachers = await User.find({ role: "teacher", status: "pending" }).select("-password");
    res.json(pendingTeachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all approved teachers
export const getApprovedTeachers = async (req, res) => {
  try {
    const approvedTeachers = await User.find({ role: "teacher", status: "accepted" }).select("-password");
    res.json(approvedTeachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Approve teacher
export const approveTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;

    const teacher = await User.findByIdAndUpdate(
      teacherId,
      { status: "accepted" },
      { new: true }
    ).select("-password");

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    // Send approval email
    try {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h1 style="color: #333; margin-top: 0;">🎉 Welcome to LMS System!</h1>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Hello <strong>${teacher.name}</strong>,
            </p>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Great news! Your teacher account has been <strong style="color: #28a745;">approved by the admin</strong> and is now active.
            </p>
            
            <div style="background-color: #e8f5e9; padding: 15px; border-left: 4px solid #28a745; margin: 20px 0; border-radius: 4px;">
              <p style="color: #27ae60; margin: 0; font-weight: bold;">✓ You can now login to the system</p>
            </div>
            
            <h3 style="color: #333; margin-top: 25px;">Next Steps:</h3>
            <ol style="color: #666; font-size: 15px; line-height: 1.8;">
              <li>Visit the LMS portal</li>
              <li>Login with your credentials</li>
              <li>Complete your profile setup (if needed)</li>
              <li>Start managing your courses</li>
            </ol>
            
            <p style="color: #666; font-size: 15px; line-height: 1.6;">
              <strong>Login Details:</strong><br/>
              Email: ${teacher.email}<br/>
              Password: Use the password you created during signup
            </p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 12px;">
                If you have any questions or need assistance, please contact the admin.<br/>
                <strong>Thank you for being part of our LMS System!</strong>
              </p>
            </div>
          </div>
        </div>
      `;

      await sendEmail({
        to: teacher.email,
        subject: "🎉 Your Teacher Account Has Been Approved!",
        html: emailHtml
      });
    } catch (emailError) {
      console.error("Error sending approval email:", emailError);
      // Continue even if email fails, the approval is still valid
    }

    res.json({
      message: "Teacher approved successfully and email sent",
      teacher
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reject teacher
export const rejectTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;

    const teacher = await User.findByIdAndUpdate(
      teacherId,
      { status: "rejected" },
      { new: true }
    ).select("-password");

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    // Send rejection email
    try {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h1 style="color: #333; margin-top: 0;">LMS System - Application Status</h1>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Hello <strong>${teacher.name}</strong>,
            </p>
            
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Thank you for applying to become a teacher in our LMS system. We regret to inform you that your application has been <strong style="color: #dc3545;">rejected</strong> by the admin at this time.
            </p>
            
            <div style="background-color: #f8d7da; padding: 15px; border-left: 4px solid #dc3545; margin: 20px 0; border-radius: 4px;">
              <p style="color: #721c24; margin: 0; font-weight: bold;">Your application status: Rejected</p>
            </div>
            
            <h3 style="color: #333; margin-top: 25px;">What's Next?</h3>
            <p style="color: #666; font-size: 15px; line-height: 1.6;">
              If you believe this decision is in error or would like to discuss this further, please contact the admin at your earliest convenience.
            </p>
            
            <p style="color: #666; font-size: 15px; line-height: 1.6;">
              We appreciate your interest in our LMS system and wish you the best in your endeavors.
            </p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 12px;">
                If you have questions, please don't hesitate to reach out to the admin.<br/>
                <strong>Best regards, LMS System Team</strong>
              </p>
            </div>
          </div>
        </div>
      `;

      await sendEmail({
        to: teacher.email,
        subject: "LMS System - Your Application Status",
        html: emailHtml
      });
    } catch (emailError) {
      console.error("Error sending rejection email:", emailError);
      // Continue even if email fails, the rejection is still valid
    }

    res.json({
      message: "Teacher rejected successfully and email sent",
      teacher
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete single student immediately
export const deleteStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required" });
    }

    // Validate student exists
    const student = await Student.findById(studentId).select("user");
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const userId = student.user;

    // 🔥 EMIT NOTIFICATION TO STUDENT BEFORE DELETION
    console.log(`\n📤 Emitting studentRemoved event to user: ${userId}`);
    const emitted = emitToUser(userId, "studentRemoved", {
      message: "Your account has been removed by the admin",
      reason: "Admin deletion",
      timestamp: new Date()
    });
    
    console.log(`   Emit result: ${emitted ? "✅ SUCCESS" : "❌ FAILED"}`);

    // Wait for event to be processed
    await new Promise(resolve => setTimeout(resolve, 500));

    // Delete student
    await Student.deleteOne({ _id: studentId });

    // Delete user
    await User.deleteOne({ _id: userId });

    // 📢 BROADCAST DELETION COMPLETED TO ALL ADMINS
    console.log(`📢 Broadcasting deletionCompleted event to all admins`);
    emitToAll("deletionCompleted", {
      message: "1 student has been deleted immediately",
      studentCount: 1,
      timestamp: new Date(),
      deletedStudentIds: [studentId],
      deletedUserIds: [userId]
    });

    res.json({
      message: "Student deleted successfully",
      deletedCount: 1
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete multiple students immediately
export const deleteMultipleStudents = async (req, res) => {
  try {
    const { studentIds } = req.body;

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ message: "Student IDs are required" });
    }

    // Validate all students exist
    const students = await Student.find({ _id: { $in: studentIds } }).select("user");
    if (students.length !== studentIds.length) {
      return res.status(400).json({ message: "One or more students not found" });
    }

    const userIds = students.map(s => s.user);

    // 🔥 EMIT NOTIFICATION TO EACH STUDENT BEFORE DELETION
    console.log(`\n📤 Emitting studentRemoved events to ${userIds.length} students`);
    const notificationPromises = userIds.map((userId) => {
      return new Promise((resolve) => {
        console.log(`   Notifying user: ${userId}`);
        const emitted = emitToUser(userId, "studentRemoved", {
          message: "Your account has been removed by the admin",
          reason: "Admin deletion",
          timestamp: new Date()
        });
        
        console.log(`   Emit result: ${emitted ? "✅ SUCCESS" : "❌ FAILED"}`);
        
        // Wait a bit for the event to be processed
        setTimeout(() => {
          resolve();
        }, 500);
      });
    });

    // Wait for all notifications to be sent
    await Promise.all(notificationPromises);

    // Delete students
    await Student.deleteMany({ _id: { $in: studentIds } });

    // Delete users
    await User.deleteMany({ _id: { $in: userIds } });

    // 📢 BROADCAST DELETION COMPLETED TO ALL ADMINS
    console.log(`📢 Broadcasting deletionCompleted event to all admins`);
    emitToAll("deletionCompleted", {
      message: `${studentIds.length} student(s) have been deleted immediately`,
      studentCount: studentIds.length,
      timestamp: new Date(),
      deletedStudentIds: studentIds,
      deletedUserIds: userIds
    });

    res.json({
      message: `${studentIds.length} student(s) deleted successfully`,
      deletedCount: studentIds.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};