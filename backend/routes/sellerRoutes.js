const express = require("express");
const router = express.Router();

const c = require("../controllers/sellerController");
const { protect, authorize } = require("../middleware/authMiddleware"); // teammate's auth middleware
const validate = require("../middleware/validate");
const { cacheResponse } = require("../middleware/cache");
const { writeLimiter } = require("../middleware/rateLimiter");
const { sellerBody, sellerUpdateBody, stockBody, sellerListQuery } = require("../validators/sellerValidators");
const { verifyCsrf } = require("../middleware/csrfMiddleware");

// Public (cached)
router.get("/", validate(sellerListQuery, "query"), cacheResponse(60), c.listSellers);
// Logged-in seller's own shop (private, not cached). Must stay above "/:id".
router.get("/mine", protect, authorize("seller", "admin"), c.getMySeller);

router.get("/:id", cacheResponse(60), c.getSeller);

// Seller / admin
router.post("/", protect, verifyCsrf, authorize("seller", "admin"), writeLimiter, validate(sellerBody), c.createSeller);

router.put("/:id", protect, verifyCsrf, authorize("seller", "admin"), writeLimiter, validate(sellerUpdateBody), c.updateSeller);

router.delete("/:id", protect, verifyCsrf, authorize("seller", "admin"), writeLimiter, c.deleteSeller);

router.put("/:id/stock", protect, verifyCsrf, authorize("seller", "admin"), writeLimiter, validate(stockBody), c.upsertStock);

router.delete("/:id/stock/:productId", protect, verifyCsrf, authorize("seller", "admin"), writeLimiter, c.removeStock);

module.exports = router;