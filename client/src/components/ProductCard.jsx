import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { toggleWish } from "../features/wishlistSlice";
import { addToCart } from "../features/cartSlice";
import { money } from "../app/format";
import { Stars } from "./ui";

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const wished = useSelector((s) => s.wishlist.items.some((p) => p._id === product._id));
  const img = product.images?.[0]?.url;
  const off =
    product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;
  const soldOut = product.stock === 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (soldOut) return;
    dispatch(addToCart({ product, qty: 1 }));
    toast.success(`Added ${product.name} to bag`);
  };

  return (
    <article className="group relative flex flex-col justify-between rounded-xl border border-stone-200/90 bg-white p-2.5 transition-colors hover:border-stone-300">
      <div>
        <Link to={`/product/${product._id}`} className="block">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-stone-100">
            {img ? (
              <img
                src={img}
                alt={product.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-display text-4xl text-stone-300">
                {product.name[0]}
              </div>
            )}
            {off > 0 && !soldOut && (
              <span className="badge absolute left-2.5 top-2.5 bg-charcoal text-stone-50">
                {off}% off
              </span>
            )}
            {soldOut && (
              <span className="badge absolute left-2.5 top-2.5 bg-stone-800 text-stone-50">
                Sold out
              </span>
            )}
          </div>

          <div className="px-0.5 pt-3">
            <h3 className="line-clamp-1 font-sans text-sm font-semibold text-ink">
              {product.name}
            </h3>
            <p className="mt-0.5 line-clamp-1 text-xs text-stone-500">
              by {product.shop?.name}
            </p>
            {product.reviews?.length > 0 && (
              <div className="mt-1">
                <Stars value={product.ratings} count={product.reviews.length} size={12} />
              </div>
            )}
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-sm font-semibold text-ink">{money(product.price)}</span>
              {off > 0 && (
                <span className="text-xs text-stone-500 line-through">
                  {money(product.originalPrice)}
                </span>
              )}
            </div>
          </div>
        </Link>

        <button
          onClick={() => dispatch(toggleWish(product))}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={wished}
          className="absolute right-4 top-4 rounded-full bg-white/95 p-2 shadow-sm transition-colors hover:bg-white"
        >
          <Heart size={15} className={wished ? "fill-red-500 text-red-500" : "text-ink"} />
        </button>
      </div>

      <div className="mt-3 px-0.5 pb-0.5">
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="btn-card-outline disabled:cursor-not-allowed disabled:border-stone-200 disabled:text-stone-400 disabled:hover:bg-transparent"
        >
          {soldOut ? "Sold Out" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}