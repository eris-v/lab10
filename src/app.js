const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
const courseRoutes = require("./routes/courseRoutes");
const { requestLogger, notFoundHandler } = require("./middleware/requestLogger");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Serve static dashboard frontend
app.use(express.static(path.join(__dirname, "..", "client")));

// Health endpoint for Railway & CI checks
app.get("/api/health", (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.status(200).json({
    status: "ok",
    service: "course-hub",
    database: states[mongoose.connection.readyState] || "unknown",
  });
});

// Mount REST API routes
app.use("/api/courses", courseRoutes);

// 404 fallback
app.use(notFoundHandler);

module.exports = app;
