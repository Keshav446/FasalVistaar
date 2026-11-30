if (!process.env.XAI_API_KEY) {
    throw new Error("XAI_API_KEY is missing from environment variables");
}

module.exports = process.env.XAI_API_KEY;