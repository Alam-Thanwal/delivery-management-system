
const express = require("express");

const {
  getShipmentHistory,
} = require("../controllers/shipmentHistoryController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Admin and delivery rider can view shipment history
router.get(
  "/:awbNumber",
  protect,
  authorizeRoles("admin", "delivery"),
  getShipmentHistory
);

module.exports = router;
