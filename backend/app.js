import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoute.js";
import teacherRoutes from "./routes/teacherRoute.js";
import studentRoutes from "./routes/studentRoute.js";
import adminRoutes from "./routes/adminRoute.js";
import errorMiddleware from "./middlewares/errorMiddleware.js";

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/uploads", express.static("uploads"));

// Error handling middleware
app.use(errorMiddleware);

export default app;
