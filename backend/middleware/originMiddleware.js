const verifyOrigin = (req, res, next) => {
  const allowedOrigin = process.env.CLIENT_URL;
  const requestOrigin = req.get("Origin");

  if (!requestOrigin || requestOrigin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: "Request origin not allowed.",
    });
  }

  next();
};

module.exports = { verifyOrigin };