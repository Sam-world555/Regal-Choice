// FILE: ecommerce-backend/models/Product.js
const mongoose = require("mongoose");
const { SIZES, COLORS, CATEGORIES } = require("../constants");

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: "", maxlength: 1000 },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  brand: { type: String, default: "Regal Choice" },
  description: { type: String, default: "", maxlength: 5000 },
  category: { 
    type: String, 
    required: true, 
    enum: CATEGORIES 
  },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 },
  stock: { type: Number, default: 0, min: 0 },
  image: { type: String, default: "" },
  images: [{ type: String }],
  sizes: [{ type: String, enum: SIZES }],
  colors: [{ type: String, enum: COLORS }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews: { type: Number, default: 0 },
  reviews: [reviewSchema],
  featured: { type: Boolean, default: false },
  bestseller: { type: Boolean, default: false },
  sku: { type: String, default: "", maxlength: 60 },
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);