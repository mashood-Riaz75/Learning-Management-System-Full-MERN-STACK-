import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    rollNo: {
      type: String,
      required: true
    },
    gender: {
      type: String,
      enum: ["male", "female"],
      required: true
    },
    department: {
      type: String,
      required: true
    },
    courses: {
      type: [String], // ✅ Multi-select
      required: true
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

export default mongoose.model("Student", studentSchema);
