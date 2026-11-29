require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/User");

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const newPassword = "Admin@12345";

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const user = await User.findOneAndUpdate(
      { email: "admin@delivery.com" },
      { password: hashedPassword },
      { new: true }
    );

    if (!user) {
      console.log("Admin user not found");
      process.exit(1);
    }

    console.log("Admin password reset successfully");
    console.log("Email: admin@delivery.com");
    console.log("Password: Admin@12345");

    process.exit(0);
  } catch (error) {
    console.error("Password reset error:", error.message);
    process.exit(1);
  }
};

resetPassword();