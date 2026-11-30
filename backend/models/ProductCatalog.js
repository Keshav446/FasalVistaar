const mongoose = require("mongoose");

const productCatalogSchema = new mongoose.Schema(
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
      enum: ["Irrigation", "Seeds", "Fertilizer"]
    },
    manufacturer: {
      type: String,
      trim: true
    },
    sourceUrl: {
      type: String
    },
    catalogNote: {
      type: String
    },
    catalogStatus: {
      type: String,
      default: "catalog_only"
    }
  },
  { timestamps: true, collection: "productcatalogs" }
);

const ProductCatalog = mongoose.model(
  "ProductCatalog",
  productCatalogSchema
);

module.exports = ProductCatalog;