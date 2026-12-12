import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: String,
    avatar: String,
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Product name is required"], trim: true },
    description: { type: String, required: [true, "Description is required"] },
    category: { type: String, required: [true, "Pick a category"] },
    tags: [String],
    originalPrice: { type: Number, min: 0 },
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    stock: { type: Number, required: [true, "Stock is required"], min: 0 },
    images: [{ public_id: String, url: String }],
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true, index: true },
    sold: { type: Number, default: 0 },
    reviews: [reviewSchema],
    ratings: { type: Number, default: 0 },
    isEvent: { type: Boolean, default: false },
    startDate: Date,
    endDate: Date,
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", tags: "text" });

productSchema.methods.recalcRatings = function () {
  const n = this.reviews.length;
  this.ratings = n ? Number((this.reviews.reduce((s, r) => s + r.rating, 0) / n).toFixed(1)) : 0;
};

export default mongoose.model("Product", productSchema);
