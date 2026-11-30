
const express = require("express");
const router = express.Router();
const { verifyCsrf } = require("../middleware/csrfMiddleware");
const { verifyOrigin } = require("../middleware/originMiddleware");

const {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  restoreCsrfToken,
} = require("../controllers/authController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Public routes
router.post("/register", verifyOrigin, registerUser);
router.post("/login", verifyOrigin, loginUser);

// Authentication routes
router.get("/me", protect, getMe);
router.post("/logout", protect, verifyCsrf, logoutUser);

router.get("/csrf", protect, restoreCsrfToken);

// Farmer-only route
router.get(
  "/farmer-dashboard",
  protect,
  authorize("farmer"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Farmer Dashboard!",
    });
  }
);

// Seller-only route
router.get(
  "/seller-dashboard",
  protect,
  authorize("seller"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Seller Dashboard!",
    });
  }
);

// Admin-only route
router.get(
  "/admin-dashboard",
  protect,
  authorize("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Admin Dashboard!",
    });
  }
);

module.exports = router;
