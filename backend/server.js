require("dotenv").config();
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const verificationRoutes = require("./routes/VerificationRoutes");
const supportRoutes = require("./routes/SupportRoutes");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const sellerRoutes = require("./routes/sellerRoutes");
const { apiLimiter } = require("./middleware/rateLimiter");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
const cropRoutes = require("./routes/cropRoutes");
const locationRoutes = require("./routes/locationRoutes");
const regionRoutes = require("./routes/regionRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Middlewares
app.use(helmet());
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  exposedHeaders: ["X-Cache"]   // lets the browser read the cache HIT/MISS header
}));

app.use(express.json());
app.use(cookieParser());
// Request Logger
app.use((req, res, next) => {
  console.log("Request received:", req.method, req.originalUrl);
  next();
});

app.use("/api/verification", verificationRoutes);

app.use("/api/support", supportRoutes);
app.use(express.json({ limit: "100kb" }));

// Rate limit every /api request (returns HTTP 429 when exceeded)
app.use("/api", apiLimiter);

app.use("/api/crops", cropRoutes);

app.use("/api/location", locationRoutes);

app.use("/api/chatbot", chatbotRoutes);

app.use("/api/regions", regionRoutes);

// Authentication Routes
app.use("/api/auth", authRoutes);

// Product + Seller Routes
app.use("/api/products", productRoutes);
app.use("/api/sellers", sellerRoutes);

// Admin dashboard (messages, shops, catalogue, accounts)
app.use("/api/admin", adminRoutes);

// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to FasalVistaar Backend!"
  });
});

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FasalVistaar API is running!",
    database: "Connected"
  });
});

// Must stay LAST: unknown routes and all errors
app.use(notFound);
app.use(errorHandler);

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
