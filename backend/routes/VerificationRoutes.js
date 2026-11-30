
const express = require("express");
const router = express.Router();

const {
  manualVerification,
  verifyQRProduct
} = require("../controller/Verificationcontroller");

const {
  extractProductText,
  verifyImageProduct
} = require("../controller/ImageVerificationController");

const {
  uploadProductImage
} = require("../Middleware/UploadMiddleware");

console.log("VerificationRoutes loaded successfully");

// Manual Product Verification API
router.post("/manual", manualVerification);

// QR Code Product Verification API
router.post("/qr", verifyQRProduct);

// Image OCR Extraction API
router.post(
  "/image",
  (req, res, next) => {
    console.log("Image upload request received");
    next();
  },
  uploadProductImage,
  (req, res, next) => {
    console.log("Image upload middleware completed");
    next();
  },
  extractProductText
);

// Confirmed Image Product Verification API
router.post("/image/verify", verifyImageProduct);

module.exports = router;
