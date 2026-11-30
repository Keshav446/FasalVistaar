const express = require("express");
const router = express.Router();

const { manualVerification } = require("../controller/Verificationcontroller");

const {
  uploadProductImage
} = require("../Middleware/UploadMiddleware");

// Manual verification API
router.post("/manual", manualVerification);

// Image upload API
router.post("/image", uploadProductImage, (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a product image.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Product image uploaded successfully.",
    image: {
      filename: req.file.filename,
      path: `/Uploads/${req.file.filename}`,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  });
});

module.exports = router;
