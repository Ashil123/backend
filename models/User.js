const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  mobileNo: { type: String, unique: true },
  department: String,
  role: { type: String, enum: ['employee', 'superadmin'], default: 'employee' },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);