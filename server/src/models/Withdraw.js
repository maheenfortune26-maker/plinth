import mongoose from "mongoose";

const withdrawSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    amount: { type: Number, required: true, min: 1 },
    bank: { holder: String, name: String, account: String },
    status: { type: String, enum: ["Processing", "Succeeded", "Rejected"], default: "Processing" },
  },
  { timestamps: true }
);

export default mongoose.model("Withdraw", withdrawSchema);
