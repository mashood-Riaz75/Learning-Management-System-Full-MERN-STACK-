
import dotenv from "dotenv";
import http from "http";
import app from "./app.js";
import connectDB from "./config/db.js";
import { initializeCronJobs } from "./utils/cronJobs.js";
import { initializeSocket } from "./utils/socketHandler.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

// Create HTTP server for Socket.IO
const httpServer = http.createServer(app);

// Initialize Socket.IO
initializeSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});

connectDB().catch(err => {
  console.error("❌ Database connection failed:", err);
  process.exit(1);
});

// Initialize cron jobs for scheduled deletions
initializeCronJobs();
