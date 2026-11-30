
const Product = require("../models/Product");
const Verification = require("../models/Verification");

// Helper: Normalize values for comparison
const normalize = (value) => {
  return String(value || "").trim().toLowerCase();
};

// Helper: Escape special characters for MongoDB regex
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// ==========================================
// 1. MANUAL PRODUCT VERIFICATION
// ==========================================

const manualVerification = async (req, res) => {
  try {
    const {
      productName,
      brand,
      batchNumber,
      category,
      registrationNumber
    } = req.body;

    if (
      !productName?.trim() ||
      !brand?.trim() ||
      !batchNumber?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required product details."
      });
    }

    const cleanDetails = {
      productName: productName.trim(),
      brand: brand.trim(),
      batchNumber: batchNumber.trim(),
      category: category.trim()
    };

    console.log("Manual Verification Started:", cleanDetails);

    // Find possible matching product records
    const searchConditions = Object.entries(cleanDetails).map(
      ([field, value]) => ({
        [field]: {
          $regex: `^${escapeRegex(value)}$`,
          $options: "i"
        }
      })
    );

    const candidates = await Product.find({
      $or: searchConditions
    });

    let bestProduct = null;
    let bestScore = 0;
    let matchedFields = [];
    let unmatchedFields = [];

    const fields = [
      "productName",
      "brand",
      "batchNumber",
      "category"
    ];

    // Compare submitted details with database records
    for (const candidate of candidates) {
      const currentMatched = [];
      const currentUnmatched = [];

      fields.forEach((field) => {
        if (
          normalize(cleanDetails[field]) ===
          normalize(candidate[field])
        ) {
          currentMatched.push(field);
        } else {
          currentUnmatched.push(field);
        }
      });

      if (currentMatched.length > bestScore) {
        bestScore = currentMatched.length;
        bestProduct = candidate;
        matchedFields = currentMatched;
        unmatchedFields = currentUnmatched;
      }
    }

    // Default result
    let status = "unverified";
    let resultMessage = "No matching product record was found.";

    if (bestProduct) {
      if (
        bestProduct.status === "recalled" ||
        bestProduct.status === "suspended"
      ) {
        status = "suspicious";
        resultMessage = "This product batch is recalled or suspended.";

      } else if (bestProduct.status !== "active") {
        status = "unverified";
        resultMessage = "Product record is not active.";

      } else if (bestScore >= 3) {
        status = "verified";
        resultMessage =
          "Product details matched an active database record.";

      } else {
        status = "unverified";
        resultMessage =
          "Product details do not sufficiently match the database record.";
      }

      // Optional registration number comparison
      if (
        registrationNumber?.trim() &&
        bestProduct.registrationNumber?.trim() &&
        normalize(registrationNumber) !==
        normalize(bestProduct.registrationNumber)
      ) {
        status = "unverified";
        resultMessage =
          "Registration number does not match the product record.";
      }
    }

    // Save verification history
    const verification = await Verification.create({
      product: bestProduct ? bestProduct._id : null,
      productName: cleanDetails.productName,
      brand: cleanDetails.brand,
      batchNumber: cleanDetails.batchNumber,
      category: cleanDetails.category,
      registrationNumber: registrationNumber?.trim() || "",
      method: "Manual Entry",
      status,
      resultMessage
    });

    console.log("Manual Verification Status:", status);

    return res.status(200).json({
      success: true,
      message: "Manual verification completed.",
      verification: {
        id: verification._id,
        productName: verification.productName,
        brand: verification.brand,
        batchNumber: verification.batchNumber,
        category: verification.category,
        registrationNumber: verification.registrationNumber,
        method: verification.method,
        status: verification.status,
        resultMessage: verification.resultMessage,
        matchedFields,
        unmatchedFields,
        totalFields: 4
      }
    });

  } catch (error) {
    console.error("Manual Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify product details."
    });
  }
};


// ==========================================
// 2. QR CODE PRODUCT VERIFICATION
// ==========================================


const verifyQRProduct = async (req, res) => {
  try {
    const { qrCodeId } = req.body;

    if (typeof qrCodeId !== "string" || !qrCodeId.trim()) {
      return res.status(400).json({
        success: false,
        message: "QR code ID is required."
      });
    }

    const cleanQRId = qrCodeId.trim();

    console.log("QR Verification Started:", cleanQRId);

    // Find product using QR Code ID
    const product = await Product.findOne({
      qrCodeId: cleanQRId
    });

    let status = "unverified";
    let resultMessage = "No matching product was found for this QR code.";

    let matchedFields = [];
    let unmatchedFields = [];

    if (product) {

      const fields = [
        "productName",
        "brand",
        "batchNumber",
        "category"
      ];

      // Compare product details with database record
      fields.forEach((field) => {
        if (
          String(product[field] || "").trim().toLowerCase() !== ""
        ) {
          matchedFields.push(field);
        } else {
          unmatchedFields.push(field);
        }
      });

      const totalMatched = matchedFields.length;

      console.log("QR MATCHED FIELDS:", matchedFields);
      console.log("QR UNMATCHED FIELDS:", unmatchedFields);
      console.log("TOTAL MATCHED:", totalMatched);

      if (
        product.status === "recalled" ||
        product.status === "suspended"
      ) {
        status = "suspicious";
        resultMessage = "This product batch is recalled or suspended.";

      } else if (product.status !== "active") {
        status = "unverified";
        resultMessage = "This product record is not active.";

      } else if (totalMatched >= 3) {
        status = "verified";
        resultMessage =
          "QR code matched an active product record. At least 3 out of 4 product fields matched.";

      } else {
        status = "unverified";
        resultMessage =
          "QR code matched a product record, but fewer than 3 product fields were available.";
      }
    }

    // Save verification history
    const verification = await Verification.create({
      product: product ? product._id : null,
      productName: product?.productName || "Unknown QR Product",
      brand: product?.brand || "",
      batchNumber: product?.batchNumber || "",
      category: product?.category || "",
      registrationNumber: product?.registrationNumber || "",
      method: "QR Scan",
      status,
      resultMessage
    });

    console.log("QR Verification Status:", status);

    return res.status(200).json({
      success: true,
      message: "QR verification completed.",
      verification: {
        id: verification._id,
        productName: verification.productName,
        brand: verification.brand,
        batchNumber: verification.batchNumber,
        category: verification.category,
        method: verification.method,
        status: verification.status,
        resultMessage: verification.resultMessage,
        matchedFields,
        unmatchedFields,
        totalFields: 4
      }
    });

  } catch (error) {
    console.error("QR Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify QR code."
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  manualVerification,
  verifyQRProduct
};
