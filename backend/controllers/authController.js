const User = require("../models/User");
const Seller = require("../models/Seller");
const Session = require("../models/Session");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieOptions = require("../config/cookieOptions");
const crypto = require("crypto");

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

// Create session and set JWT cookie
const createUserSession = async (user, req, res) => {
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  const csrfToken = crypto.randomBytes(32).toString("hex");

  const csrfTokenHash = crypto
    .createHash("sha256")
    .update(csrfToken)
    .digest("hex");

  const session = await Session.create({
    userId: user._id,
    expiresAt,
    csrfTokenHash,
    userAgent: req.get("user-agent") || "",
    ipAddress: req.ip || "",
  });

  const token = jwt.sign(
    {
      id: user._id,
      role: user.role,
      sid: session._id.toString(),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );

  res.cookie("token", token, cookieOptions);

  return csrfToken;
};

// Safe user response
const getSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  location: user.location,
  farmName: user.farmName,
  businessName: user.businessName,
  role: user.role,
});

// Register User
const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      location,
      farmName,
      businessName,
      role,
    } = req.body;

    // Required field validation
    if (!name || !email || !password || !phone || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10-digit mobile number.",
      });
    }

    const userRole = role || "farmer";

    if (!["farmer", "seller"].includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Invalid role. Admin registration is not allowed.",
      });
    }

    if (userRole === "seller" && !businessName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Business name is required for sellers.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Create User
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      location: location.trim(),
      farmName: userRole === "farmer" ? (farmName || "").trim() : "",
      businessName: userRole === "seller" ? businessName.trim() : "",
      role: userRole,
    });

    // Automatically create Seller shop profile
    if (userRole === "seller") {
      try {
        await Seller.create({
          owner: user._id,
          name: businessName.trim(),
          area: location.trim(),
          phone: phone.trim(),
        });
      } catch (sellerError) {
        // Roll back User if Seller creation fails
        await User.findByIdAndDelete(user._id);
        throw sellerError;
      }
    }

    // Create session after successful registration
    const csrfToken = await createUserSession(user, req, res);

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      user: getSafeUser(user),
      csrfToken,
    });
  } catch (error) {
    console.error("Registration Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during registration.",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const csrfToken = await createUserSession(user, req, res);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: getSafeUser(user),
      csrfToken,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

// Restore CSRF Token
const restoreCsrfToken = async (req, res) => {
  try {
    const csrfToken = crypto.randomBytes(32).toString("hex");

    const csrfTokenHash = crypto
      .createHash("sha256")
      .update(csrfToken)
      .digest("hex");

    const updatedSession = await Session.findByIdAndUpdate(
      req.user.sessionId,
      { csrfTokenHash },
      { new: true },
    );

    if (!updatedSession) {
      return res.status(401).json({
        success: false,
        message: "Session not found.",
      });
    }

    return res.status(200).json({
      success: true,
      csrfToken,
    });
  } catch (error) {
    console.error("CSRF Token Restore Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to restore CSRF token.",
    });
  }
};

// Get Logged-in User
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: getSafeUser(user),
    });
  } catch (error) {
    console.error("Get Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user profile.",
    });
  }
};

// Logout User
const logoutUser = async (req, res) => {
  try {
    await Session.findByIdAndUpdate(req.user.sessionId, {
      revokedAt: new Date(),
    });

    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to logout.",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  restoreCsrfToken,
};
