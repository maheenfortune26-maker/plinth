import Product from "../models/Product.js";
import Shop from "../models/Shop.js";
import Order from "../models/Order.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";
import { uploadMany, removeImage } from "../utils/upload.js";

const myShop = async (user) => {
  const shop = await Shop.findOne({ owner: user._id });
  if (!shop) throw new AppError("Shop not found", 404);
  if (shop.status === "suspended") throw new AppError("Your shop is suspended. Contact support.", 403);
  return shop;
};

const parseTags = (t) => (t ? String(t).split(",").map((s) => s.trim()).filter(Boolean) : []);

export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, min, max, sort, shop, page = 1, limit = 12 } = req.query;
  const filter = { isEvent: false };
  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (shop) filter.shop = shop;
  if (min || max) filter.price = { ...(min && { $gte: Number(min) }), ...(max && { $lte: Number(max) }) };
  const sorts = { newest: "-createdAt", priceAsc: "price", priceDesc: "-price", popular: "-sold", rating: "-ratings" };
  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).populate("shop", "name avatar").sort(sorts[sort] || "-createdAt").skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);
  res.json({ products, total, pages: Math.ceil(total / limit) });
});

export const suggest = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 2) return res.json({ products: [] });
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const products = await Product.find({ isEvent: false, name: new RegExp(safe, "i") }).select("name price images").limit(6);
  res.json({ products });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("shop", "name avatar description createdAt");
  if (!product) throw new AppError("Product not found", 404);
  const related = await Product.find({ category: product.category, _id: { $ne: product._id }, isEvent: false }).limit(4);
  res.json({ product, related });
});

export const categories = asyncHandler(async (_req, res) => {
  const rows = await Product.aggregate([{ $match: { isEvent: false } }, { $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
  res.json({ categories: rows.map((r) => ({ name: r._id, count: r.count })) });
});

export const createProduct = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  if (!req.files?.length) throw new AppError("Add at least one image");
  const images = await uploadMany(req.files, "plinth/products");
  const { name, description, category, price, originalPrice, stock, tags } = req.body;
  const product = await Product.create({ name, description, category, price, originalPrice, stock, tags: parseTags(tags), images, shop: shop._id });
  res.status(201).json({ product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  const product = await Product.findOne({ _id: req.params.id, shop: shop._id });
  if (!product) throw new AppError("Product not found", 404);
  for (const k of ["name", "description", "category", "price", "originalPrice", "stock"]) {
    if (req.body[k] !== undefined && req.body[k] !== "") product[k] = req.body[k];
  }
  if (req.body.tags !== undefined) product.tags = parseTags(req.body.tags);
  if (req.files?.length) {
    // New photos replace the old ones, which are removed from Cloudinary
    const fresh = await uploadMany(req.files, "plinth/products");
    await Promise.all(product.images.map((i) => removeImage(i.public_id)));
    product.images = fresh;
  }
  await product.save();
  res.json({ product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role === "seller") filter.shop = (await myShop(req.user))._id;
  const product = await Product.findOne(filter);
  if (!product) throw new AppError("Product not found", 404);
  await Promise.all(product.images.map((i) => removeImage(i.public_id)));
  await product.deleteOne();
  res.json({ message: "Deleted" });
});

export const myProducts = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  const products = await Product.find({ shop: shop._id, isEvent: false }).sort("-createdAt");
  res.json({ products });
});

// Events: products flagged isEvent with a date window
export const listEvents = asyncHandler(async (_req, res) => {
  const now = new Date();
  const events = await Product.find({ isEvent: true, endDate: { $gte: now } }).populate("shop", "name avatar").sort("startDate");
  res.json({ events });
});

export const myEvents = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  res.json({ events: await Product.find({ shop: shop._id, isEvent: true }).sort("-startDate") });
});

export const createEvent = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  const { startDate, endDate } = req.body;
  const start = new Date(startDate), end = new Date(endDate);
  if (isNaN(start) || isNaN(end)) throw new AppError("Choose start and end dates");
  if (end - start < 3 * 86400000) throw new AppError("An event must run for at least 3 days");
  if (!req.files?.length) throw new AppError("Add at least one image");
  const images = await uploadMany(req.files, "plinth/events");
  const { name, description, category, price, originalPrice, stock, tags } = req.body;
  const event = await Product.create({ name, description, category, price, originalPrice, stock, tags: parseTags(tags), images, shop: shop._id, isEvent: true, startDate: start, endDate: end });
  res.status(201).json({ event });
});

export const addReview = asyncHandler(async (req, res) => {
  const { rating, comment, orderId } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  const order = await Order.findOne({ _id: orderId, user: req.user._id, status: "Delivered" });
  const item = order?.items.find((i) => String(i.product) === String(product._id));
  if (!item) throw new AppError("You can review a product once it's been delivered", 403);
  if (item.reviewed) throw new AppError("You already reviewed this item", 409);
  product.reviews.push({ user: req.user._id, name: req.user.name, avatar: req.user.avatar?.url, rating: Number(rating), comment });
  product.recalcRatings();
  item.reviewed = true;
  await Promise.all([product.save(), order.save()]);
  res.status(201).json({ product });
});