import Student from "../models/studentModel.js";


export const getMyProfile = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id })
    .populate("user", "name email")
    .populate("teacher", "name email");

  if (!student) {
    return res.status(404).json({
      message: "Student profile not found"
    });
  }

  res.status(200).json(student);
};

export const getStudentsByTeacher = async (req, res) => {
  try {
    const teacherId = req.user.id; // already coming from auth middleware

    // pagination
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    const totalStudents = await Student.countDocuments({ teacher: teacherId });

    const students = await Student.find({ teacher: teacherId })
     .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
     

    res.status(200).json({
      students,
      totalPages: Math.ceil(totalStudents / limit),
      currentPage: page,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    student.profileImage = `/uploads/${req.file.filename}`;
    await student.save();

    res.json({
      message: "Image uploaded",
      profileImage: student.profileImage,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload failed" });
  }
};

