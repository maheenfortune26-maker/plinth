import Withdraw from "../models/Withdraw.js";
import Shop from "../models/Shop.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";

export const requestWithdraw = asyncHandler(async (req, res) => {
  const amount = Number(req.body.amount);
  const { holder, name, account } = req.body.bank || {};
  if (!holder || !name || !account) throw new AppError("Enter your bank details");
  if (!(amount >= 10)) throw new AppError("The minimum withdrawal is $10");
  // Atomic: only deducts if the balance is sufficient
  const shop = await Shop.findOneAndUpdate({ owner: req.user._id, balance: { $gte: amount } }, { $inc: { balance: -amount } }, { new: true });
  if (!shop) throw new AppError("That's more than your available balance");
  const withdraw = await Withdraw.create({ shop: shop._id, amount, bank: { holder, name, account } });
  res.status(201).json({ withdraw, balance: shop.balance });
});

export const myWithdrawals = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({ owner: req.user._id });
  res.json({ withdrawals: await Withdraw.find({ shop: shop._id }).sort("-createdAt"), balance: shop.balance });
});
