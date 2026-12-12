import mongoose from "mongoose";

export const ORDER_STATUS = [
  "Processing",
  "Shipped",
  "Out for delivery",
  "Delivered",
  "Cancelled",
  "Refund requested",
  "Refunded",
];

const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  name: String,
  image: String,
  price: Number,
  qty: Number,
  reviewed: { type: Boolean, default: false },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true, index: true },
    items: [itemSchema],
    shippingAddress: { name: String, phone: String, country: String, city: String, line1: String, zip: String },
    subTotal: Number,
    discount: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    total: Number,
    platformFee: Number,
    sellerEarning: Number,
    couponCode: String,
    payment: {
      method: { type: String, enum: ["stripe", "cod"], required: true },
      status: { type: String, enum: ["pending", "paid", "refunded"], default: "pending" },
      intentId: String,
    },
    status: { type: String, enum: ORDER_STATUS, default: "Processing" },
    deliveredAt: Date,
    paidOut: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
