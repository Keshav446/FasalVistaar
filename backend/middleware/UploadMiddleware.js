
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Upload folder path
const uploadDir = path.join(__dirname, "../Uploads");

// Create folder if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure image storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      `product-${Date.now()}-${Math.round(Math.random() * 1E9)}` +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  }
});

// Allow only JPG, JPEG and PNG images
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png"];
  const allowedExtensions = [".jpg", ".jpeg", ".png"];

  const extension = path.extname(file.originalname).toLowerCase();

  if (
    allowedTypes.includes(file.mimetype) &&
    allowedExtensions.includes(extension)
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, JPEG and PNG images are allowed!"), false);
  }
};

// Configure Multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1
  }
});

// Export middleware
const uploadProductImage = upload.single("productImage");

module.exports = { uploadProductImage };
