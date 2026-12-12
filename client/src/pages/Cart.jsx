import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Minus, Plus, Trash2 } from "lucide-react";
import { removeItem, setQty } from "../features/cartSlice";
import { Empty } from "../components/ui";
import { money } from "../app/format";

export default function Cart() {
  const items = useSelector((s) => s.cart.items);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const subTotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  if (!items.length)
    return <div className="container-x py-16"><Empty title="Your bag is empty" hint="Items you add will wait here." action={<Link to="/shop" className="btn-primary">Start shopping</Link>} /></div>;

  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Your bag</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <ul className="divide-y divide-stone-200 border-y border-stone-200">
          {items.map((i) => (
            <li key={i._id} className="flex gap-4 py-5">
              <Link to={`/product/${i._id}`}><img src={i.image} alt="" className="h-24 w-24 rounded bg-stone-100 object-cover" /></Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div className="min-w-0"><Link to={`/product/${i._id}`} className="line-clamp-1 font-semibold hover:text-moss">{i.name}</Link><p className="text-sm text-stone-500">{i.shopName}</p></div>
                  <p className="font-semibold">{money(i.price * i.qty)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded border border-stone-300">
                    <button className="p-2 disabled:opacity-40" disabled={i.qty <= 1} onClick={() => dispatch(setQty({ id: i._id, qty: i.qty - 1 }))} aria-label="Decrease quantity"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm">{i.qty}</span>
                    <button className="p-2 disabled:opacity-40" disabled={i.qty >= i.stock} onClick={() => dispatch(setQty({ id: i._id, qty: i.qty + 1 }))} aria-label="Increase quantity"><Plus size={14} /></button>
                  </div>
                  <button className="flex items-center gap-1 text-sm text-stone-500 hover:text-red-700" onClick={() => dispatch(removeItem(i._id))}><Trash2 size={14} />Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-lg bg-stone-50 p-6">
          <h2 className="text-lg font-semibold">Summary</h2>
          <div className="mt-4 flex justify-between text-sm"><span>Subtotal</span><span>{money(subTotal)}</span></div>
          <p className="mt-2 text-xs text-stone-500">Shipping and coupon codes are applied at checkout. Orders from different shops ship separately.</p>
          <button className="btn-primary mt-6 w-full py-3" onClick={() => nav(user ? "/checkout" : "/login", { state: { from: "/checkout" } })}>Go to checkout</button>
        </aside>
      </div>
    </div>
  );
}
