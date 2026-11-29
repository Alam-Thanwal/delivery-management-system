const Shipment = require("../models/Shipment");
const User = require("../models/User");
const recordShipmentHistory = require("../utils/recordShipmentHistory");
// const recordShipmentHistory = require("../utils/recordShipmentHistory");
const createNotification = require("../utils/notificationHelper");

const createShipment = async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      address,
      city,
      pincode,
      shipmentType,
      weight,
      codAmount,
      paymentType,
      remarks,
    } = req.body;

    if (
      !customerName ||
      !customerPhone ||
      !address ||
      !city ||
      !pincode ||
      !weight
    ) {
      return res.status(400).json({
        message: "Required shipment details are missing",
      });
    }

    if (paymentType === "COD" && (!codAmount || codAmount <= 0)) {
      return res.status(400).json({
        message: "COD amount is required for COD shipment",
      });
    }

    const today = new Date();

    const datePart =
      today.getFullYear().toString() +
      String(today.getMonth() + 1).padStart(2, "0") +
      String(today.getDate()).padStart(2, "0");

    const shipmentCount = await Shipment.countDocuments();

    const awbNumber = `DEL-${datePart}-${String(
      shipmentCount + 1
    ).padStart(4, "0")}`;

    const shipment = await Shipment.create({
      awbNumber,
      customerName,
      customerPhone,
      address,
      city,
      pincode,
      shipmentType: shipmentType || "FORWARD",
      weight,
      codAmount: paymentType === "COD" ? codAmount : 0,
      paymentType: paymentType || "PREPAID",
      remarks: remarks || "",
    });

    // Save initial shipment history
    await recordShipmentHistory(
      shipment,
      "CREATED",
      "Shipment created successfully",
      req.user.userId
    );
    res.status(201).json({
      message: "Shipment created successfully",
      shipment,
    });
  } catch (error) {
    console.error("Create shipment error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};


const getShipments = async (req, res) => {
  try {
    const {
      search,
      status,
      paymentType,
      page = 1,
      limit = 10,
    } = req.query;

    // Build filter object
    const filter = {};

    // Search by AWB number or customer name
    if (search) {
      filter.$or = [
        { awbNumber: { $regex: search, $options: "i" } },
        { customerName: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by shipment status
    if (status) {
      filter.status = status.toUpperCase();
    }

    // Filter by payment type
    if (paymentType) {
      filter.paymentType = paymentType.toUpperCase();
    }

    // Pagination validation
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const skip = (currentPage - 1) * pageLimit;

    // Get total matching shipments
    const totalShipments = await Shipment.countDocuments(filter);

    // Fetch paginated shipments
    const shipments = await Shipment.find(filter)
      .populate("assignedRider", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageLimit);

    res.status(200).json({
      message: "Shipments fetched successfully",
      count: shipments.length,
      totalShipments,
      currentPage,
      totalPages: Math.ceil(totalShipments / pageLimit),
      shipments,
    });
  } catch (error) {
    console.error("Get shipments error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};


const getShipmentByAwb = async (req, res) => {
  try {
    const { awbNumber } = req.params;

    const shipment = await Shipment.findOne({
      awbNumber,
    }).populate("assignedRider", "name email");

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    res.status(200).json({
      message: "Shipment fetched successfully",
      shipment,
    });
  } catch (error) {
    console.error("Get shipment error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};


const updateShipmentStatus = async (req, res) => {
  try {
    const { awbNumber } = req.params;
    const { status, remarks } = req.body;

    const allowedStatuses = [
      "CREATED",
      "ASSIGNED",
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "ATTEMPT_FAILED",
      "CANCELLED",
      "RETURNED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid shipment status",
      });
    }

    // Find shipment first
    const shipment = await Shipment.findOne({ awbNumber });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    // Allowed status transitions
    const statusFlow = {
      CREATED: ["ASSIGNED", "CANCELLED"],
      ASSIGNED: ["PICKED_UP", "CANCELLED"],
      PICKED_UP: ["OUT_FOR_DELIVERY", "CANCELLED"],
      OUT_FOR_DELIVERY: ["DELIVERED", "ATTEMPT_FAILED"],
      ATTEMPT_FAILED: ["OUT_FOR_DELIVERY", "RETURNED"],
      DELIVERED: [],
      CANCELLED: [],
      RETURNED: [],
    };

    // Validate transition
    if (!statusFlow[shipment.status].includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${shipment.status} to ${status}`,
      });
    }

    shipment.status = status;

    if (remarks !== undefined) {
      shipment.remarks = remarks;
    }

    if (status === "DELIVERED") {
      shipment.deliveryDate = new Date();
    }

    if (status === "PICKED_UP") {
      shipment.pickupDate = new Date();
    }

    if (status === "ATTEMPT_FAILED") {
      shipment.attemptCount += 1;
    }

    await shipment.save();
    await recordShipmentHistory(
      shipment,
      status,
      remarks || `Status changed to ${status}`,
      req.user.userId
    );
    // Notify assigned delivery rider
if (shipment.assignedRider) {
  await createNotification({
    recipient: shipment.assignedRider,
    recipientRole: "delivery",
    title: "Shipment Status Updated",
    message: `Shipment ${shipment.awbNumber} status changed to ${status}.`,
    type: status === "DELIVERED" ? "success" : "shipment_update",
    shipment: shipment._id,
  });
}

    res.status(200).json({
      message: "Shipment status updated successfully",
      shipment,
    });

  } catch (error) {
    console.error("Update shipment status error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const assignRider = async (req, res) => {
  try {
    const { awbNumber } = req.params;
    const { riderId } = req.body;

    const shipment = await Shipment.findOne({ awbNumber });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    if (shipment.status !== "CREATED") {
      return res.status(400).json({
        message: "Only CREATED shipments can be assigned",
      });
    }

    const rider = await User.findOne({
      _id: riderId,
      role: "delivery",
    });

    if (!rider) {
      return res.status(404).json({
        message: "Delivery rider not found",
      });
    }

    shipment.assignedRider = rider._id;
    shipment.status = "ASSIGNED";

    await shipment.save();

    await recordShipmentHistory(
      shipment,
      "ASSIGNED",
      "Rider assigned successfully",
      req.user.userId
    );

    // Notify delivery rider
    await createNotification({
      recipient: rider._id,
      recipientRole: "delivery",
      title: "New Shipment Assigned",
      message: `Shipment ${shipment.awbNumber} has been assigned to you.`,
      type: "assignment",
      shipment: shipment._id,
    });

    await shipment.populate("assignedRider", "name email");

    res.status(200).json({
      message: "Rider assigned successfully",
      shipment,
    });
  } catch (error) {
    console.error("Assign rider error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getMyShipments = async (req, res) => {
  try {
    const shipments = await Shipment.find({
      assignedRider: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .populate("assignedRider", "name email");

    res.status(200).json({
      message: "My shipments fetched successfully",
      count: shipments.length,
      shipments,
    });
  } catch (error) {
    console.error("Get my shipments error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const updateDeliveryStatus = async (req, res) => {
  try {
    const { awbNumber } = req.params;
    const { status, remarks } = req.body;

    const allowedStatuses = [
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "ATTEMPT_FAILED",
      "RETURNED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid delivery status",
      });
    }

    const shipment = await Shipment.findOne({ awbNumber });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    // Check that this shipment belongs to logged-in rider
    if (
      !shipment.assignedRider ||
      shipment.assignedRider.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        message: "You are not assigned to this shipment",
      });
    }

    const statusFlow = {
      ASSIGNED: ["PICKED_UP"],
      PICKED_UP: ["OUT_FOR_DELIVERY"],
      OUT_FOR_DELIVERY: ["DELIVERED", "ATTEMPT_FAILED"],
      ATTEMPT_FAILED: ["OUT_FOR_DELIVERY", "RETURNED"],
    };

    if (!statusFlow[shipment.status]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${shipment.status} to ${status}`,
      });
    }

    // Failure reason is required
    if (status === "ATTEMPT_FAILED" && !remarks?.trim()) {
      return res.status(400).json({
        message: "Failure reason is required",
      });
    }

    shipment.status = status;

    if (remarks !== undefined) {
      shipment.remarks = remarks;
    }

    if (status === "PICKED_UP") {
      shipment.pickupDate = new Date();
    }

    if (status === "DELIVERED") {
      shipment.deliveryDate = new Date();
    }

    if (status === "ATTEMPT_FAILED") {
      shipment.attemptCount += 1;
    }

    await shipment.save();
    await recordShipmentHistory(
      shipment,
      status,
      remarks || `Delivery status changed to ${status}`,
      req.user.userId
    );
    // Notify admin
    const admin = await User.findOne({
      role: "admin",
    });

    if (admin) {
      await createNotification({
        recipient: admin._id,
        recipientRole: "admin",
        title: "Shipment Status Updated",
        message: `Shipment ${shipment.awbNumber} status changed to ${status}.`,
        type: status === "DELIVERED" ? "success" : "delivery_update",
        shipment: shipment._id,
      });
    }

    res.status(200).json({
      message: "Delivery status updated successfully",
      shipment,
    });

  } catch (error) {
    console.error("Update delivery status error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const uploadPOD = async (req, res) => {
  try {
    const { awbNumber } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message: "POD image is required",
      });
    }

    const shipment = await Shipment.findOne({ awbNumber });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    // Only assigned rider can upload POD
    if (
      !shipment.assignedRider ||
      shipment.assignedRider.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        message: "You are not assigned to this shipment",
      });
    }

    // POD should only be uploaded after delivery
    if (shipment.status !== "DELIVERED") {
      return res.status(400).json({
        message: "POD can only be uploaded for delivered shipments",
      });
    }

    shipment.podImage = req.file.path;

    await shipment.save();
    // Notify admin
const admin = await User.findOne({
  role: "admin",
});

if (admin) {
  await createNotification({
    recipient: admin._id,
    recipientRole: "admin",
    title: "POD Uploaded",
    message: `POD has been uploaded for shipment ${shipment.awbNumber}.`,
    type: "pod",
    shipment: shipment._id,
  });
}

    res.status(200).json({
      message: "POD uploaded successfully",
      podImage: shipment.podImage,
      shipment,
    });
  } catch (error) {
    console.error("Upload POD error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const collectCOD = async (req, res) => {
  try {
    const { awbNumber } = req.params;
    const { collectedAmount } = req.body;

    const shipment = await Shipment.findOne({ awbNumber });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    // Only COD shipments
    if (shipment.paymentType !== "COD") {
      return res.status(400).json({
        message: "This shipment is not a COD shipment",
      });
    }

    // Only assigned rider can collect COD
    if (
      !shipment.assignedRider ||
      shipment.assignedRider.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        message: "You are not assigned to this shipment",
      });
    }

    // COD can be collected only after delivery
    if (shipment.status !== "DELIVERED") {
      return res.status(400).json({
        message: "COD can only be collected after delivery",
      });
    }

    // Prevent duplicate collection
    if (shipment.codCollected) {
      return res.status(400).json({
        message: "COD has already been collected",
      });
    }

    // Validate amount
    if (
      collectedAmount === undefined ||
      collectedAmount === null ||
      Number(collectedAmount) !== shipment.codAmount
    ) {
      return res.status(400).json({
        message: `Collected amount must be exactly ₹${shipment.codAmount}`,
      });
    }

    shipment.codCollected = true;
    shipment.codCollectedAmount = Number(collectedAmount);
    shipment.codCollectedAt = new Date();
    shipment.codCollectedBy = req.user.userId;

    await shipment.save();
    // Notify admin
const admin = await User.findOne({
  role: "admin",
});

if (admin) {
  await createNotification({
    recipient: admin._id,
    recipientRole: "admin",
    title: "COD Collected",
    message: `₹${shipment.codCollectedAmount} COD collected for shipment ${shipment.awbNumber}.`,
    type: "cod",
    shipment: shipment._id,
  });
}

    await shipment.populate("codCollectedBy", "name email");

    res.status(200).json({
      message: "COD collected successfully",
      shipment,
    });
  } catch (error) {
    console.error("Collect COD error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};


const getCODSummary = async (req, res) => {
  try {
    const summary = await Shipment.aggregate([
      {
        $match: {
          paymentType: "COD",
        },
      },
      {
        $group: {
          _id: null,

          totalCODShipments: { $sum: 1 },

          totalCODAmount: { $sum: "$codAmount" },

          collectedShipments: {
            $sum: {
              $cond: ["$codCollected", 1, 0],
            },
          },

          pendingShipments: {
            $sum: {
              $cond: ["$codCollected", 0, 1],
            },
          },

          totalCollectedAmount: {
            $sum: "$codCollectedAmount",
          },

          totalPendingAmount: {
            $sum: {
              $cond: [
                { $ne: ["$codCollected", true] },
                "$codAmount",
                0,
              ],
            },
          },
        },
      },
    ]);

    const result = summary[0] || {
      totalCODShipments: 0,
      totalCODAmount: 0,
      collectedShipments: 0,
      pendingShipments: 0,
      totalCollectedAmount: 0,
      totalPendingAmount: 0,
    };

    res.status(200).json({
      message: "COD summary fetched successfully",
      summary: result,
    });
  } catch (error) {
    console.error("Get COD summary error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};


const updateShipment = async (req, res) => {
  try {
    const { awbNumber } = req.params;

    const {
      customerName,
      customerPhone,
      address,
      city,
      pincode,
      shipmentType,
      weight,
      codAmount,
      paymentType,
      remarks,
    } = req.body;

    const shipment = await Shipment.findOne({ awbNumber });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    // Prevent editing completed or cancelled shipments
    if (
      ["DELIVERED", "CANCELLED", "RETURNED"].includes(shipment.status)
    ) {
      return res.status(400).json({
        message: `Cannot edit shipment with status ${shipment.status}`,
      });
    }

    // Validate payment type
    if (
      paymentType !== undefined &&
      !["COD", "PREPAID"].includes(paymentType)
    ) {
      return res.status(400).json({
        message: "Invalid payment type",
      });
    }

    // Prevent COD amount changes after collection
    if (
      shipment.codCollected &&
      (codAmount !== undefined || paymentType !== undefined)
    ) {
      return res.status(400).json({
        message: "Cannot change COD details after collection",
      });
    }

    const updates = {
      customerName,
      customerPhone,
      address,
      city,
      pincode,
      shipmentType,
      weight,
      codAmount,
      paymentType,
      remarks,
    };

    for (const key in updates) {
      if (updates[key] !== undefined) {
        shipment[key] = updates[key];
      }
    }

    await shipment.save();

    res.status(200).json({
      message: "Shipment updated successfully",
      shipment,
    });
  } catch (error) {
    console.error("Update shipment error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};


module.exports = {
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
};