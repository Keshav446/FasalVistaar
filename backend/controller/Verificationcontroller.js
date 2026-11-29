
const Product = require("../models/Product");
const Verification = require("../models/Verification");

// Escape special characters before using user input in regex
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Manual Product Verification
const manualVerification = async (req, res) => {
  try {
    const {
      productName,
      brand,
      batchNumber,
      category,
      registrationNumber
    } = req.body;

    // Validate required fields
    const requiredFields = {
      productName,
      brand,
      batchNumber,
      category
    };

    for (const [field, value] of Object.entries(requiredFields)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `Please provide a valid ${field}.`
        });
      }
    }

    // Validate optional registration number
    if (
      registrationNumber !== undefined &&
      typeof registrationNumber !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Registration number must be a string."
      });
    }

    // Normalize input
    const cleanProductName = productName.trim();
    const cleanBrand = brand.trim();
    const cleanBatchNumber = batchNumber.trim();
    const cleanCategory = category.trim();

    const cleanRegistrationNumber =
      registrationNumber?.trim() || "";

    // Search matching batch record
    const product = await Product.findOne({
      productName: {
        $regex: `^${escapeRegex(cleanProductName)}$`,
        $options: "i"
      },
      brand: {
        $regex: `^${escapeRegex(cleanBrand)}$`,
        $options: "i"
      },
      batchNumber: {
        $regex: `^${escapeRegex(cleanBatchNumber)}$`,
        $options: "i"
      },
      category: {
        $regex: `^${escapeRegex(cleanCategory)}$`,
        $options: "i"
      }
    });

    let status = "unverified";
    let resultMessage =
      "No matching authorized batch record was found.";

    if (product) {

      // Recalled or suspended batch
      if (
        product.status === "recalled" ||
        product.status === "suspended"
      ) {
        status = "suspicious";
        resultMessage =
          "This product batch is recalled or suspended.";
      }

      // Batch authorization is still pending
      else if (
        product.status !== "active"
      ) {
        status = "pending";
        resultMessage =
          "This product batch is awaiting authorization.";
      }

      // Fail-safe: check authorization evidence
      else if (
        !product.authorizationSource ||
        !product.authorizationReference ||
        !product.authorizedAt
      ) {
        status = "pending";
        resultMessage =
          "Authorization evidence is incomplete. Manual review is required.";
      }

      // Registration number validation
      else if (
        product.registrationNumber &&
        cleanRegistrationNumber !== product.registrationNumber.trim()
      ) {
        status = "suspicious";
        resultMessage =
          "Registration number is missing or does not match our records.";
      }

      // Authorized batch successfully matched
      else {
        status = "verified";
        resultMessage =
          "Product details match an authorized batch record.";
      }
    }

    // Save verification history
    const verification = await Verification.create({
      product: product ? product._id : null,
      productName: cleanProductName,
      brand: cleanBrand,
      batchNumber: cleanBatchNumber,
      category: cleanCategory,
      registrationNumber: cleanRegistrationNumber,
      method: "Manual Entry",
      status,
      resultMessage
    });

    return res.status(200).json({
      success: true,
      message: "Product verification completed.",
      result: {
        status,
        resultMessage
      },
      verification
    });

  } catch (error) {
    console.error("Manual Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "An error occurred while verifying the product."
    });
  }
};

module.exports = { manualVerification };
