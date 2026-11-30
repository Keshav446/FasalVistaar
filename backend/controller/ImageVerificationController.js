
const { createWorker } = require("tesseract.js");
const Product = require("../models/Product");
const Verification = require("../models/Verification");

// Normalize OCR text
const normalizeText = (text) => {
  return String(text || "")
    .toUpperCase()
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
};

// Extract product details from OCR text
const extractProductDetails = (rawText) => {
  const text = normalizeText(rawText);

  let productName = "";
  let brand = "";
  let batchNumber = "";
  let category = "";

  // Extract NPK product name
  const npkMatch = text.match(
    /\b(\d{1,2})\s*[:.]\s*(\d{1,2})\s*[:.]\s*(\d{1,2})\b/
  );

  if (npkMatch && text.includes("NPK")) {
    productName = `NPK ${npkMatch[1]}:${npkMatch[2]}:${npkMatch[3]}`;
  }

  // Extract batch number
  const batchMatch = text.match(
    /(?:BATCH|LOT)[\s\S]{0,20}?(?:NO|NUMBER)?[\s.:#-]*([A-Z0-9][A-Z0-9/-]{4,})/i
  );

  if (batchMatch) {
    batchNumber = batchMatch[1].trim();
  }

  // Identify category
  if (/\b(FERTILIZER|FERTILISER|NPK|UREA|DAP|POTASH|FOLIAR)\b/i.test(text)) {
    category = "Fertilizer";
  } else if (/\b(SEED|SEEDS|HYBRID|VARIETY)\b/i.test(text)) {
    category = "Seeds";
  } else if (/\b(IRRIGATION|DRIP|SPRINKLER|PIPE|PUMP)\b/i.test(text)) {
    category = "Irrigation";
  }

  // Identify IFFCO
  const compactText = text.replace(/[^A-Z0-9]/g, "");

  if (
    compactText.includes("IFFCO") ||
    compactText.includes("IFFC0") ||
    compactText.includes("INDIANFARMERSFERTILISERCOOPERATIVELIMITED")
  ) {
    brand = "IFFCO";
  }

  return {
    productName,
    brand,
    batchNumber,
    category
  };
};

// OCR image extraction API
const extractProductText = async (req, res) => {
  let worker;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a product image."
      });
    }

    console.log("Starting OCR text extraction...");

    worker = await createWorker("eng");

    const result = await worker.recognize(req.file.path);
    const extractedText = result.data.text.trim();

    const productDetails = extractProductDetails(extractedText);

    console.log("OCR extraction completed.");
    console.log("Product details extracted:", productDetails);

    return res.status(200).json({
      success: true,
      message: "Image text extracted successfully.",
      extractedText: extractedText || "No readable text found.",
      productDetails
    });

  } catch (error) {
    console.error("OCR Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to extract text from product image."
    });

  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
};

// Escape special regex characters
const escapeRegex = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Normalize values for comparison
const normalizeValue = (value) => {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ");
};

// Image product verification API
const verifyImageProduct = async (req, res) => {
  try {
    const {
      productName,
      brand,
      batchNumber,
      category,
      detailsConfirmed
    } = req.body;

    // Require user confirmation
    if (detailsConfirmed !== true && detailsConfirmed !== "true") {
      return res.status(400).json({
        success: false,
        message: "Please confirm product details before verification."
      });
    }

    // Validate submitted fields
    if (
      !productName?.trim() ||
      !brand?.trim() ||
      !batchNumber?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All product details are required."
      });
    }

    console.log("\n========== IMAGE VERIFICATION STARTED ==========");

    // Find candidate records matching at least one field
    const candidates = await Product.find({
      $or: [
        {
          productName: {
            $regex: `^${escapeRegex(productName.trim())}$`,
            $options: "i"
          }
        },
        {
          brand: {
            $regex: `^${escapeRegex(brand.trim())}$`,
            $options: "i"
          }
        },
        {
          batchNumber: {
            $regex: `^${escapeRegex(batchNumber.trim())}$`,
            $options: "i"
          }
        },
        {
          category: {
            $regex: `^${escapeRegex(category.trim())}$`,
            $options: "i"
          }
        }
      ]
    });

    console.log("Candidate records found:", candidates.length);

    let matchedProduct = null;
    let highestScore = 0;
    let matchedFields = [];
    let unmatchedFields = [];

    // Compare all four fields for every candidate
    for (const record of candidates) {
      const currentMatched = [];
      const currentUnmatched = [];

      const fields = [
        ["Product Name", record.productName, productName],
        ["Brand", record.brand, brand],
        ["Batch Number", record.batchNumber, batchNumber],
        ["Category", record.category, category]
      ];

      for (const [label, databaseValue, submittedValue] of fields) {
        if (
          normalizeValue(databaseValue) ===
          normalizeValue(submittedValue)
        ) {
          currentMatched.push(label);
        } else {
          currentUnmatched.push(label);
        }
      }

      console.log("Record matching score:", currentMatched.length);

      if (currentMatched.length > highestScore) {
        highestScore = currentMatched.length;
        matchedProduct = record;
        matchedFields = currentMatched;
        unmatchedFields = currentUnmatched;
      }
    }

    // Default result
    let status = "unverified";
    let resultMessage =
      "Product details could not be sufficiently matched with our database.";

    // Three or more matching fields required
    if (matchedProduct && highestScore >= 3) {

      if (
        matchedProduct.status === "recalled" ||
        matchedProduct.status === "suspended"
      ) {
        status = "suspicious";
        resultMessage =
          "This product record is recalled or suspended.";

      } else if (matchedProduct.status === "active") {
        status = "verified";
        resultMessage =
          "Product details matched an active database record.";

      } else {
        status = "unverified";
        resultMessage =
          "Product details matched, but the database record is not active.";
      }
    }

    console.log("Matched fields:", matchedFields);
    console.log("Unmatched fields:", unmatchedFields);
    console.log("Best matching score:", highestScore);
    console.log("Final verification status:", status);

    // Save verification history
    const verification = await Verification.create({
      product: matchedProduct ? matchedProduct._id : null,
      productName: productName.trim(),
      brand: brand.trim(),
      batchNumber: batchNumber.trim(),
      category: category.trim(),
      method: "Image Upload",
      status,
      resultMessage
    });

    console.log("========== IMAGE VERIFICATION FINISHED ==========\n");

    return res.status(200).json({
      success: true,
      message: "Image product verification completed.",
      verification: {
        id: verification._id,
        productName: verification.productName,
        brand: verification.brand,
        batchNumber: verification.batchNumber,
        category: verification.category,
        method: verification.method,
        status: verification.status,
        resultMessage: verification.resultMessage,

        // Send actual matched and unmatched field names
        matchedFields,
        unmatchedFields,
        totalFields: 4
      }
    });

  } catch (error) {
    console.error("Image Product Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify product details."
    });
  }
};

module.exports = {
  extractProductText,
  verifyImageProduct
};
