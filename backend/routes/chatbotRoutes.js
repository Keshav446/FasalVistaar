
const express = require("express");
const router = express.Router();

const { chatWithAI } = require("../controllers/chatbotController");

// POST /api/chatbot/message
router.post("/message", chatWithAI);

module.exports = router;
