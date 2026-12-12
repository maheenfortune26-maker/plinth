import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: [true, "Coupon code is required"], uppercase: true, trim: true },
    percent: { type: Number, required: [true, "Discount is required"], min: 1, max: 90 },
    minAmount: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: 0 },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    expiresAt: Date,
  },
  { timestamps: true }
);

couponSchema.index({ code: 1, shop: 1 }, { unique: true });

export default mongoose.model("Coupon", couponSchema);
