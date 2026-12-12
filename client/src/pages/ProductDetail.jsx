import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, MessageCircle, Minus, Plus } from "lucide-react";
import toast from "react-hot-toast";
import useFetch from "../app/useFetch";
import http, { errMsg } from "../api/http";
import { addItem } from "../features/cartSlice";
import { toggleWish } from "../features/wishlistSlice";
import { money, date } from "../app/format";
import { PageLoader, Stars, Avatar } from "../components/ui";
import ProductCard from "../components/ProductCard";

export default function ProductDetail() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(`/products/${id}`);
  const [idx, setIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const wished = useSelector((s) => s.wishlist.items.some((p) => p._id === id));

  if (loading) return <PageLoader />;
  if (error || !data) return <div className="container-x py-24 text-center"><h1 className="text-3xl font-bold">Product not found</h1><Link to="/shop" className="btn-primary mt-6">Back to shop</Link></div>;

  const { product: p, related } = data;
  const off = p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;

  const add = () => {
    dispatch(addItem({ _id: p._id, name: p.name, price: p.price, image: p.images[0]?.url, stock: p.stock, shopName: p.shop?.name, qty }));
    toast.success("Added to your bag");
  };

  const message = async () => {
    if (!user) return nav("/login", { state: { from: `/product/${id}` } });
    try {
      const { data } = await http.post("/chat/conversations", { shopId: p.shop._id });
      nav("/inbox", { state: { open: data.conversation._id } });
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="container-x py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-lg bg-stone-100">
            {p.images[idx] && <img src={p.images[idx].url} alt={p.name} className="h-full w-full object-cover" />}
          </div>
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {p.images.map((im, i) => (
                <button key={im.public_id || i} onClick={() => setIdx(i)} aria-label={`Show image ${i + 1}`} className={`h-20 w-20 shrink-0 overflow-hidden rounded border-2 ${i === idx ? "border-moss" : "border-transparent"}`}>
                  <img src={im.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Link to={`/shop?category=${encodeURIComponent(p.category)}`} className="text-sm text-stone-500 hover:text-moss">{p.category}</Link>
          <h1 className="mt-1 text-4xl font-bold">{p.name}</h1>
          <div className="mt-3"><Stars value={p.ratings} count={p.reviews.length} size={16} /></div>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">{money(p.price)}</span>
            {off > 0 && <><span className="text-stone-500 line-through">{money(p.originalPrice)}</span><span className="badge bg-moss-tint text-moss-dark">{off}% off</span></>}
          </div>
          {p.isEvent && <p className="mt-3 rounded bg-moss-tint px-3 py-2 text-sm text-moss-dark">Event price runs until {date(p.endDate)}.</p>}
          <p className="mt-6 whitespace-pre-line leading-relaxed text-stone-700">{p.description}</p>

          <p className={`mt-6 text-sm ${p.stock > 0 && p.stock <= 5 ? "text-amber-700" : "text-stone-500"}`}>{p.stock === 0 ? "Sold out" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock"}</p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded border border-stone-300">
              <button className="p-3 disabled:opacity-40" disabled={qty <= 1} onClick={() => setQty(qty - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
              <span className="w-8 text-center text-sm" aria-live="polite">{qty}</span>
              <button className="p-3 disabled:opacity-40" disabled={qty >= p.stock} onClick={() => setQty(qty + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
            </div>
            <button className="btn-primary flex-1 py-3" disabled={p.stock === 0} onClick={add}>Add to bag</button>
            <button className="btn-outline p-3" onClick={() => dispatch(toggleWish(p))} aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}><Heart size={18} className={wished ? "fill-red-500 text-red-500" : ""} /></button>
          </div>

          <div className="mt-8 flex items-center gap-4 rounded-lg border border-stone-200 p-4">
            <Avatar src={p.shop?.avatar?.url} name={p.shop?.name} size={48} />
            <div className="min-w-0 flex-1">
              <Link to={`/makers/${p.shop?._id}`} className="font-semibold hover:text-moss">{p.shop?.name}</Link>
              <p className="text-sm text-stone-500">On Plinth since {date(p.shop?.createdAt)}</p>
            </div>
            <button className="btn-outline" onClick={message}><MessageCircle size={16} />Message</button>
          </div>
        </div>
      </div>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-2xl font-bold">Reviews</h2>
        {p.reviews.length === 0 ? (
          <p className="mt-3 text-stone-500">No reviews yet. Buyers can review this item once it has been delivered.</p>
        ) : (
          <ul className="mt-5 divide-y divide-stone-200">
            {[...p.reviews].reverse().map((r) => (
              <li key={r._id} className="flex gap-4 py-5">
                <Avatar src={r.avatar} name={r.name} size={40} />
                <div>
                  <div className="flex items-center gap-3"><span className="font-semibold">{r.name}</span><span className="text-xs text-stone-500">{date(r.createdAt)}</span></div>
                  <Stars value={r.rating} size={13} />
                  {r.comment && <p className="mt-2 text-stone-700">{r.comment}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold">More in {p.category}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{related.map((r) => <ProductCard key={r._id} product={{ ...r, shop: p.shop }} />)}</div>
        </section>
      )}
    </div>
  );
}
