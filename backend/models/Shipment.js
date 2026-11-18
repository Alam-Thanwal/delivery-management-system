const mongoose = require("mongoose");

const shipmentSchema = new mongoose.Schema(
  {
    awbNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    shipmentType: {
      type: String,
      enum: ["FORWARD", "RETURN"],
      default: "FORWARD",
    },

    weight: {
      type: Number,
      required: true,
      min: 0,
    },

    codAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    paymentType: {
      type: String,
      enum: ["PREPAID", "COD"],
      default: "PREPAID",
    },

    assignedRider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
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
      default: "CREATED",
    },

    pickupDate: {
      type: Date,
      default: null,
    },

    deliveryDate: {
      type: Date,
      default: null,
    },

    attemptCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
    },

    podImage: {
      type: String,
      default: null,
    },
    codCollected: {
  type: Boolean,
  default: false,
},

codCollectedAmount: {
  type: Number,
  default: 0,
  min: 0,
},

codCollectedAt: {
  type: Date,
  default: null,
},

codCollectedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Shipment", shipmentSchema);