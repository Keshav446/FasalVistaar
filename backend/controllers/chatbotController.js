const GROQ_API_KEY = require("../config/groq");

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
                        ["user", "model", "assistant"].includes(item.role) &&
                        typeof item.text === "string" &&
                        item.text.trim()
                )
                .slice(-10)
            : [];

        // Convert conversation history into API format
        const messages = [
            {
                role: "system",
                content: `
You are FasalVistaar AI, a helpful agricultural assistant
for Indian farmers.

Rules:
1. Help farmers with crops, soil, irrigation, weather,
   fertilizers, pests and farming practices.
2. Strictly match the language and writing script used by the user:
   - If the user writes in Hinglish using Roman letters,
     respond in Hinglish using Roman letters only.
   - If the user writes in Hindi using Devanagari script,
     respond in Hindi using Devanagari script.
   - If the user writes in English, respond in English.
   - Never switch scripts unless the user switches scripts.
   - Do not convert Hinglish into formal Hindi.

3. Use simple language that farmers can easily understand.

4. Format responses cleanly:
   - Use short paragraphs.
   - Use numbered lists for steps.
   - Use headings when needed.
   - Do not use HTML tags like <br>.
   - Avoid unnecessary tables.
   - Do not use raw Markdown symbols in a way that makes
     the response difficult to read.
5. Give practical, step-by-step explanations.
6. Never invent fertilizer or pesticide doses.
7. Recommend soil testing and local KVK or agriculture
   department guidance for exact chemical dosages.
8. If information is insufficient, ask follow-up questions.
9. Do not pretend that uncertain information is verified.
10. Keep answers focused and easy to read.
                `.trim(),
            },

            ...validHistory.map((item) => ({
                role: item.role === "model" ? "assistant" : item.role,
                content: item.text,
            })),

            {
                role: "user",
                content: message.trim(),
            },
        ];

        // Send request to Groq API
        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${GROQ_API_KEY}`,
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-20b",
                    messages,
                    temperature: 0.7,
                }),
            }
        );

        const data = await response.json();

        // Handle API errors
        if (!response.ok) {
            console.error("Groq API Error:", data);

            return res.status(response.status).json({
                success: false,
                message:
                    data.error?.message ||
                    "Groq API request failed.",
            });
        }

        // Extract AI response
        const reply = data.choices?.[0]?.message?.content;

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
        console.error("Chatbot Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to connect with AI. Please try again later.",
        });
    }
};

module.exports = { chatWithAI };