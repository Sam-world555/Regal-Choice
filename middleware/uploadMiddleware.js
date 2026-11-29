// FILE: ecommerce-backend/middleware/uploadMiddleware.js
// Enforces: file size limit (5 MB), MIME type allowlist, max 5 files.
// Attacker cannot upload a 2 GB file or an .exe disguised as .jpg.

const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_FILES = 5;

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "regal-choice",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1600, crop: "limit", quality: "auto:good" }],
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, or WebP images are allowed"));
    }
    cb(null, true);
  },
});

module.exports = upload;