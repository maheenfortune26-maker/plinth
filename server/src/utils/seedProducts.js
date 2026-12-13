import "dotenv/config";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import Product from "../models/Product.js";
import Shop from "../models/Shop.js";
import User from "../models/User.js";

const IMG_DIR = path.resolve(process.env.HOME || ".", "Pictures/plinth");

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_URL ||
    (process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET)
);

if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

async function resolveImage(filename, fallbackUrl) {
  const fullPath = path.join(IMG_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    console.warn(`Missing local file, using fallback: ${filename}`);
    return [{ public_id: filename, url: fallbackUrl }];
  }

  if (hasCloudinary) {
    const res = await cloudinary.uploader.upload(fullPath, {
      folder: "plinth/products",
      public_id: path.parse(filename).name,
      overwrite: true,
    });
    return [{ public_id: res.public_id, url: res.secure_url }];
  }

  const ext = path.extname(filename).slice(1).toLowerCase() || "jpeg";
  const mime = ext === "jpg" ? "jpeg" : ext;
  const base64 = fs.readFileSync(fullPath).toString("base64");
  return [{ public_id: filename, url: `data:image/${mime};base64,${base64}` }];
}

async function getShops() {
  const shops = await Shop.find({ status: "active" });
  if (shops.length > 0) return shops;

  const owner = await User.findOne();
  if (!owner) {
    throw new Error("No User found in database. Create a user or admin first.");
  }

  const created = await Shop.create({
    name: "Plinth Studio",
    owner: owner._id,
    description: "Independent studio goods curated for everyday living.",
    status: "active",
  });
  return [created];
}

await mongoose.connect(process.env.MONGO_URI);

const shops = await getShops();
const pickShop = (idx) => shops[idx % shops.length]._id;

const catalog = [
  // Ceramics
  {
    name: "Fluted Stoneware Pitcher",
    description: "Hand-thrown stoneware pitcher with a raw clay base and matte glaze.",
    category: "Ceramics",
    tags: ["ceramics", "stoneware", "pitcher"],
    originalPrice: 54,
    price: 44,
    stock: 12,
    file: "vase.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Ceramics+Pitcher",
  },
  {
    name: "Carved Rim Dinner Plate Set",
    description: "Set of two wheel-thrown ceramic plates finished in warm oatmeal glaze.",
    category: "Ceramics",
    tags: ["ceramics", "tableware", "plates"],
    originalPrice: 68,
    price: 58,
    stock: 9,
    file: "bowl.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Ceramic+Plates",
  },

  // Textiles
  {
    name: "Woven Waffle Throw Blanket",
    description: "Breathable cotton-linen waffle weave throw with hand-knotted fringe.",
    category: "Textiles",
    tags: ["textiles", "throw", "linen"],
    originalPrice: 85,
    price: 72,
    stock: 15,
    file: "throw-blanket.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Waffle+Throw",
  },
  {
    name: "Natural Flax Napkin Quartet",
    description: "Set of four stonewashed flax linen napkins for daily meals.",
    category: "Textiles",
    tags: ["textiles", "linen", "dining"],
    originalPrice: 40,
    price: 34,
    stock: 20,
    file: "runner.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Flax+Napkins",
  },

  // Prints & Art
  {
    name: "Still Life Archival Art Print",
    description: "Museum-grade giclée print on 310gsm cotton rag paper.",
    category: "Prints & Art",
    tags: ["art", "print", "wall decor"],
    originalPrice: 36,
    price: 28,
    stock: 25,
    file: "art-print.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Art+Print",
  },
  {
    name: "Botanical Ink Study, Unframed",
    description: "Fine-line botanical illustration printed on warm archival paper.",
    category: "Prints & Art",
    tags: ["prints", "botanical", "illustration"],
    originalPrice: 30,
    price: 24,
    stock: 18,
    file: "print.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Botanical+Print",
  },

  // Jewelry
  {
    name: "Sculpted Signet Ring",
    description: "Low-profile band with organic hammered contours for everyday wear.",
    category: "Jewelry",
    tags: ["jewelry", "ring", "everyday"],
    originalPrice: 52,
    price: 42,
    stock: 14,
    file: "gold-ring.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Signet+Ring",
  },
  {
    name: "Organic Drop Studs",
    description: "Lightweight sculptural studs crafted for comfortable all-day wear.",
    category: "Jewelry",
    tags: ["jewelry", "earrings", "studs"],
    originalPrice: 38,
    price: 30,
    stock: 16,
    file: "earrings.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Drop+Studs",
  },

  // Home & Living
  {
    name: "Solid Brass Desk Lamp",
    description: "Compact task lamp with a weighted base and warm ambient glow.",
    category: "Home & Living",
    tags: ["home", "lighting", "lamp"],
    originalPrice: 120,
    price: 98,
    stock: 8,
    file: "brass-lamp.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Brass+Lamp",
  },
  {
    name: "Travertine Catchall Tray",
    description: "Honed natural stone tray for keys, jewelry, or desk essentials.",
    category: "Home & Living",
    tags: ["home", "travertine", "tray"],
    originalPrice: 48,
    price: 38,
    stock: 11,
    file: "candle.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Catchall+Tray",
  },

  // Stationery
  {
    name: "Brass Wax Seal Stamp Kit",
    description: "Engraved brass seal stamp with wooden handle for letters and gifts.",
    category: "Stationery",
    tags: ["stationery", "wax seal", "desk"],
    originalPrice: 28,
    price: 22,
    stock: 30,
    file: "wax-seal.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Wax+Seal",
  },
  {
    name: "Thread-Sewn Grid Notebook",
    description: "Lay-flat dot and grid notebook with acid-free cream pages.",
    category: "Stationery",
    tags: ["stationery", "notebook", "journal"],
    originalPrice: 20,
    price: 16,
    stock: 24,
    file: "notebook.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Grid+Notebook",
  },

  // Bath & Body
  {
    name: "Oatmeal & Vetiver Cold-Process Soap",
    description: "Small-batch bar soap made with colloidal oats, shea butter, and vetiver.",
    category: "Bath & Body",
    tags: ["bath", "soap", "small-batch"],
    originalPrice: 16,
    price: 12,
    stock: 35,
    file: "soap-bar.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Botanical+Soap",
  },
  {
    name: "Cedarwood Botanical Hand Wash",
    description: "Gentle cleansing wash scented with cedarwood, bergamot, and neroli.",
    category: "Bath & Body",
    tags: ["bath", "hand wash", "botanical"],
    originalPrice: 26,
    price: 21,
    stock: 19,
    file: "hand-wash.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Hand+Wash",
  },

  // Accessories
  {
    name: "Vegetable-Tanned Zip Pouch",
    description: "Compact everyday pouch sized for cards, earbuds, and daily essentials.",
    category: "Accessories",
    tags: ["accessories", "pouch", "everyday"],
    originalPrice: 34,
    price: 27,
    stock: 17,
    file: "leather-pouch.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Zip+Pouch",
  },
  {
    name: "Heavy Canvas Everyday Tote",
    description: "Structured canvas carryall with reinforced handles and interior pocket.",
    category: "Accessories",
    tags: ["accessories", "tote", "bag"],
    originalPrice: 32,
    price: 26,
    stock: 22,
    file: "tote.jpeg",
    fallback: "https://placehold.co/800x1000/F4F1EC/1C1917?text=Canvas+Tote",
  },
];

const existingNames = new Set(
  (await Product.find({ name: { $in: catalog.map((p) => p.name) } }, { name: 1 })).map(
    (doc) => doc.name
  )
);

const pending = catalog.filter((p) => !existingNames.has(p.name));

if (pending.length === 0) {
  console.log("All sample products already exist in the database.");
} else {
  const docs = [];
  for (let i = 0; i < pending.length; i++) {
    const { file, fallback, ...rest } = pending[i];
    const images = await resolveImage(file, fallback);
    docs.push({ ...rest, images, shop: pickShop(i) });
    console.log(`Prepared: ${rest.name} (${rest.category})`);
  }
  await Product.insertMany(docs);
  console.log(`Inserted ${docs.length} new products across ${shops.length} shop(s).`);
}

await mongoose.disconnect();