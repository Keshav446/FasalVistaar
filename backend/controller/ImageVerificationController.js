const { createWorker } = require("tesseract.js");
const path = require("path");
const Groq = require("groq-sdk");
const Product = require("../models/Product");
const Verification = require("../models/Verification");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Brands the label reader can recognise. Database brands are added at runtime,
// so a new manufacturer does not need another hardcoded branch.
const KNOWN_BRANDS = [
  "IFFCO",
  "KRIBHCO",
  "COROMANDEL",
  "YARA",
  "CHAMBAL",
  "NFL",
  "RCF",
  "GNFC",
  "GSFC",
  "PARADEEP",
  "ZUARI",
  "MAHYCO",
  "BAYER",
  "SYNGENTA",
  "NUZIVEEDU",
  "KAVERI",
  "RASI",
  "PIONEER",
  "ADVANTA",
  "JAIN",
  "NETAFIM",
  "FINOLEX",
  "RIVULIS",
  "NARMADA",
  "DHANUKA",
  "UPL",
  "TATA",
  "INDOFIL",
];

const LABEL_NOISE =
  /^(mrp|m\.r\.p|net|batch|lot|mfg|mfd|exp|expiry|marketed|manufactured|packed|govt|subsidy|contents|warning|keep|store|direction|dose|for agricultural)/i;

const normalizeText = (text) =>
  String(text || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();

const compact = (value) =>
  String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeValue = (value) => compact(value);

const sameBatch = (left, right) => {
  const a = String(left || "")
    .toUpperCase()
    .replace(/\s+/g, "");
  const b = String(right || "")
    .toUpperCase()
    .replace(/\s+/g, "");
  return Boolean(a) && a === b;
};

const sameName = (left, right) => {
  const a = compact(left);
  const b = compact(right);
  if (!a || !b) return false;
  if (a === b) return true;
  const shorter = a.length <= b.length ? a : b;
  const longer = a.length <= b.length ? b : a;
  return shorter.length >= 6 && longer.includes(shorter);
};

const findBrand = (text, extraBrands = []) => {
  const folded = compact(text).replace(/0/g, "O");
  const brands = [
    ...new Set(
      [...KNOWN_BRANDS, ...extraBrands]
        .map((name) => String(name || "").trim())
        .filter(Boolean)
    ),
  ];

  for (const brand of brands) {
    const needle = compact(brand).replace(/0/g, "O");
    if (needle.length >= 3 && folded.includes(needle)) {
      return brand.toUpperCase();
    }
  }

  const marketed = text.match(
    /(?:MANUFACTURED|MFD|MARKETED|PACKED)\s+BY\s+([A-Z][A-Z0-9&.\- ]{2,40})/i
  );
  if (marketed) {
    return marketed[1].replace(/\s+/g, " ").trim().slice(0, 40);
  }

  return "";
};

const findBatch = (text) => {
  const match = text.match(
    /(?:BATCH|LOT|B\.?\s*NO|BATCH\s*(?:NO|NUMBER)|LOT\s*(?:NO|NUMBER))[\s.:#\-]*([A-Z0-9][A-Z0-9/\-]{3,})/i
  );
  return match ? match[1].trim() : "";
};

const findCategory = (text) => {
  if (/\b(FERTILIZER|FERTILISER|NPK|UREA|DAP|POTASH|FOLIAR|SSP|MOP)\b/i.test(text)) {
    return "Fertilizer";
  }
  if (/\b(SEED|SEEDS|HYBRID|VARIETY|GERMINATION)\b/i.test(text)) {
    return "Seeds";
  }
  if (/\b(IRRIGATION|DRIP|SPRINKLER|LATERAL|EMITTER|PUMP)\b/i.test(text)) {
    return "Irrigation";
  }
  return "";
};

const findProductName = (text, lines) => {
  const npks = text.match(
    /\b(\d{1,2})\s*[-:.]\s*(\d{1,2})\s*[-:.]\s*(\d{1,2})(?:\s*[-:.]\s*(\d{1,2}))?\b/
  );

  if (/\burea\b/i.test(text)) return "Urea";
  if (/\bdap\b|di[-\s]?ammonium\s+phosphate/i.test(text)) return "DAP";
  if (/\bmop\b|muriate\s+of\s+potash/i.test(text)) return "MOP";
  if (/\bssp\b|single\s+super\s+phosphate/i.test(text)) return "SSP";

  if (npks && /\b(NPK|N\s*P\s*K|FERTIL)/i.test(text)) {
    return npks[4]
      ? `NPKS ${npks[1]}-${npks[2]}-${npks[3]}-${npks[4]}`
      : `NPK ${npks[1]}-${npks[2]}-${npks[3]}`;
  }

  if (npks) {
    return npks[4]
      ? `NPKS ${npks[1]}-${npks[2]}-${npks[3]}-${npks[4]}`
      : `NPK ${npks[1]}-${npks[2]}-${npks[3]}`;
  }

  const header = lines.find(
    (line) =>
      line.length >= 4 &&
      line.length <= 42 &&
      !LABEL_NOISE.test(line)
  );
  return header || "";
};

const extractProductDetails = (rawText, extraBrands = []) => {
  const text = normalizeText(rawText);
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length >= 3);

  return {
    productName: findProductName(text, lines),
    brand: findBrand(text, extraBrands),
    batchNumber: findBatch(text),
    category: findCategory(text),
  };
};

const extractProductText = async (req, res) => {
  let worker;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a product image.",
      });
    }

    worker = await createWorker("eng", 1, {
      langPath: path.join(__dirname, ".."),
      cachePath: path.join(__dirname, ".."),
    });

    const result = await worker.recognize(req.file.path);
    const extractedText = result.data.text.trim();

    const storedBrands = await Product.distinct("brand");
    const productDetails = extractProductDetails(extractedText, storedBrands);

    return res.status(200).json({
      success: true,
      message: "Image text extracted successfully.",
      extractedText: extractedText || "No readable text found.",
      productDetails,
    });
  } catch (error) {
    console.error("OCR Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to extract text from product image.",
    });
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
};

const verifyImageProduct = async (req, res) => {
  try {
    const {
      productName,
      brand,
      batchNumber,
      category,
      detailsConfirmed,
    } = req.body;

    if (detailsConfirmed !== true && detailsConfirmed !== "true") {
      return res.status(400).json({
        success: false,
        message: "Please confirm product details before verification.",
      });
    }

    if (
      !productName?.trim() ||
      !brand?.trim() ||
      !batchNumber?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All product details are required.",
      });
    }

    const submitted = {
      productName: productName.trim(),
      brand: brand.trim(),
      batchNumber: batchNumber.trim(),
      category: category.trim(),
    };

    const or = [
      {
        batchNumber: {
          $regex: `^${escapeRegex(submitted.batchNumber)}$`,
          $options: "i",
        },
      },
      {
        brand: {
          $regex: escapeRegex(submitted.brand),
          $options: "i",
        },
      },
    ];

    if (["Fertilizer", "Seeds", "Irrigation"].includes(submitted.category)) {
      or.push({ category: submitted.category });
    }

    const candidates = await Product.find({ $or: or }).limit(200);

    let matchedProduct = null;
    let highestScore = 0;
    let matchedFields = [];
    let unmatchedFields = [];

    for (const record of candidates) {
      const checks = [
        ["Product Name", sameName(record.productName, submitted.productName)],
        ["Brand", normalizeValue(record.brand) === normalizeValue(submitted.brand)],
        ["Batch Number", sameBatch(record.batchNumber, submitted.batchNumber)],
        ["Category", normalizeValue(record.category) === normalizeValue(submitted.category)],
      ];

      const currentMatched = checks.filter(([, ok]) => ok).map(([label]) => label);
      const currentUnmatched = checks.filter(([, ok]) => !ok).map(([label]) => label);

      if (currentMatched.length > highestScore) {
        highestScore = currentMatched.length;
        matchedProduct = record;
        matchedFields = currentMatched;
        unmatchedFields = currentUnmatched;
      }
    }

    let status = "unverified";
    let resultMessage =
      "Product details could not be sufficiently matched with our database.";

    if (matchedProduct && highestScore >= 3) {
      if (matchedProduct.status === "recalled" || matchedProduct.status === "suspended") {
        status = "suspicious";
        resultMessage = "This product record is recalled or suspended.";
      } else if (matchedProduct.status === "active") {
        status = "verified";
        resultMessage = "Product details matched an active database record.";
      } else {
        status = "unverified";
        resultMessage = "Product details matched, but the database record is not active.";
      }
    }

    const verification = await Verification.create({
      product: matchedProduct ? matchedProduct._id : null,
      productName: submitted.productName,
      brand: submitted.brand,
      batchNumber: submitted.batchNumber,
      category: submitted.category,
      method: "Image Upload",
      status,
      resultMessage,
    });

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
        matchedFields,
        unmatchedFields,
        totalFields: 4,
      },
    });
  } catch (error) {
    console.error("Image Product Verification Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify product details.",
    });
  }
};

const getProductAiInfo = async (req, res) => {
  try {
    const { productName, brand, category, batchNumber, extractedText } = req.body || {};

    if (!productName?.trim() && !extractedText?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Provide a product name or extracted label text to load product details.",
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "GROQ_API_KEY is not configured on the server.",
      });
    }

    const prompt = [
      "You are a practical agricultural input guide for farmers in India using FasalVistaar.",
      "Explain what the product generally is, what crops or farming uses it typically supports, general usage guidance, safe storage/handling tips, and what details to double-check on the package.",
      "Do NOT claim or guess whether this specific batch or package is genuine or counterfeit.",
      "Respond ONLY with valid JSON (no markdown fences) using this exact shape:",
      '{"overview":"...","commonUses":["..."],"usageGuidance":"...","safetyAndStorage":["..."],"labelChecklist":["..."]}',
      `Product Name: ${productName || "Unknown"}`,
      `Brand: ${brand || "Unknown"}`,
      `Category: ${category || "Unknown"}`,
      `Batch Number: ${batchNumber || "Not provided"}`,
      extractedText
        ? `Label Text Snippet:\n${String(extractedText).slice(0, 1200)}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "Provide clear, concise agricultural product details in valid JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const rawText = completion.choices?.[0]?.message?.content?.trim() || "{}";
    const jsonText = rawText.replace(/^```(?:json)?\s*|\s*```$/gi, "").trim();
    const productInfo = JSON.parse(jsonText);

    return res.status(200).json({
      success: true,
      disclaimer:
        "General agricultural guidance only. Always follow the printed label, local agriculture officer advice, and database verification status.",
      productInfo: {
        overview: productInfo.overview || "",
        commonUses: Array.isArray(productInfo.commonUses) ? productInfo.commonUses : [],
        usageGuidance: productInfo.usageGuidance || "",
        safetyAndStorage: Array.isArray(productInfo.safetyAndStorage)
          ? productInfo.safetyAndStorage
          : [],
        labelChecklist: Array.isArray(productInfo.labelChecklist)
          ? productInfo.labelChecklist
          : [],
      },
    });
  } catch (error) {
    console.error("AI Product Info Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch AI product details right now.",
    });
  }
};

module.exports = {
  extractProductText,
  verifyImageProduct,
  getProductAiInfo,
};