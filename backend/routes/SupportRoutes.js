const express = require("express");
const router = express.Router();

const {
  submitSupportQuery
} = require("../controller/SupportController");

router.post("/submit", submitSupportQuery);

module.exports = router;