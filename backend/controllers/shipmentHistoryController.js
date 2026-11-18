
const Shipment = require("../models/Shipment");
const ShipmentHistory = require("../models/ShipmentHistory");

const getShipmentHistory = async (req, res) => {
  try {
    const { awbNumber } = req.params;

    const shipment = await Shipment.findOne({ awbNumber });

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    // Delivery user can only view assigned shipment history
    if (req.user.role === "delivery") {
      if (
        !shipment.assignedRider ||
        shipment.assignedRider.toString() !== req.user.userId
      ) {
        return res.status(403).json({
          message: "You are not assigned to this shipment",
        });
      }
    }

    const history = await ShipmentHistory.find({
      shipment: shipment._id,
    })
      .populate("changedBy", "name email")
      .sort({ createdAt: 1 });

    res.status(200).json({
      message: "Shipment history fetched successfully",
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get shipment history error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = { getShipmentHistory };
