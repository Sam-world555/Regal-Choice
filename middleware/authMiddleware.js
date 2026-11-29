// FILE: ecommerce-backend/middleware/authMiddleware.js
// Fixes:
//   - Bearer token case-insensitive
//   - admin() fails CLOSED (no silent pass if req.user is missing)
//   - No user.password ever leaks into req.user
//   - JWT error swallowed and returned as clean 401

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    let token;
    const header = req.headers.authorization;

    if (header && /^Bearer\s+/i.test(header)) {
      token = header.split(" ")[1];
    }

    if (!token || token === "null" || token === "undefined") {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.warn("AUTH ERROR:", error.message);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

const admin = (req, res, next) => {
  // Fail CLOSED: if req.user is missing or role isn't exactly "admin", reject.
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};

module.exports = { protect, admin };