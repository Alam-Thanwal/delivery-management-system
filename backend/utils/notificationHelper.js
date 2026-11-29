const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  recipientRole,
  title,
  message,
  type = "shipment_update",
  shipment = null,
}) => {
  try {
    const notification = await Notification.create({
      recipient,
      recipientRole,
      title,
      message,
      type,
      shipment,
    });

    return notification;
  } catch (error) {
    console.error(
      "Create notification error:",
      error.message
    );

    return null;
  }
};

module.exports = createNotification;