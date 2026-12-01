const SupportQuery = require("../models/SupportQuery");
const Seller = require("../models/Seller");
const ShopProduct = require("../models/ShopProduct");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const { clearCache } = require("../middleware/cache");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toId = (value) => (value ? value.toString() : null);

const shapeMessage = (doc) => ({
  id: toId(doc._id),
  name: doc.name,
  email: doc.email,
  subject: doc.subject,
  message: doc.message,
  status: doc.status,
  adminNote: doc.adminNote || "",
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const shapeOwner = (owner) => {
  if (!owner || !owner._id) return null;
  return {
    id: toId(owner._id),
    name: owner.name,
    email: owner.email,
    role: owner.role,
  };
};

const shapeShop = (doc, { withStock = false } = {}) => {
  const json = doc.toJSON();
  json.owner = shapeOwner(doc.owner);
  json.stockCount = Array.isArray(doc.stock) ? doc.stock.length : 0;
  if (!withStock) delete json.stock;
  return json;
};

const shapeUser = (doc) => ({
  id: toId(doc._id),
  name: doc.name,
  email: doc.email,
  role: doc.role,
  createdAt: doc.createdAt,
});

const pageMeta = (page, limit, total) => ({
  page,
  limit,
  total,
  pages: Math.max(1, Math.ceil(total / limit)),
});

// GET /api/admin/stats
const getStats = async (req, res) => {
  const [
    messages,
    pendingMessages,
    inProgressMessages,
    shops,
    unverifiedShops,
    products,
    farmers,
    sellers,
  ] = await Promise.all([
    SupportQuery.countDocuments(),
    SupportQuery.countDocuments({ status: "pending" }),
    SupportQuery.countDocuments({ status: "in-progress" }),
    Seller.countDocuments(),
    Seller.countDocuments({ verified: false }),
    ShopProduct.countDocuments(),
    User.countDocuments({ role: "farmer" }),
    User.countDocuments({ role: "seller" }),
  ]);

  res.json({
    success: true,
    data: {
      messages,
      pendingMessages,
      inProgressMessages,
      shops,
      unverifiedShops,
      products,
      farmers,
      sellers,
    },
  });
};

// GET /api/admin/messages
const listMessages = async (req, res) => {
  const { page, limit, search, status, subject } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (subject) filter.subject = subject;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { email: rx }, { message: rx }, { subject: rx }];
  }

  const total = await SupportQuery.countDocuments(filter);
  const docs = await SupportQuery.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ success: true, data: docs.map(shapeMessage), ...pageMeta(page, limit, total) });
};

// PATCH /api/admin/messages/:id
const updateMessage = async (req, res) => {
  const doc = await SupportQuery.findById(req.params.id);
  if (!doc) throw new ApiError(404, "Message not found");

  if (req.body.status !== undefined) doc.status = req.body.status;
  if (req.body.adminNote !== undefined) doc.adminNote = req.body.adminNote;
  doc.handledBy = req.user.id;
  await doc.save();

  res.json({ success: true, data: shapeMessage(doc) });
};

// DELETE /api/admin/messages/:id
const deleteMessage = async (req, res) => {
  const doc = await SupportQuery.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, "Message not found");
  res.json({ success: true, message: "Message deleted" });
};

// GET /api/admin/shops
const listShops = async (req, res) => {
  const { page, limit, search, verified } = req.query;
  const filter = {};
  if (verified === "true") filter.verified = true;
  if (verified === "false") filter.verified = false;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { area: rx }, { phone: rx }, { address: rx }];
  }

  const total = await Seller.countDocuments(filter);
  const docs = await Seller.find(filter)
    .populate("owner", "name email role")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ success: true, data: docs.map((doc) => shapeShop(doc)), ...pageMeta(page, limit, total) });
};

// GET /api/admin/shops/:id
const getShop = async (req, res) => {
  const doc = await Seller.findById(req.params.id)
    .populate("owner", "name email role")
    .populate("stock.product", "name brand unit category price");
  if (!doc) throw new ApiError(404, "Shop not found");
  res.json({ success: true, data: shapeShop(doc, { withStock: true }) });
};

// PATCH /api/admin/shops/:id/verify
const setShopVerified = async (req, res) => {
  const doc = await Seller.findById(req.params.id).populate("owner", "name email role");
  if (!doc) throw new ApiError(404, "Shop not found");
  doc.verified = req.body.verified;
  await doc.save();
  clearCache();
  res.json({ success: true, data: shapeShop(doc) });
};

// DELETE /api/admin/shops/:id
const deleteShop = async (req, res) => {
  const doc = await Seller.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, "Shop not found");
  clearCache();
  res.json({ success: true, message: "Shop deleted" });
};

// GET /api/admin/products  (compare catalogue = ShopProduct, not verification batches)
const listProducts = async (req, res) => {
  const { page, limit, search, category } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { brand: rx }, { type: rx }];
  }

  const total = await ShopProduct.countDocuments(filter);
  const docs = await ShopProduct.find(filter)
    .sort({ updatedAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ success: true, data: docs, ...pageMeta(page, limit, total) });
};

// GET /api/admin/users   (passwords are never returned)
const listUsers = async (req, res) => {
  const { page, limit, search, role } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const total = await User.countDocuments(filter);
  const docs = await User.find(filter)
    .select("-password")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ success: true, data: docs.map(shapeUser), ...pageMeta(page, limit, total) });
};

module.exports = {
  getStats,
  listMessages,
  updateMessage,
  deleteMessage,
  listShops,
  getShop,
  setShopVerified,
  deleteShop,
  listProducts,
  listUsers,
};
