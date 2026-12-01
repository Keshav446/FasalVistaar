const verifyOrigin = (req, res, next) => {
  const allowedOrigins = [
    "http://localhost:5173",
    process.env.CLIENT_URL,
  ].filter(Boolean);

  const requestOrigin = req.get("Origin");

  // Allow non-browser clients (e.g., Thunder Client / curl) that omit Origin
  if (!requestOrigin) {
    return next();
  }

  if (!allowedOrigins.includes(requestOrigin)) {
    return res.status(403).json({
      success: false,
      message: "Request origin not allowed.",
    });
  }

  next();
};

module.exports = { verifyOrigin };