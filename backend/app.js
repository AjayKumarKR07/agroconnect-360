/**
 * app.js — Express app factory (no server.listen call)
 * Used by both server.js (production) and tests (jest + supertest).
 * Separating app creation from server.listen allows supertest to bind its
 * own ephemeral port without port conflicts between tests.
 */

const express   = require("express");
const cors      = require("cors");
const mongoose  = require("mongoose");

const paymentRoutes      = require("./routes/paymentRoutes");
const authRoutes         = require("./routes/authRoutes");
const profileRoutes      = require("./routes/profileRoutes");
const cropRoutes         = require("./routes/cropRoutes");
const orderRoutes        = require("./routes/orderRoutes");
const weatherRoutes      = require("./routes/weatherRoutes");
const diagnosisRoutes    = require("./routes/diagnosisRoutes");
const priceRoutes        = require("./routes/priceRoutes");
const assistantRoutes    = require("./routes/assistantRoutes");
const inputRoutes        = require("./routes/inputRoutes");
const sellerRoutes       = require("./routes/sellerRoutes");
const exporterRoutes     = require("./routes/exporterRoutes");
const exportRoutes       = require("./routes/exportRoutes");
const adminRoutes        = require("./routes/adminRoutes");
const smartFarmRoutes    = require("./routes/smartFarmRoutes");
const farmerRoutes       = require("./routes/farmerRoutes");
const contractRoutes     = require("./routes/contractRoutes");
const complianceRoutes   = require("./routes/complianceRoutes");
const disputeRoutes      = require("./routes/disputeRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");

// In production only CORS_ORIGIN is allowed; in dev Vite ports are also permitted
const DEV_ORIGINS =
  process.env.NODE_ENV !== "production"
    ? [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://localhost:5177",
        "http://localhost:5178",
        "http://localhost:5179",
      ]
    : [];
const PROD_ORIGINS = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
  : [];
const ALLOWED_ORIGINS = [...DEV_ORIGINS, ...PROD_ORIGINS];

const app = express();

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

// Skip JSON parsing on Razorpay webhook endpoints so express.raw() receives
// the untouched raw Buffer needed for HMAC signature verification.
app.use((req, res, next) => {
  if (
    req.originalUrl === "/api/payment/webhook" ||
    req.originalUrl === "/api/inputs/payment/webhook"
  ) {
    return next();
  }
  return express.json()(req, res, next);
});

app.use("/api/payment", paymentRoutes);

app.use("/api/auth",          authRoutes);
app.use("/api/profile",       profileRoutes);
app.use("/api/crops",         cropRoutes);
app.use("/api/orders",        orderRoutes);
app.use("/api/weather",       weatherRoutes);
app.use("/api/diagnosis",     diagnosisRoutes);
app.use("/api/prices",        priceRoutes);
app.use("/api/assistant",     assistantRoutes);
app.use("/api/inputs",        inputRoutes);
app.use("/api/seller",        sellerRoutes);
app.use("/api/exporter",      exporterRoutes);
app.use("/api/export",        exportRoutes);
app.use("/api/admin",         adminRoutes);
app.use("/api/farmer",        smartFarmRoutes);
app.use("/api/farmer",        farmerRoutes);
app.use("/api/contracts",     contractRoutes);
app.use("/api/compliance",    complianceRoutes);
app.use("/api/disputes",      disputeRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

app.get("/", (_req, res) =>
  res.json({ success: true, message: "AgroConnect 360 API is running" })
);

// Liveness: always 200 if Node.js process is alive (ECS HEALTHCHECK)
app.get("/api/health", (_req, res) =>
  res.status(200).json({
    success:  true,
    status:   "alive",
    project:  "AgroConnect 360",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
);

// Readiness: 200 only when MongoDB connected, 503 otherwise (ALB target group check)
app.get("/api/ready", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  if (dbReady) {
    return res.status(200).json({ success: true,  status: "ready",     database: "connected" });
  }
  res.status(503).json({ success: false, status: "not_ready", database: "disconnected" });
});

// Global error handler — ensures Multer upload errors & CORS errors return JSON
app.use((err, _req, res, _next) => {
  if (!err) return res.status(500).json({ success: false, message: "Internal server error" });
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ success: false, message: "Image must be smaller than 5 MB" });
  }
  if (err.name === "MulterError" || (err.message && err.message.includes("images are allowed"))) {
    return res.status(400).json({ success: false, message: err.message || "Invalid file upload" });
  }
  if (err.message && err.message.startsWith("CORS:")) {
    return res.status(403).json({ success: false, message: err.message });
  }
  console.error("Unhandled Express error:", err);
  return res.status(err.status || 500).json({ success: false, message: err.message || "Internal server error" });
});

module.exports = app;
