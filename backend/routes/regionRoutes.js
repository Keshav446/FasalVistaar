
const express = require("express");
const router = express.Router();

const {
  getAllStates,
} = require("../controllers/regionController");

router.get("/states", getAllStates);

module.exports = router;
