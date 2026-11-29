const Shipment = require("../models/Shipment");
const ShipmentHistory = require("../models/ShipmentHistory");

const getAllShipmentHistory = async (req, res) => {
  try {
    let shipmentQuery = {};

    // Delivery rider can only see shipments assigned to them
    if (req.user.role === "delivery") {
      shipmentQuery.assignedRider = req.user.userId;
    }

    const shipments = await Shipment.find(shipmentQuery)
      .select("_id awbNumber")
      .lean();

    if (shipments.length === 0) {
      return res.status(200).json({
        message: "Shipment history fetched successfully",
        count: 0,
        history: [],
      });
    }

    const shipmentIds = shipments.map(
      (shipment) => shipment._id
    );

    const shipmentMap = new Map(
      shipments.map((shipment) => [
        shipment._id.toString(),
        shipment.awbNumber,
      ])
    );

    const history = await ShipmentHistory.find({
      shipment: { $in: shipmentIds },
    })
      .populate("changedBy", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const formattedHistory = history.map((item) => ({
      ...item,
      awbNumber:
        shipmentMap.get(item.shipment.toString()) || "-",
    }));

    res.status(200).json({
      message: "Shipment history fetched successfully",
      count: formattedHistory.length,
      history: formattedHistory,
    });
  } catch (error) {
    console.error(
      "Get all shipment history error:",
      error.message
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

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
          message:
            "You are not assigned to this shipment",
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
    console.error(
      "Get shipment history error:",
      error.message
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  getAllShipmentHistory,
  getShipmentHistory,
};