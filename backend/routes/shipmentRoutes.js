
const express = require("express");

const {
  createShipment,
  getShipments,
  getShipmentByAwb,
  updateShipment,
  updateShipmentStatus,
  assignRider,
  getMyShipments,
  updateDeliveryStatus,
  uploadPOD,
  collectCOD,
  getCODSummary,
} = require("../controllers/shipmentController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const upload = require("../config/multer");

const router = express.Router();

// Delivery rider: My Shipments
router.get(
  "/my-shipments",
  protect,
  authorizeRoles("delivery"),
  getMyShipments
);

// Admin: COD Summary (must be before /:awbNumber)
router.get(
  "/cod-summary",
  protect,
  authorizeRoles("admin"),
  getCODSummary
);

// Delivery rider: Update status
router.patch(
  "/:awbNumber/delivery-status",
  protect,
  authorizeRoles("delivery"),
  updateDeliveryStatus
);

// Delivery rider: Upload POD
router.patch(
  "/:awbNumber/pod",
  protect,
  authorizeRoles("delivery"),
  upload.single("pod"),
  uploadPOD
);

// Delivery rider: Collect COD
router.patch(
  "/:awbNumber/cod-collection",
  protect,
  authorizeRoles("delivery"),
  collectCOD
);

// Admin: Create shipment
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createShipment
);

// Admin: Get all shipments
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getShipments
);

// Admin: Update shipment status
router.patch(
  "/:awbNumber/status",
  protect,
  authorizeRoles("admin"),
  updateShipmentStatus
);

// Admin: Assign rider
router.patch(
  "/:awbNumber/assign",
  protect,
  authorizeRoles("admin"),
  assignRider
);

// Admin: Get shipment by AWB (keep last)
router.get(
  "/:awbNumber",
  protect,
  authorizeRoles("admin"),
  getShipmentByAwb
);

// Admin: Edit shipment
router.patch(
  "/:awbNumber",
  protect,
  authorizeRoles("admin"),
  updateShipment
);

module.exports = router;
