const express = require("express");

const {
  getAllShipmentHistory,
  getShipmentHistory,
} = require("../controllers/shipmentHistoryController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Admin and delivery rider: all accessible shipment history
router.get(
  "/",
  protect,
  authorizeRoles("admin", "delivery"),
  getAllShipmentHistory
);

// Admin and delivery rider: specific shipment history
router.get(
  "/:awbNumber",
  protect,
  authorizeRoles("admin", "delivery"),
  getShipmentHistory
);

module.exports = router;