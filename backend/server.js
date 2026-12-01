import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import studentRoutes from "./routes/studentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import internRoutes from "./routes/internRoutes.js";
import internshipRoutes from "./routes/internshipRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import courseEnrollmentRoutes from "./routes/courseEnrollmentRoutes.js";
import jobsRoutes from "./routes/jobsRoutes.js";
import placedStudentRoutes from "./routes/placedStudentRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import backupRoutes from "./routes/backupRoutes.js";
import sequelize from "./config/db.js";
import { redis } from "./config/redis.js";

import "./models/studentsModel.js";
import "./models/adminModel.js";
import "./models/internModel.js";
import "./models/internshipModel.js";
import "./models/courseModel.js";
import "./models/courseEnrollmentModel.js";
import "./models/jobsModel.js";
import "./models/placedStudentModel.js";

const app = express();

app.use(cors());
app.use(cookieParser());
app.use(express.json());

import emailTemplateRoutes from "./email_service/email.routes.js";

app.use("/api/email-templates", emailTemplateRoutes);

// api routes
app.use("/api", authRoutes);
app.use("/api", studentRoutes);
app.use("/api", internRoutes);
app.use("/api", internshipRoutes);
app.use("/api", courseRoutes);
app.use("/api", courseEnrollmentRoutes);
app.use("/api", jobsRoutes);
app.use("/api", placedStudentRoutes);
app.use("/api", dashboardRoutes);
app.use("/api/backup", backupRoutes);

app.get("/api/health", async (req, res) => {
  const checkDependency = async (check) => {
    let timeout;

    try {
      await Promise.race([
        check(),
        new Promise((_, reject) => {
          timeout = setTimeout(
            () => reject(new Error("Health check timed out")),
            5000,
          );
        }),
      ]);
      return "healthy";
    } catch {
      return "unhealthy";
    } finally {
      clearTimeout(timeout);
    }
  };

  const [database, redisStatus] = await Promise.all([
    checkDependency(() => sequelize.authenticate()),
    checkDependency(() => redis.ping()),
  ]);
  const healthy = database === "healthy" && redisStatus === "healthy";

  res.status(healthy ? 200 : 503).json({
    status: healthy ? "healthy" : "unhealthy",
    timestamp: new Date(),
    environment: process.env.NODE_ENV,
    checks: {
      server: "healthy",
      database,
      redis: redisStatus,
    },
  });
});

app.get("/", (req, res) => {
  res.json({
    message: "NITS Dashboard Backend",
    version: "1.0.0",
    status: "running",
  });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});

export default app;
