const mongoose = require("mongoose");

const verificationSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    productName: {
      type: String,
      required: true,
      trim: true,
    },

    brand: {
      type: String,
      trim: true,
      default: "",
    },

    batchNumber: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: String,
      trim: true,
      default: "",
    },

    registrationNumber: {
      type: String,
      trim: true,
      default: "",
    },

    method: {
      type: String,
      enum: ["Manual Entry", "QR Scan", "Image Upload"],
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "verified", "suspicious", "unverified", "failed"],
      default: "pending",
    },

    resultMessage: {
      type: String,
      default: "Verification is pending.",
    },
  },
  {
    timestamps: true,
  },
);

const Verification = mongoose.model("Verification", verificationSchema);

module.exports = Verification;
