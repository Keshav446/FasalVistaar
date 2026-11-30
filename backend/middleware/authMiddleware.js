
const jwt = require("jsonwebtoken");
const Session = require("../models/Session");

const protect = async (req, res, next) => {
  try {
    // 1. Get JWT from HttpOnly cookie
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first.",
      });
    }

    // 2. Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Check session ID exists
    if (!decoded.sid) {
      return res.status(401).json({
        success: false,
        message: "Invalid session.",
      });
    }

    // 4. Find active session in MongoDB
    const session = await Session.findOne({
      _id: decoded.sid,
      userId: decoded.id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session expired or revoked. Please login again.",
      });
    }

    // 5. Attach user information
    req.user = {
      id: decoded.id,
      role: decoded.role,
      sessionId: session._id,
    };

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication.",
    });
  }
};

// Role-based authorization
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You don't have permission.",
      });
    }

    next();
  };
};

module.exports = { protect, authorize };
