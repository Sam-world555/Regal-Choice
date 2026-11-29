// FILE: ecommerce-backend/middleware/validate.js
// Wraps express-validator rules so the route file stays clean.
// Usage in a route: router.post("/register", validate.register, registerUser);

const { body, validationResult } = require("express-validator");

// Run the collected rules and, if anything failed, return 400 with field details.
const runValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  return res.status(400).json({
    message: "Validation failed",
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

// ---------- AUTH ----------
const register = [
  body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name must be 2–60 characters"),
  body("email").trim().isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password")
    .isLength({ min: 6, max: 100 })
    .withMessage("Password must be 6+ characters"),
  runValidation,
];

const login = [
  body("email").trim().isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").isString().notEmpty().withMessage("Password required"),
  runValidation,
];

const forgotPassword = [
  body("email").trim().isEmail().withMessage("Valid email required").normalizeEmail(),
  runValidation,
];

const resetPassword = [
  body("email").trim().isEmail().normalizeEmail(),
  body("otp").isString().isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits"),
  body("newPassword").isLength({ min: 6, max: 100 }).withMessage("Password must be 6+ characters"),
  runValidation,
];

const loginOtp = [
  body("email").trim().isEmail().normalizeEmail(),
  body("otp").isString().isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits"),
  runValidation,
];

// ---------- CART ----------
const addToCart = [
  body("product").isMongoId().withMessage("Invalid product id"),
  body("quantity").isInt({ min: 1, max: 10 }).withMessage("Quantity must be 1–10"),
  runValidation,
];

const updateCart = [
  body("quantity").isInt({ min: 0, max: 10 }).withMessage("Quantity must be 0–10"),
  runValidation,
];

// ---------- COUPON ----------
const createCoupon = [
  body("code").trim().isLength({ min: 3, max: 32 }).matches(/^[A-Z0-9_-]+$/i).withMessage("Code must be 3–32 chars, A-Z 0-9 _ -"),
  body("discountPercent").isInt({ min: 1, max: 100 }).withMessage("Discount must be 1–100"),
  body("expiryDate").isISO8601().withMessage("Valid ISO date required"),
  body("usageLimit").optional({ nullable: true }).isInt({ min: 1 }),
  runValidation,
];

const validateCoupon = [
  body("code").trim().isLength({ min: 1, max: 32 }),
  runValidation,
];

// ---------- ORDER ----------
const createOrder = [
  body("shippingAddress.fullName").trim().isLength({ min: 2, max: 60 }),
  body("shippingAddress.mobile").matches(/^[6-9]\d{9}$/).withMessage("Indian mobile required (10 digits starting 6–9)"),
  body("shippingAddress.address").trim().isLength({ min: 5, max: 200 }),
  body("shippingAddress.city").trim().isLength({ min: 2, max: 60 }),
  body("shippingAddress.state").trim().isLength({ min: 2, max: 60 }),
  body("shippingAddress.pincode").matches(/^\d{6}$/).withMessage("Pincode must be 6 digits"),
  body("couponCode").optional({ nullable: true, checkFalsy: true }).isLength({ max: 32 }),
  runValidation,
];

// ---------- REVIEW ----------
const addReview = [
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1–5"),
  body("comment").optional({ checkFalsy: true }).isLength({ max: 1000 }).withMessage("Comment max 1000 chars"),
  runValidation,
];

// ---------- PROFILE ----------
const updateProfile = [
  body("name").optional().trim().isLength({ min: 2, max: 60 }),
  body("email").optional().trim().isEmail().normalizeEmail(),
  runValidation,
];

const changePassword = [
  body("currentPassword").isString().notEmpty(),
  body("newPassword").isLength({ min: 6, max: 100 }),
  runValidation,
];

const addAddress = [
  body("fullName").trim().isLength({ min: 2, max: 60 }),
  body("mobile").matches(/^[6-9]\d{9}$/).withMessage("Indian mobile required"),
  body("address").trim().isLength({ min: 5, max: 200 }),
  body("city").trim().isLength({ min: 2, max: 60 }),
  body("state").trim().isLength({ min: 2, max: 60 }),
  body("pincode").matches(/^\d{6}$/).withMessage("Pincode must be 6 digits"),
  body("label").optional().trim().isLength({ max: 20 }),
  body("isDefault").optional().isBoolean(),
  runValidation,
];

// ---------- PRODUCT ----------
const addProduct = [
  body("name").trim().isLength({ min: 2, max: 120 }),
  body("price").isFloat({ min: 0.01, max: 1000000 }),
  body("stock").optional().isInt({ min: 0, max: 100000 }),
  body("category").trim().isLength({ min: 2, max: 60 }),
  body("description").optional().isLength({ max: 5000 }),
  body("sku").optional().trim().isLength({ max: 60 }),
  body("sizes").optional(),
  body("colors").optional(),
  runValidation,
];

module.exports = {
  register, login, forgotPassword, resetPassword, loginOtp,
  addToCart, updateCart,
  createCoupon, validateCoupon,
  createOrder,
  addReview,
  updateProfile, changePassword, addAddress,
  addProduct,
};