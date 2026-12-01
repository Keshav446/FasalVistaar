const mongoose = require("mongoose");

// Shop catalogue product (price, specs, ingredients ...).
// NOT the same as models/Product.js, which belongs to the verification feature (batch records).

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true
    },

    brand: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true,
      enum: ["Irrigation", "Seeds", "Fertilizer"],
      trim: true
    },

    batchNumber: {
      type: String,
      required: true,
      trim: true
    },

    registrationNumber: {
      type: String,
      trim: true,
      default: ""
    },

    manufacturer: {
      type: String,
      required: true,
      trim: true
    },

    qrCodeId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },

    // Source through which batch authorization was confirmed
    authorizationSource: {
      type: String,
      enum: [
        "manufacturer_api",
        "manufacturer_document",
        "authorized_distributor",
        "admin_review"
      ],
      required: function () {
        return this.status === "active";
      }
    },

    // Manufacturer API record ID, document reference, etc.
    authorizationReference: {
      type: String,
      trim: true,
      required: function () {
        return this.status === "active";
      }
    },

    authorizedAt: {
      type: Date,
      required: function () {
        return this.status === "active";
      }
    },

    authorizedBy: {
      type: String,
      trim: true,
      default: ""
    },

    status: {
      type: String,
      enum: ["pending", "active", "recalled", "suspended"],
      default: "pending"
    }
  },
  {
    timestamps: true
  }
);

const Product = mongoose.model("ShopProduct", productSchema);

module.exports = Product;
