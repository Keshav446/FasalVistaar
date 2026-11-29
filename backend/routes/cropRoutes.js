 
const express = require("express");
const router = express.Router();

const {
  getAllCrops,
  getCropBySlug,
} = require("../controllers/cropController");

// Get all crops
router.get("/", getAllCrops);

// Get crop details by slug
router.get("/:slug", getCropBySlug);

module.exports = router;
