const multer = require("multer");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// The browser-supplied mimetype can lie, so check the first bytes too.
const looksLikeImage = (buffer) => {
  const hex = buffer.subarray(0, 12).toString("hex");
  return (
    hex.startsWith("ffd8ff") ||
    hex.startsWith("89504e470d0a1a0a") ||
    (hex.startsWith("52494646") && hex.slice(16, 24) === "57454250")
  );
};

const rejectFakeImages = (req, res, next) => {
  const files = req.file ? [req.file] : req.files || [];
  if (files.every((file) => looksLikeImage(file.buffer))) return next();
  res.status(400).json({ message: "Only JPG, PNG or WebP images are allowed." });
};

const createImageUpload = (maxSizeMb) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeMb * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
      const error = new Error("Only JPG, PNG or WebP images are allowed.");
      error.status = 400;
      cb(error);
    },
  });

  return {
    single: (field) => [upload.single(field), rejectFakeImages],
    array: (field, max) => [upload.array(field, max), rejectFakeImages],
  };
};

module.exports = createImageUpload;
