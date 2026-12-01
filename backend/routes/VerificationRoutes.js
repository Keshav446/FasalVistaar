const express = require("express");
const router = express.Router();

const {
  manualVerification,
  verifyQRProduct,
} = require("../controller/Verificationcontroller");

const {
  extractProductText,
  verifyImageProduct,
  getProductAiInfo,
} = require("../controller/ImageVerificationController");

const { uploadProductImage } = require("../middleware/UploadMiddleware");

const { verifyOrigin } = require("../middleware/originMiddleware");

console.log("VerificationRoutes loaded successfully");

// Manual Product Verification API
router.post("/manual", verifyOrigin, manualVerification);

// QR Code Product Verification API
router.post("/qr", verifyOrigin, verifyQRProduct);

// Image OCR Extraction API
router.post(
  "/image",
  verifyOrigin,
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
router.post("/image/verify", verifyOrigin, verifyImageProduct);

// AI Product Information API (Groq)
router.post("/ai-info", verifyOrigin, getProductAiInfo);

module.exports = router;