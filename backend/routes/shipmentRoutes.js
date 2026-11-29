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

// ========================================
// Delivery Rider: My Shipments
// ========================================
router.get(
  "/my-shipments",
  protect,
  authorizeRoles("delivery"),
  getMyShipments
);

// ========================================
// Admin: COD Summary
// Must be before /:awbNumber
// ========================================
router.get(
  "/cod-summary",
  protect,
  authorizeRoles("admin"),
  getCODSummary
);

// ========================================
// Delivery Rider: Update Status
// ========================================
router.patch(
  "/:awbNumber/delivery-status",
  protect,
  authorizeRoles("delivery"),
  updateDeliveryStatus
);

// ========================================
// Delivery Rider: Upload POD
// ========================================
router.patch(
  "/:awbNumber/pod",
  protect,
  authorizeRoles("delivery"),
  upload.single("pod"),
  uploadPOD
);

// ========================================
// Delivery Rider: Collect COD
// ========================================
router.patch(
  "/:awbNumber/cod-collection",
  protect,
  authorizeRoles("delivery"),
  collectCOD
);

// ========================================
// Admin: Create Shipment
// ========================================
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createShipment
);

// ========================================
// Admin: Get All Shipments
// ========================================
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getShipments
);

// ========================================
// Admin: Update Shipment Status
// ========================================
router.patch(
  "/:awbNumber/status",
  protect,
  authorizeRoles("admin"),
  updateShipmentStatus
);

// ========================================
// Admin: Assign Rider
// ========================================
router.patch(
  "/:awbNumber/assign",
  protect,
  authorizeRoles("admin"),
  assignRider
);

// ========================================
// Delivery Rider: Get Assigned Shipment
// ========================================
router.get(
  "/:awbNumber/delivery-details",
  protect,
  authorizeRoles("delivery"),
  getShipmentByAwb
);

// ========================================
// Admin: Get Shipment By AWB
// Keep this after specific routes
// ========================================
router.get(
  "/:awbNumber",
  protect,
  authorizeRoles("admin"),
  getShipmentByAwb
);

// ========================================
// Admin: Edit Shipment
// ========================================
router.patch(
  "/:awbNumber",
  protect,
  authorizeRoles("admin"),
  updateShipment
);

module.exports = router;