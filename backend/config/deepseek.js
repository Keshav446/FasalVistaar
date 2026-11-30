if (!process.env.DEEPSEEK_API_KEY) {
    throw new Error("DEEPSEEK_API_KEY is missing from environment variables");
}

module.exports = process.env.DEEPSEEK_API_KEY;