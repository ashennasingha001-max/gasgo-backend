const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// Route files
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/order.routes");

// App init
const app = express();

// ====================
// Middlewares
// ====================
app.use(cors());
app.use(express.json());

// ====================
// Test Routes
// ====================

// Base route
app.get("/", (req, res) => {
  res.send("🚀 GasGo API Running Successfully");
});

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "GasGo Backend Healthy ✅",
    timestamp: new Date()
  });
});

// ====================
// API Routes
// ====================
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// ====================
// 404 Handler
// ====================
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found ❌"
  });
});

// ====================
// Database + Server Start
// ====================
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
    process.exit(1);
  });
