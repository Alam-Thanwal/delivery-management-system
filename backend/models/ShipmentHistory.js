
const mongoose = require("mongoose");

const shipmentHistorySchema = new mongoose.Schema(
  {
    shipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
    },

    status: {
      type: String,
      enum: [
        "CREATED",
        "ASSIGNED",
        "PICKED_UP",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "ATTEMPT_FAILED",
        "CANCELLED",
        "RETURNED",
      ],
      required: true,
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

shipmentHistorySchema.index({ shipment: 1, createdAt: -1 });

module.exports = mongoose.model(
  "ShipmentHistory",
  shipmentHistorySchema
);
