const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
require("./listeners/post.listeners");
require("./listeners/user.listeners");
require("./listeners/feedback.listeners");

// Load environment variables
dotenv.config();

// Connect to the database
connectDB()

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
try {
  app.use("/api/auth", require("./routes/authRoutes"));
  app.use("/api/feedback", require("./routes/feedbackRoutes"));
  app.use("/api/superadmin", require("./routes/superAdminRoutes"));
} catch (error) {
  console.error("Error loading routes:", error.message);
  process.exit(1);
}

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));