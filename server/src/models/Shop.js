import mongoose from "mongoose";

const shopSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: [true, "Shop name is required"], unique: true, trim: true },
    description: { type: String, default: "" },
    phone: String,
    address: String,
    zip: String,
    avatar: { public_id: String, url: String },
    balance: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Shop", shopSchema);
