const express = require("express");
const router = express.Router();

const {
  submitSupportQuery
} = require("../controller/SupportController");

const { verifyOrigin } = require("../middleware/originMiddleware");

router.post("/submit", verifyOrigin, submitSupportQuery);

module.exports = router;