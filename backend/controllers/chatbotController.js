
const ai = require("../config/gemini");

const chatWithAI = async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        // Validate user message
        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message.",
            });
        }

        // Keep only the latest 10 valid conversation messages
        const validHistory = Array.isArray(history)
            ? history
                .filter(
                    (item) =>
                        ["user", "model"].includes(item.role) &&
                        typeof item.text === "string" &&
                        item.text.trim()
                )
                .slice(-10)
            : [];

        const contents = [
            ...validHistory.map((item) => ({
                role: item.role,
                parts: [{ text: item.text }],
            })),
            {
                role: "user",
                parts: [{ text: message.trim() }],
            },
        ];

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents,
            config: {
                systemInstruction: `
                    You are FasalVistaar AI, a helpful agricultural assistant
                    for Indian farmers.

                    Rules:
                    1. Help farmers with crops, soil, irrigation, weather,
                       fertilizers, pests and farming practices.
                    2. Respond in the same language as the farmer.
                       Support Hindi, Hinglish and English.
                    3. Use simple language that farmers can easily understand.
                    4. Give practical, step-by-step explanations.
                    5. Never invent fertilizer or pesticide doses.
                    6. Recommend soil testing and local KVK or agriculture
                       department guidance for exact chemical dosages.
                    7. If information is insufficient, ask follow-up questions.
                    8. Do not pretend that uncertain information is verified.
                    9. Keep answers focused and easy to read.
                `,
            },
        });

        const reply = response.text;

        if (!reply) {
            return res.status(502).json({
                success: false,
                message: "AI could not generate a response. Please try again.",
            });
        }

        return res.status(200).json({
            success: true,
            reply,
        });

    } catch (error) {
        console.error("Chatbot Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to connect with AI. Please try again later.",
        });
    }
};

module.exports = { chatWithAI };
