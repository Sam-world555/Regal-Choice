// FILE: ecommerce-backend/config/cloudinary.js
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// ⚠️ NEVER console.log(cloudinary.config()) — it prints api_secret to logs.

module.exports = cloudinary;