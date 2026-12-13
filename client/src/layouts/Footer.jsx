import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Logo } from "./Header";

export default function Footer() {
  const [email, setEmail] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to independent maker drops");
    setEmail("");
  };

  return (
    <footer className="mt-24 bg-charcoal text-stone-300">
      <div className="container-x grid gap-10 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-300/90">
            Stay in the loop — join our maker community for curated studio drops, small-batch releases, and seasonal collections.
          </p>
          <form onSubmit={subscribe} className="mt-5 flex max-w-sm gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="w-full rounded border border-stone-700 bg-white px-3 py-2 text-sm text-ink placeholder:text-stone-500 focus:border-stone-300 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded border border-stone-500 bg-charcoal-soft px-4 py-2 text-sm font-medium text-stone-50 transition-colors hover:border-stone-300 hover:bg-stone-800"
            >
              Subscribe
            </button>
          </form>
        </div>

        <div className="md:col-span-2 md:col-start-7">
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-stone-50">Shop</h4>
          <ul className="space-y-2.5 text-sm text-stone-300">
            <li><Link to="/shop" className="hover:text-stone-50">All products</Link></li>
            <li><Link to="/shop?sort=newest" className="hover:text-stone-50">New arrivals</Link></li>
            <li><Link to="/makers" className="hover:text-stone-50">Independent stores</Link></li>
            <li><Link to="/events" className="hover:text-stone-50">Limited-time drops</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-stone-50">Customer Care</h4>
          <ul className="space-y-2.5 text-sm text-stone-300">
            <li><Link to="/account" className="hover:text-stone-50">Track your order</Link></li>
            <li><Link to="/wishlist" className="hover:text-stone-50">Saved items</Link></li>
            <li><Link to="/cart" className="hover:text-stone-50">Shopping bag</Link></li>
            <li><Link to="/inbox" className="hover:text-stone-50">Direct maker support</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-stone-50">Sell on Plinth</h4>
          <ul className="space-y-2.5 text-sm text-stone-300">
            <li><Link to="/sell" className="hover:text-stone-50">Open a shop</Link></li>
            <li><Link to="/seller" className="hover:text-stone-50">Seller dashboard</Link></li>
            <li><Link to="/register" className="hover:text-stone-50">Create an account</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 py-5">
        <div className="container-x flex flex-col items-center justify-between gap-2 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Plinth. All rights reserved.</p>
          <p>Independent stores, one marketplace.</p>
        </div>
      </div>
    </footer>
  );
}