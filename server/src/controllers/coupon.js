import Coupon from "../models/Coupon.js";
import Shop from "../models/Shop.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";

const myShop = async (user) => {
  const shop = await Shop.findOne({ owner: user._id });
  if (!shop) throw new AppError("Shop not found", 404);
  return shop;
};

export const createCoupon = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  const { code, percent, minAmount, maxDiscount, products, expiresAt } = req.body;
  const coupon = await Coupon.create({ code, percent, minAmount, maxDiscount, products, expiresAt, shop: shop._id });
  res.status(201).json({ coupon });
});

export const myCoupons = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  res.json({ coupons: await Coupon.find({ shop: shop._id }).populate("products", "name").sort("-createdAt") });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const shop = await myShop(req.user);
  const doc = await Coupon.findOneAndDelete({ _id: req.params.id, shop: shop._id });
  if (!doc) throw new AppError("Coupon not found", 404);
  res.json({ message: "Deleted" });
});
