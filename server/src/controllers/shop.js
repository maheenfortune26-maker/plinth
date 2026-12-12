import Shop from "../models/Shop.js";
import Product from "../models/Product.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";
import { uploadBuffer, removeImage } from "../utils/upload.js";

export const getShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findById(req.params.id).select("-balance");
  if (!shop) throw new AppError("Shop not found", 404);
  const products = await Product.find({ shop: shop._id, isEvent: false });
  const reviews = products.flatMap((p) => p.reviews);
  const rating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  res.json({ shop, stats: { products: products.length, reviews: reviews.length, rating: Number(rating.toFixed(1)) } });
});

export const listShops = asyncHandler(async (_req, res) => {
  const shops = await Shop.find({ status: "active" }).select("-balance").sort("-createdAt").limit(60);
  res.json({ shops });
});

export const updateMyShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({ owner: req.user._id });
  if (!shop) throw new AppError("Shop not found", 404);
  for (const key of ["name", "description", "address", "phone", "zip"]) {
    if (req.body[key] !== undefined) shop[key] = req.body[key];
  }
  if (req.file) {
    await removeImage(shop.avatar?.public_id);
    shop.avatar = await uploadBuffer(req.file.buffer, "plinth/shops");
  }
  await shop.save();
  res.json({ shop });
});
