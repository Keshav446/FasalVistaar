if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing from environment variables");
}

module.exports = process.env.GROQ_API_KEY;