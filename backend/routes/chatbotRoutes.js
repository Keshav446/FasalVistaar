const express = require("express");
const router = express.Router();

const { chatWithAI } = require("../controllers/chatbotController");
const { verifyOrigin } = require("../middleware/originMiddleware");

// POST /api/chatbot/message
router.post("/message", verifyOrigin, chatWithAI);

module.exports = router;