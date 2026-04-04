const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  type: String,
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

module.exports = mongoose.model("Activity", activitySchema);