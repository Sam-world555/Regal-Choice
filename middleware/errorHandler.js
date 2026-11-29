// FILE: ecommerce-backend/middleware/errorHandler.js
// Central error responses. Never leaks stack traces in production.

const notFound = (req, res) => {
  res.status(404).json({ message: "Route not found" });
};

const errorHandler = (err, req, res, next) => {
  console.error("UNHANDLED:", err.message);
  if (res.headersSent) return next(err);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: "Validation failed", fields: Object.keys(err.errors || {}) });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource id" });
  }
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    message: process.env.NODE_ENV === "production" ? "Something went wrong" : err.message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };