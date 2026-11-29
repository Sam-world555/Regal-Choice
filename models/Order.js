// FILE: ecommerce-backend/models/Order.js
const mongoose = require("mongoose");
const { ORDER_STATUSES } = require("../constants");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1, max: 10 },
  }],
  totalPrice: { type: Number, required: true, min: 0 },
  couponCode: { type: String, default: null },
  shippingAddress: {
    fullName: { type: String, required: true },
    mobile: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },
  status: { 
    type: String, 
    enum: ORDER_STATUSES, 
    default: "Pending" 
  },
  paymentId: { type: String, default: null }, // Razorpay payment ID
  razorpayOrderId: { type: String, default: null },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);