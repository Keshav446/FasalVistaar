const express = require("express");
const router = express.Router();

const c = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const { writeLimiter } = require("../middleware/rateLimiter");
const {
  messageListQuery,
  messageUpdateBody,
  shopListQuery,
  verifyBody,
  productListQuery,
  userListQuery,
} = require("../validators/adminValidators");

// Every route on this router is admin-only.
router.use(protect, authorize("admin"));

router.get("/stats", c.getStats);

router.get("/messages", validate(messageListQuery, "query"), c.listMessages);
router.patch("/messages/:id", writeLimiter, validate(messageUpdateBody), c.updateMessage);
router.delete("/messages/:id", writeLimiter, c.deleteMessage);

router.get("/shops", validate(shopListQuery, "query"), c.listShops);
router.get("/shops/:id", c.getShop);
router.patch("/shops/:id/verify", writeLimiter, validate(verifyBody), c.setShopVerified);
router.delete("/shops/:id", writeLimiter, c.deleteShop);

router.get("/products", validate(productListQuery, "query"), c.listProducts);

router.get("/users", validate(userListQuery, "query"), c.listUsers);

module.exports = router;
