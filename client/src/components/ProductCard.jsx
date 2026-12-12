import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toggleWish } from "../features/wishlistSlice";
import { money } from "../app/format";
import { Stars } from "./ui";

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const wished = useSelector((s) => s.wishlist.items.some((p) => p._id === product._id));
  const img = product.images?.[0]?.url;
  const off = product.originalPrice > product.price ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <article className="group relative">
      <Link to={`/product/${product._id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-stone-100">
          {img ? (
            <img src={img} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-4xl text-stone-300">{product.name[0]}</div>
          )}
          {off > 0 && <span className="badge absolute left-3 top-3 bg-white text-moss-dark">{off}% off</span>}
          {product.stock === 0 && <span className="badge absolute left-3 top-3 bg-ink text-white">Sold out</span>}
        </div>
        <h3 className="mt-3 line-clamp-1 text-[15px] font-semibold">{product.name}</h3>
        <p className="line-clamp-1 text-sm text-stone-500">{product.shop?.name}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-semibold">{money(product.price)}</span>
          {off > 0 && <span className="text-sm text-stone-500 line-through">{money(product.originalPrice)}</span>}
        </div>
        {product.reviews?.length > 0 && <div className="mt-1"><Stars value={product.ratings} count={product.reviews.length} size={12} /></div>}
      </Link>
      <button
        onClick={() => dispatch(toggleWish(product))}
        aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
        aria-pressed={wished}
        className="absolute right-3 top-3 rounded-full bg-white/95 p-2 shadow-sm hover:bg-white"
      >
        <Heart size={16} className={wished ? "fill-red-500 text-red-500" : "text-ink"} />
      </button>
    </article>
  );
}
