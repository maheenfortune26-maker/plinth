import { Link } from "react-router-dom";
import { Logo } from "./Header";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-stone-200 bg-stone-50">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-700">A marketplace for independent stores selling home goods, stationery, jewelry and accessories. Every order goes straight to the store you bought from.</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Buy</h4>
          <ul className="space-y-2 text-sm text-stone-700">
            <li><Link to="/shop" className="hover:text-moss">All products</Link></li>
            <li><Link to="/events" className="hover:text-moss">Seasonal events</Link></li>
            <li><Link to="/makers" className="hover:text-moss">Browse stores</Link></li>
            <li><Link to="/account" className="hover:text-moss">Track an order</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Sell</h4>
          <ul className="space-y-2 text-sm text-stone-700">
            <li><Link to="/sell" className="hover:text-moss">Open a shop</Link></li>
            <li><Link to="/seller" className="hover:text-moss">Seller dashboard</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-200 py-5 text-center text-xs text-stone-500">© {new Date().getFullYear()} Plinth. Built as a portfolio project.</div>
    </footer>
  );
}
