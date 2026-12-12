import Stripe from "stripe";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import Shop from "../models/Shop.js";
import { asyncHandler, AppError } from "../utils/asyncHandler.js";

const stripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) throw new AppError("Card payments aren't configured on this server", 503);
  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

const FEE = () => Number(process.env.PLATFORM_FEE_PERCENT || 10) / 100;
const SHIPPING_FLAT = 5;
const FREE_SHIPPING_OVER = 75;
const round = (n) => Math.round(n * 100) / 100;

// Prices are always recomputed from the database. The client only sends ids and quantities.
async function priceCart(cart, couponCode) {
  if (!Array.isArray(cart) || !cart.length) throw new AppError("Your cart is empty");
  const ids = cart.map((c) => c.productId);
  const products = await Product.find({ _id: { $in: ids } });
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const groups = new Map();

  for (const line of cart) {
    const p = byId.get(String(line.productId));
    const qty = Math.floor(Number(line.qty));
    if (!p) throw new AppError("An item in your cart is no longer available");
    if (!(qty > 0)) throw new AppError(`Invalid quantity for ${p.name}`);
    if (qty > p.stock) throw new AppError(`Only ${p.stock} left of ${p.name}`);
    const key = String(p.shop);
    if (!groups.has(key)) groups.set(key, { shop: p.shop, items: [], subTotal: 0 });
    const g = groups.get(key);
    g.items.push({ product: p._id, name: p.name, image: p.images[0]?.url, price: p.price, qty });
    g.subTotal += p.price * qty;
  }

  const code = couponCode?.trim().toUpperCase();
  let couponApplied = false;
  for (const g of groups.values()) {
    g.discount = 0;
    if (code) {
      const coupon = await Coupon.findOne({ code, shop: g.shop });
      if (coupon && (!coupon.expiresAt || coupon.expiresAt > new Date())) {
        const eligible = g.items
          .filter((i) => !coupon.products.length || coupon.products.some((id) => String(id) === String(i.product)))
          .reduce((s, i) => s + i.price * i.qty, 0);
        if (eligible > 0 && eligible >= coupon.minAmount) {
          let d = (eligible * coupon.percent) / 100;
          if (coupon.maxDiscount > 0) d = Math.min(d, coupon.maxDiscount);
          g.discount = round(d);
          couponApplied = true;
        }
      }
    }
    g.subTotal = round(g.subTotal);
    g.shipping = g.subTotal - g.discount >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT;
    g.total = round(g.subTotal - g.discount + g.shipping);
  }
  if (code && !couponApplied) throw new AppError("That coupon doesn't apply to anything in your cart");

  const list = [...groups.values()];
  return {
    groups: list,
    subTotal: round(list.reduce((s, g) => s + g.subTotal, 0)),
    discount: round(list.reduce((s, g) => s + g.discount, 0)),
    shipping: round(list.reduce((s, g) => s + g.shipping, 0)),
    total: round(list.reduce((s, g) => s + g.total, 0)),
  };
}

export const quote = asyncHandler(async (req, res) => {
  const { groups, ...totals } = await priceCart(req.body.cart, req.body.couponCode);
  res.json(totals);
});

export const createPaymentIntent = asyncHandler(async (req, res) => {
  const q = await priceCart(req.body.cart, req.body.couponCode);
  const intent = await stripe().paymentIntents.create({
    amount: Math.round(q.total * 100),
    currency: "usd",
    metadata: { userId: String(req.user._id) },
    automatic_payment_methods: { enabled: true },
  });
  res.json({ clientSecret: intent.client_secret, intentId: intent.id, total: q.total });
});

export const placeOrder = asyncHandler(async (req, res) => {
  const { cart, couponCode, shippingAddress, method, intentId } = req.body;
  if (!["stripe", "cod"].includes(method)) throw new AppError("Choose a payment method");
  const a = shippingAddress || {};
  if (!a.name || !a.line1 || !a.city || !a.country || !a.zip) throw new AppError("Complete the shipping address");

  const q = await priceCart(cart, couponCode);

  if (method === "stripe") {
    if (!intentId) throw new AppError("Missing payment reference");
    if (await Order.exists({ "payment.intentId": intentId })) throw new AppError("This payment has already been used", 409);
    const intent = await stripe().paymentIntents.retrieve(intentId);
    if (intent.status !== "succeeded") throw new AppError("Payment hasn't completed", 402);
    if (intent.amount !== Math.round(q.total * 100) || intent.metadata.userId !== String(req.user._id))
      throw new AppError("Payment doesn't match this cart", 400);
  }

  const orders = [];
  for (const g of q.groups) {
    const platformFee = round(g.total * FEE());
    orders.push(
      await Order.create({
        user: req.user._id,
        shop: g.shop,
        items: g.items,
        shippingAddress: a,
        subTotal: g.subTotal,
        discount: g.discount,
        shipping: g.shipping,
        total: g.total,
        platformFee,
        sellerEarning: round(g.total - platformFee),
        couponCode: couponCode?.toUpperCase(),
        payment: { method, status: method === "stripe" ? "paid" : "pending", intentId },
      })
    );
    await Promise.all(
      g.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -i.qty, sold: i.qty } }))
    );
  }
  res.status(201).json({ orders });
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate("shop", "name").sort("-createdAt");
  res.json({ orders });
});

export const shopOrders = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({ owner: req.user._id });
  const orders = await Order.find({ shop: shop._id }).populate("user", "name email").sort("-createdAt");
  res.json({ orders });
});

const FLOW = { Processing: "Shipped", Shipped: "Out for delivery", "Out for delivery": "Delivered" };

export const updateStatus = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({ owner: req.user._id });
  const order = await Order.findOne({ _id: req.params.id, shop: shop._id });
  if (!order) throw new AppError("Order not found", 404);
  const next = req.body.status;
  if (FLOW[order.status] !== next) throw new AppError(`An order that is "${order.status}" can't move to "${next}"`);
  order.status = next;
  if (next === "Delivered") {
    order.deliveredAt = new Date();
    order.payment.status = "paid";
    order.paidOut = true;
    await Shop.updateOne({ _id: shop._id }, { $inc: { balance: order.sellerEarning } });
  }
  await order.save();
  res.json({ order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new AppError("Order not found", 404);
  if (order.status !== "Processing") throw new AppError("This order has already shipped and can't be cancelled");
  await restock(order);
  if (order.payment.method === "stripe" && order.payment.status === "paid") {
    await stripe().refunds.create({ payment_intent: order.payment.intentId, amount: Math.round(order.total * 100) });
    order.payment.status = "refunded";
  }
  order.status = "Cancelled";
  await order.save();
  res.json({ order });
});

export const requestRefund = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new AppError("Order not found", 404);
  if (order.status !== "Delivered") throw new AppError("Refunds are only available for delivered orders");
  if (Date.now() - order.deliveredAt > 14 * 86400000) throw new AppError("The 14-day refund window has closed");
  order.status = "Refund requested";
  await order.save();
  res.json({ order });
});

export const resolveRefund = asyncHandler(async (req, res) => {
  const shop = await Shop.findOne({ owner: req.user._id });
  const order = await Order.findOne({ _id: req.params.id, shop: shop._id, status: "Refund requested" });
  if (!order) throw new AppError("No refund request found", 404);
  if (req.body.approve === false) {
    order.status = "Delivered";
    await order.save();
    return res.json({ order });
  }
  if (order.payment.method === "stripe" && order.payment.intentId) {
    await stripe().refunds.create({ payment_intent: order.payment.intentId, amount: Math.round(order.total * 100) });
  }
  if (order.paidOut) await Shop.updateOne({ _id: shop._id }, { $inc: { balance: -order.sellerEarning } });
  await restock(order);
  order.status = "Refunded";
  order.payment.status = "refunded";
  await order.save();
  res.json({ order });
});

async function restock(order) {
  await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty, sold: -i.qty } })));
}
