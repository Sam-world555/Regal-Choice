// FILE: ecommerce-backend/models/Coupon.js
const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema({
  code: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true, 
    trim: true,
    maxlength: 32,
    match: [/^[A-Z0-9_-]+$/, "Coupon code can only contain A-Z, 0-9, _ and -"]
  },
  discountPercent: { type: Number, required: true, min: 1, max: 100 },
  expiryDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  usageLimit: { type: Number, default: null, min: 1 },
  usedCount: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model("Coupon", couponSchema);