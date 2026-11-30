const mongoose = require("mongoose");

const supportQuerySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },

    subject: {
      type: String,
      required: true,
      enum: [
        "Product Verification",
        "Agriculture Guidance",
        "Technical Issue",
        "Other"
      ]
    },

    message: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["pending", "in-progress", "resolved"],
      default: "pending"
    }
  },
  { timestamps: true }
);

const SupportQuery = mongoose.model(
  "SupportQuery",
  supportQuerySchema
);

module.exports = SupportQuery;