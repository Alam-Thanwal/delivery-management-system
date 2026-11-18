const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const protect = require("./middleware/authMiddleware");
const authorizeRoles = require("./middleware/roleMiddleware");
const shipmentRoutes = require("./routes/shipmentRoutes");
const shipmentHistoryRoutes = require("./routes/shipmentHistoryRoutes");


const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/shipment-history", shipmentHistoryRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Delivery Management System API is running",
  });
});

app.get("/api/test-protected", protect, (req, res) => {
  res.json({
    message: "Protected route working",
    user: req.user,
  });
});

app.get(
  "/api/test-admin",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      message: "Admin route working",
      user: req.user,
    });
  }
);


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});