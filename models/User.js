// FILE: ecommerce-backend/models/User.js
const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  label: { type: String, default: "Home", trim: true, maxlength: 20 },
  fullName: { type: String, required: true, trim: true, maxlength: 60 },
  mobile: { type: String, required: true, match: [/^[6-9]\d{9}$/, "Invalid Indian mobile number"] },
  address: { type: String, required: true, trim: true, maxlength: 200 },
  city: { type: String, required: true, trim: true, maxlength: 60 },
  state: { type: String, required: true, trim: true, maxlength: 60 },
  pincode: { type: String, required: true, match: [/^\d{6}$/, "Invalid pincode"] },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, "Invalid email format"]
  },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ["user", "admin"], 
    default: "user" 
  },
  addresses: [addressSchema],
  otp: { type: String, default: null },
  otpExpiry: { type: Date, default: null },
  otpAttempts: { type: Number, default: 0 }, // Brute-force protection
  emailNotifications: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);