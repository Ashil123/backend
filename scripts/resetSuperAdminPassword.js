const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
require("dotenv").config();

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const hashedPassword = await bcrypt.hash("SuperAdmin123!", 10);
    const result = await User.updateOne(
      { role: "superadmin" },
      { $set: { password: hashedPassword } }
    );
    console.log("Superadmin password reset result:", result);
  } catch (error) {
    console.error("Error resetting superadmin password:", error);
    process.exit(1);
  } finally {
    mongoose.connection.close();
  }
};

resetPassword();
