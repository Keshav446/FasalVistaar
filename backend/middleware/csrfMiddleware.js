
const crypto = require("crypto");
const Session = require("../models/Session");

const verifyCsrf = async (req, res, next) => {
  try {
    // Read CSRF token from request header
    const csrfToken = req.headers["x-csrf-token"];

    if (!csrfToken || typeof csrfToken !== "string") {
      return res.status(403).json({
        success: false,
        message: "CSRF token missing.",
      });
    }

    // Find current active session
    const session = await Session.findOne({
      _id: req.user.sessionId,
      userId: req.user.id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session || !session.csrfTokenHash) {
      return res.status(403).json({
        success: false,
        message: "Invalid session or CSRF token.",
      });
    }

    // Hash incoming token
    const incomingHash = crypto
      .createHash("sha256")
      .update(csrfToken)
      .digest();

    const storedHash = Buffer.from(
      session.csrfTokenHash,
      "hex"
    );

    // Constant-time comparison
    if (
      incomingHash.length !== storedHash.length ||
      !crypto.timingSafeEqual(incomingHash, storedHash)
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid CSRF token.",
      });
    }

    next();

  } catch (error) {
    console.error("CSRF Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "CSRF verification failed.",
    });
  }
};

module.exports = { verifyCsrf };
