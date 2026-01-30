import cron from "node-cron";
import ScheduledDeletion from "../models/scheduledDeletionModel.js";
import Student from "../models/studentModel.js";
import User from "../models/userModel.js";
import { emitToUser, emitToAll } from "./socketHandler.js";

console.log("🕐 Cron jobs module loaded");

// Initialize cron job to check for scheduled deletions every second
export const initializeCronJobs = () => {
  console.log("✅ Scheduled deletion cron job initialized");

  // Check every second for pending deletions that need to be executed
  cron.schedule("* * * * * *", async () => {
    try {
      const now = new Date();

      // Find all pending deletions that have reached their scheduled time
      const pendingDeletions = await ScheduledDeletion.find({
        status: "pending",
        scheduledFor: { $lte: now }
      });

      for (const deletion of pendingDeletions) {
        try {
          console.log(`\n🗑️  Processing deletion for students: ${deletion.studentIds}`);
          console.log(`👥 Users to notify: ${deletion.userIds}`);

          // Emit removal notification to each deleted student BEFORE deletion
          const notificationPromises = deletion.userIds.map((userId) => {
            return new Promise((resolve) => {
              console.log(`\n📤 SENDING studentRemoved event to user: ${userId}`);
              console.log(`   User ID type: ${typeof userId}, value: ${userId}`);
              const emitted = emitToUser(userId, "studentRemoved", {
                message: "Your account has been removed by the admin",
                reason: deletion.reason || "Admin deletion",
                timestamp: new Date()
              });
              
              console.log(`   Emit result: ${emitted ? "✅ SUCCESS" : "❌ FAILED"}`);
              
              if (!emitted) {
                console.warn(`⚠️  Could not immediately notify user ${userId}`);
              }
              
              // Wait a bit for the event to be processed
              setTimeout(() => {
                resolve();
              }, 1000);
            });
          });

          // Wait for all notifications to be sent
          await Promise.all(notificationPromises);

          console.log(`⏳ Waiting 2 seconds before database deletion...`);
          // Give clients time to receive and process the event
          await new Promise(resolve => setTimeout(resolve, 2000));

          // Delete students
          await Student.deleteMany({
            _id: { $in: deletion.studentIds }
          });

          // Delete users
          await User.deleteMany({
            _id: { $in: deletion.userIds }
          });

          // Mark as completed
          deletion.status = "completed";
          deletion.deletedAt = new Date();
          await deletion.save();

          console.log(
            `✅ Successfully deleted ${deletion.studentIds.length} students`
          );

          // 🔥 NEW: Emit event to ALL admins that deletion is complete
          console.log(`📢 Broadcasting deletionCompleted event to all admins`);
          emitToAll("deletionCompleted", {
            message: `${deletion.studentIds.length} student(s) have been deleted`,
            deletionId: deletion._id,
            studentCount: deletion.studentIds.length,
            timestamp: new Date(),
            deletedStudentIds: deletion.studentIds,
            deletedUserIds: deletion.userIds
          });
        } catch (error) {
          console.error(
            "❌ Error deleting scheduled students:",
            error.message
          );
          // Mark as failed so we don't try again
          try {
            const failedDeletion = await ScheduledDeletion.findById(deletion._id);
            if (failedDeletion) {
              failedDeletion.status = "failed";
              failedDeletion.error = error.message;
              await failedDeletion.save();
            }
          } catch (saveError) {
            console.error("Error saving failed status:", saveError.message);
          }
        }
      }
    } catch (error) {
      console.error("❌ Cron job error:", error.message);
    }
  });
};

// Get remaining time for a scheduled deletion
export const getRemainingTime = (scheduledFor) => {
  const now = new Date();
  const remaining = Math.max(0, scheduledFor - now);
  return Math.ceil(remaining / 1000); // Convert to seconds
};
