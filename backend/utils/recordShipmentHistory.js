
const ShipmentHistory = require("../models/ShipmentHistory");

const recordShipmentHistory = async (
  shipment,
  status,
  remarks = "",
  changedBy = null
) => {
  await ShipmentHistory.create({
    shipment: shipment._id,
    status,
    remarks,
    changedBy,
  });
};

module.exports = recordShipmentHistory;
