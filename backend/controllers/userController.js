
const User = require("../models/User");

const getRiders = async (req, res) => {
  try {
    const riders = await User.find(
      { role: "delivery" },
      "name email"
    ).sort({ name: 1 });

    res.status(200).json({
      riders,
    });
  } catch (error) {
    console.error("Get riders error:", error);

    res.status(500).json({
      message: "Failed to fetch riders.",
    });
  }
};

module.exports = {
  getRiders,
};
