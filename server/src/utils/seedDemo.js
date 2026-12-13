import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import Shop from "../models/Shop.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";

const PASSWORD = "DemoPass123";
const EMAILS = ["clay.linen@plinth.example", "fern.brass@plinth.example", "demo.buyer@plinth.example"];
const img = (seed) => [{ public_id: `demo-${seed}`, url: `https://picsum.photos/seed/${seed}/800/1000` }];
const round = (n) => Math.round(n * 100) / 100;
const day = 86400000;

await mongoose.connect(process.env.MONGO_URI);
console.log("Database:", mongoose.connection.name);

const existing = await User.find({ email: { $in: EMAILS } });
if (existing.length) {
  if (!process.argv.includes("--reset")) {
    console.log("Demo data already exists. Run with --reset to rebuild it.");
    await mongoose.disconnect();
    process.exit(0);
  }
  const ids = existing.map((u) => u._id);
  const shops = await Shop.find({ owner: { $in: ids } });
  const shopIds = shops.map((s) => s._id);
  await Order.deleteMany({ $or: [{ user: { $in: ids } }, { shop: { $in: shopIds } }] });
  await Product.deleteMany({ shop: { $in: shopIds } });
  await Coupon.deleteMany({ shop: { $in: shopIds } });
  await Shop.deleteMany({ _id: { $in: shopIds } });
  await User.deleteMany({ _id: { $in: ids } });
  console.log("Old demo data removed.");
}

const mk = (name, email, role, extra = {}) =>
  User.create({ name, email, password: PASSWORD, role, verified: true, ...extra });

const sellerA = await mk("Imogen Hart", EMAILS[0], "seller", { phone: "+1 555 0101" });
const sellerB = await mk("Tomas Reyes", EMAILS[1], "seller", { phone: "+1 555 0102" });
const buyer = await mk("Priya Nair", EMAILS[2], "buyer", {
  phone: "+1 555 0103",
  addresses: [{ label: "Home", country: "United States", city: "Portland", line1: "48 Alder Street", zip: "97205" }],
});

const shopA = await Shop.create({
  owner: sellerA._id, name: "Clay & Linen Studio", phone: "+1 555 0101", address: "12 Kiln Lane, Asheville", zip: "28801",
  description: "Stoneware and stonewashed linen, made in a small studio in the Blue Ridge hills. Everything is thrown, cut and stitched by hand.",
  avatar: { public_id: "demo-shopA", url: "https://picsum.photos/seed/clayandlinen/300/300" },
});
const shopB = await Shop.create({
  owner: sellerB._id, name: "Fern & Brass", phone: "+1 555 0102", address: "7 Foundry Row, Providence", zip: "02903",
  description: "Small-batch jewelry cast in recycled brass, plus risograph prints and block-printed cotton goods.",
  avatar: { public_id: "demo-shopB", url: "https://picsum.photos/seed/fernandbrass/300/300" },
});

const P = (shop, name, category, price, original, stock, tags, description, seed, extra = {}) =>
  Product.create({ shop: shop._id, name, category, price, originalPrice: original, stock, tags, description, images: img(seed), ...extra });

const mug = await P(shopA, "Hand-thrown stoneware mug", "Ceramics", 28, 34, 12, ["mug", "stoneware", "coffee"], "Thrown on the wheel and finished in a satin glaze. Holds about 350 ml and is dishwasher safe. Each one varies slightly.", "mug");
const bowl = await P(shopA, "Speckled serving bowl", "Ceramics", 46, null, 8, ["bowl", "serving", "speckled"], "A wide, shallow bowl for salads and pasta. Food-safe glaze, about 26 cm across.", "bowl");
const runner = await P(shopA, "Linen table runner", "Textiles", 39, 45, 15, ["linen", "table", "home"], "Stonewashed European linen, 140 cm long, with hand-stitched hems. It softens with every wash.", "runner");
const candle = await P(shopA, "Cedar and fig soy candle", "Home & Living", 22, null, 30, ["candle", "soy", "cedar"], "Hand-poured soy wax in a reusable ceramic cup. Burns for about 40 hours.", "candle");
const tote = await P(shopB, "Block-printed cotton tote", "Accessories", 24, null, 20, ["tote", "cotton", "block print"], "Printed by hand with carved wooden blocks onto heavy cotton canvas. Long handles fit over a shoulder.", "tote");
const earrings = await P(shopB, "Brass leaf earrings", "Jewelry", 32, null, 10, ["earrings", "brass", "leaf"], "Cast in recycled brass with hypoallergenic hooks. Light enough to wear all day.", "earrings");
const print = await P(shopB, "Botanical riso print, A4", "Prints & Art", 18, null, 25, ["print", "botanical", "art"], "Two-colour risograph print on recycled paper. Unframed, shipped flat.", "botanicalprint");
const notebook = await P(shopB, "Stitch-bound notebook", "Stationery", 15, 18, 40, ["notebook", "paper", "stationery"], "Cotton-thread binding, 96 pages of 120 gsm cream paper that takes ink well.", "notebook");

await P(shopA, "Winter table collection: set of four mugs", "Home & Living", 89, 112, 10, ["set", "mugs", "winter"],
  "Four hand-thrown mugs in our winter glaze. This offer runs for two weeks only.", "wintermugs",
  { isEvent: true, startDate: new Date(Date.now() - day), endDate: new Date(Date.now() + 14 * day) });
await P(shopB, "Midwinter print and tote bundle", "Prints & Art", 38, 48, 15, ["bundle", "print", "tote"],
  "One botanical print and one block-printed tote at a bundle price. Limited run.", "bundle",
  { isEvent: true, startDate: new Date(Date.now() + 2 * day), endDate: new Date(Date.now() + 12 * day) });

for (const s of [shopA, shopB]) {
  await Coupon.create({ code: "WELCOME10", percent: 10, minAmount: 30, maxDiscount: 15, shop: s._id });
}

const address = { name: "Priya Nair", phone: "+1 555 0103", country: "United States", city: "Portland", line1: "48 Alder Street", zip: "97205" };

async function order(shop, lines, status, daysAgo, couponCode) {
  const items = lines.map(([p, qty]) => ({ product: p._id, name: p.name, image: p.images[0].url, price: p.price, qty }));
  const subTotal = round(items.reduce((s, i) => s + i.price * i.qty, 0));
  const discount = couponCode ? round(Math.min(subTotal * 0.1, 15)) : 0;
  const shipping = subTotal - discount >= 75 ? 0 : 5;
  const total = round(subTotal - discount + shipping);
  const platformFee = round(total * 0.1);
  const sellerEarning = round(total - platformFee);
  const delivered = status === "Delivered";
  const created = new Date(Date.now() - daysAgo * day);
  const o = await Order.create({
    user: buyer._id, shop: shop._id, items, shippingAddress: address, subTotal, discount, shipping, total, platformFee, sellerEarning, couponCode,
    payment: { method: "cod", status: delivered ? "paid" : "pending" }, status,
    deliveredAt: delivered ? new Date(created.getTime() + 4 * day) : undefined, paidOut: delivered,
    createdAt: created, updatedAt: created,
  });
  for (const [p, qty] of lines) await Product.updateOne({ _id: p._id }, { $inc: { stock: -qty, sold: qty } });
  if (delivered) await Shop.updateOne({ _id: shop._id }, { $inc: { balance: sellerEarning } });
  return o;
}

const review = async (p, rating, comment, daysAgo) => {
  const doc = await Product.findById(p._id);
  doc.reviews.push({ user: buyer._id, name: buyer.name, rating, comment, createdAt: new Date(Date.now() - daysAgo * day) });
  doc.recalcRatings();
  await doc.save();
};

// Delivered orders (reviewed)
await order(shopA, [[mug, 2], [runner, 1]], "Delivered", 20, "WELCOME10");
await order(shopA, [[bowl, 1]], "Delivered", 14);
await order(shopB, [[earrings, 1], [print, 2]], "Delivered", 18);
await order(shopB, [[tote, 1]], "Delivered", 9);
await Order.updateMany({ user: buyer._id, status: "Delivered" }, { $set: { "items.$[].reviewed": true } });
await review(mug, 5, "Lovely weight in the hand and the glaze is gorgeous. Bought a second one for my sister.", 14);
await review(runner, 5, "Soft, well made and exactly the colour in the photo.", 14);
await review(bowl, 4, "Beautiful bowl. It arrived well packed, just slightly smaller than I pictured.", 8);
await review(earrings, 5, "Light, warm colour and they haven't irritated my ears at all.", 12);
await review(print, 4, "Crisp printing and nice paper. Framed it the day it arrived.", 12);
await review(tote, 5, "Sturdy and the print is so charming. Gets compliments every time.", 3);

// Orders still in progress
await order(shopA, [[candle, 2]], "Shipped", 3);
await order(shopB, [[notebook, 3], [earrings, 1]], "Out for delivery", 2);
await order(shopA, [[mug, 1]], "Processing", 0);

console.log("\nDemo data created.\n");
console.log("Seller 1:", EMAILS[0], "/", PASSWORD, "(Clay & Linen Studio)");
console.log("Seller 2:", EMAILS[1], "/", PASSWORD, "(Fern & Brass)");
console.log("Buyer:   ", EMAILS[2], "/", PASSWORD);
console.log("Coupon:   WELCOME10 (both shops)");
await mongoose.disconnect();
