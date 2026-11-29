
const express = require("express");
const router = express.Router();

const {
  reverseGeocode,
} = require("../controllers/locationController");

// Convert coordinates into address
router.get("/reverse", reverseGeocode);

module.exports = router;
