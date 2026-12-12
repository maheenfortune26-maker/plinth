import User from "../models/User.js";
import Shop from "../models/Shop.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Withdraw from "../models/Withdraw.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";

export const stats = asyncHandler(async (_req, res) => {
  const [users, shops, products, orders, revenue, fees, pendingWithdrawals] = await Promise.all([
    User.countDocuments({ role: "buyer" }),
    Shop.countDocuments(),
    Product.countDocuments({ isEvent: false }),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: "Delivered" } }, { $group: { _id: null, v: { $sum: "$total" } } }]),
    Order.aggregate([{ $match: { status: "Delivered" } }, { $group: { _id: null, v: { $sum: "$platformFee" } } }]),
    Withdraw.countDocuments({ status: "Processing" }),
  ]);
  const since = new Date(Date.now() - 29 * 86400000);
  const daily = await Order.aggregate([
    { $match: { createdAt: { $gte: since }, status: { $nin: ["Cancelled", "Refunded"] } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, orders: { $sum: 1 }, sales: { $sum: "$total" } } },
    { $sort: { _id: 1 } },
  ]);
  res.json({ users, shops, products, orders, revenue: revenue[0]?.v || 0, fees: fees[0]?.v || 0, pendingWithdrawals, daily });
});

export const listUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : { role: { $ne: "admin" } };
  res.json({ users: await User.find(filter).sort("-createdAt").limit(200) });
});

export const toggleBan = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") throw new AppError("User not found", 404);
  user.banned = !user.banned;
  await user.save();
  res.json({ user });
});

export const listShops = asyncHandler(async (_req, res) => {
  res.json({ shops: await Shop.find().populate("owner", "name email banned").sort("-createdAt") });
});

export const toggleShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findById(req.params.id);
  if (!shop) throw new AppError("Shop not found", 404);
  shop.status = shop.status === "active" ? "suspended" : "active";
  await shop.save();
  res.json({ shop });
});

export const listOrders = asyncHandler(async (_req, res) => {
  res.json({ orders: await Order.find().populate("user", "name").populate("shop", "name").sort("-createdAt").limit(200) });
});

export const listWithdrawals = asyncHandler(async (_req, res) => {
  res.json({ withdrawals: await Withdraw.find().populate("shop", "name").sort("-createdAt") });
});

export const resolveWithdrawal = asyncHandler(async (req, res) => {
  const w = await Withdraw.findById(req.params.id);
  if (!w || w.status !== "Processing") throw new AppError("This request was already handled", 409);
  const approve = req.body.approve !== false;
  w.status = approve ? "Succeeded" : "Rejected";
  if (!approve) await Shop.updateOne({ _id: w.shop }, { $inc: { balance: w.amount } });
  await w.save();
  res.json({ withdrawal: w });
});
