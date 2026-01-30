import mongoose from "mongoose";

const scheduledDeletionSchema = new mongoose.Schema(
  {
    studentIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
      }
    ],
    userIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    scheduledFor: {
      type: Date,
      required: true
    },
    cancelledAt: {
      type: Date,
      default: null
    },
    deletedAt: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ["pending", "cancelled", "completed"],
      default: "pending"
    },
    timerDuration: {
      type: Number,
      default: 10, // seconds
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    reason: {
      type: String,
      default: "Admin deletion"
    }
  },
  { timestamps: true }
);

export default mongoose.model("ScheduledDeletion", scheduledDeletionSchema);
