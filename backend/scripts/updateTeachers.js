import mongoose from "mongoose";
import User from "../models/userModel.js";
import dotenv from "dotenv";

dotenv.config();

const updateTeachers = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Find all teachers without status field or with undefined status
    const result = await User.updateMany(
      { role: "teacher", $or: [{ status: undefined }, { status: null }] },
      { $set: { status: "accepted" } }
    );

    console.log(`Updated ${result.modifiedCount} teachers with status: accepted`);
    console.log("Migration completed successfully!");

    // Display all teachers
    const allTeachers = await User.find({ role: "teacher" }).select("-password");
    console.log("\nAll teachers after migration:");
    console.table(allTeachers);

    process.exit(0);
  } catch (error) {
    console.error("Error during migration:", error);
    process.exit(1);
  }
};

updateTeachers();
