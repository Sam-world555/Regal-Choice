// FILE: ecommerce-backend/models/Notification.js
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  type: { type: String, enum: ["new-order"], default: "new-order" },
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  message: { type: String, required: true, maxlength: 500 },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);