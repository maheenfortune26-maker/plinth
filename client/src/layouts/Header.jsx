import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, ShoppingBag, Heart, Menu, X, MessageCircle, LogOut, User as UserIcon, LayoutDashboard } from "lucide-react";
import toast from "react-hot-toast";
import http from "../api/http";
import { clearUser } from "../features/authSlice";
import { money } from "../app/format";
import { Avatar } from "../components/ui";

export const Logo = ({ inverted = false, className = "" }) => (
  <Link to="/" className={`flex items-center gap-2.5 ${className}`} aria-label="Plinth home">
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill={inverted ? "#FAF8F5" : "#1C1917"} />
      <path d="M9 23V9h8a5 5 0 0 1 0 10h-3v4z" fill={inverted ? "#1C1917" : "#FAF8F5"} />
    </svg>
    <span className={`font-display text-2xl font-bold tracking-tight ${inverted ? "text-stone-50" : "text-ink"}`}>
      Plinth
    </span>
  </Link>
);

function SearchBox({ onDone }) {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const box = useRef();

  useEffect(() => {
    if (q.trim().length < 2) return setResults([]);
    const t = setTimeout(
      () =>
        http
          .get("/products/suggest", { params: { q } })
          .then((r) => setResults(r.data.products))
          .catch(() => {}),
      250
    );
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const close = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    nav(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
    onDone?.();
  };

  return (
    <div ref={box} className="relative w-full">
      <form onSubmit={submit} role="search">
        <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products, stores, materials, or craft..."
          className="w-full rounded-full border border-stone-200 bg-stone-100/80 py-2 pl-9 pr-4 text-sm text-ink placeholder:text-stone-500 transition-colors focus:border-charcoal focus:bg-white focus:outline-none"
          aria-label="Search products"
        />
      </form>
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto rounded-lg border border-stone-200 bg-white p-1.5 shadow-xl">
          {results.map((p) => (
            <li key={p._id}>
              <Link
                to={`/product/${p._id}`}
                onClick={() => {
                  setOpen(false);
                  setQ("");
                  onDone?.();
                }}
                className="flex items-center gap-3 rounded p-2 hover:bg-stone-100"
              >
                <img src={p.images?.[0]?.url} alt="" className="h-10 w-10 rounded object-cover bg-stone-100" />
                <span className="flex-1 truncate text-sm font-medium text-ink">{p.name}</span>
                <span className="text-sm text-stone-500">{money(p.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Header() {
  const { user } = useSelector((s) => s.auth);
  const cartCount = useSelector((s) => s.cart.items.reduce((n, i) => n + i.qty, 0));
  const wishCount = useSelector((s) => s.wishlist.items.length);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const [acct, setAcct] = useState(false);
  const acctRef = useRef();

  useEffect(() => {
    const close = (e) => !acctRef.current?.contains(e.target) && setAcct(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = async () => {
    await http.post("/auth/logout");
    dispatch(clearUser());
    setAcct(false);
    toast.success("Signed out");
    nav("/");
  };

  const navLink = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition-colors ${
      isActive
        ? "text-ink after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-charcoal"
        : "text-stone-700 hover:text-ink"
    }`;

  const dash = user?.role === "admin" ? "/admin" : "/seller";

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-stone-50/95 backdrop-blur">
      {/* Top Announcement Strip */}
      <div className="bg-charcoal px-4 py-2 text-center text-xs tracking-wide text-stone-200">
        <div className="container-x flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>Free shipping on orders over $75</span>
          <span className="text-stone-500">•</span>
          <span className="hidden sm:inline">Support independent makers & small studios</span>
          <span className="hidden text-stone-500 sm:inline">•</span>
          <Link to="/sell" className="font-medium text-stone-50 underline underline-offset-4 hover:text-stone-300">
            Sell on Plinth
          </Link>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="container-x flex h-16 items-center gap-6">
        <button className="-ml-2 p-2 text-ink md:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
          <Menu size={22} />
        </button>

        <Logo />

        <div className="mx-auto hidden w-full max-w-lg md:block">
          <SearchBox />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <div ref={acctRef} className="relative">
              <button
                onClick={() => setAcct((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1 pl-1 pr-2.5 text-xs font-medium text-ink hover:border-stone-300"
                aria-label="Account menu"
                aria-expanded={acct}
              >
                <Avatar src={user.avatar?.url} name={user.name} size={28} />
                <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
              </button>
              {acct && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-stone-200 bg-white p-1.5 shadow-xl">
                  <p className="truncate border-b border-stone-100 px-3 py-2 text-sm font-medium text-ink">
                    {user.name}
                    <span className="block truncate text-xs font-normal text-stone-500">{user.email}</span>
                  </p>
                  {user.role !== "buyer" && (
                    <Link
                      onClick={() => setAcct(false)}
                      to={dash}
                      className="mt-1 flex items-center gap-2 rounded px-3 py-2 text-sm text-ink hover:bg-stone-100"
                    >
                      <LayoutDashboard size={16} />
                      {user.role === "admin" ? "Admin panel" : "Seller dashboard"}
                    </Link>
                  )}
                  {user.role !== "admin" && (
                    <Link
                      onClick={() => setAcct(false)}
                      to="/account"
                      className="flex items-center gap-2 rounded px-3 py-2 text-sm text-ink hover:bg-stone-100"
                    >
                      <UserIcon size={16} />
                      My account
                    </Link>
                  )}
                  <Link
                    onClick={() => setAcct(false)}
                    to="/inbox"
                    className="flex items-center gap-2 rounded px-3 py-2 text-sm text-ink hover:bg-stone-100"
                  >
                    <MessageCircle size={16} />
                    Messages
                  </Link>
                  <button
                    onClick={logout}
                    className="mt-1 flex w-full items-center gap-2 rounded border-t border-stone-100 px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hidden items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium text-stone-700 hover:text-ink sm:inline-flex">
              <UserIcon size={18} />
              <span>Account</span>
            </Link>
          )}

          <Link to="/wishlist" className="relative rounded-full p-2 text-ink hover:bg-stone-200/60" aria-label={`Wishlist, ${wishCount} saved`}>
            <Heart size={20} />
            {wishCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-charcoal px-1 text-[10px] font-semibold text-stone-50">
                {wishCount}
              </span>
            )}
          </Link>

          <Link to="/cart" className="relative rounded-full p-2 text-ink hover:bg-stone-200/60" aria-label={`Bag, ${cartCount} items`}>
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-charcoal px-1 text-[10px] font-semibold text-stone-50">
                {cartCount}
              </span>
            )}
          </Link>

          <Link to="/sell" className="btn-outline ml-1 hidden py-1.5 text-xs lg:inline-flex">
            Sell on Plinth
          </Link>
        </div>
      </div>

      {/* Sub-Navigation Bar */}
      <nav className="hidden border-t border-stone-200/80 bg-stone-50 md:block" aria-label="Main">
        <div className="container-x flex h-11 items-center gap-7">
          <NavLink to="/" end className={navLink}>Home</NavLink>
          <NavLink to="/shop" className={navLink}>Shop All</NavLink>
          <NavLink to="/makers" className={navLink}>Independent Stores</NavLink>
          <NavLink to="/shop?sort=newest" className={navLink}>New Arrivals</NavLink>
          <NavLink to="/events" className={navLink}>Events</NavLink>
          <NavLink to="/sell" className={navLink}>Open a Shop</NavLink>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menu && (
        <div className="fixed inset-0 z-50 bg-stone-50 p-4 md:hidden">
          <div className="mb-6 flex items-center justify-between">
            <Logo />
            <button onClick={() => setMenu(false)} aria-label="Close menu" className="p-2 text-ink">
              <X size={22} />
            </button>
          </div>
          <SearchBox onDone={() => setMenu(false)} />
          <nav className="mt-6 flex flex-col gap-1 font-display text-2xl font-semibold">
            {[
              ["/", "Home"],
              ["/shop", "Shop All"],
              ["/makers", "Independent Stores"],
              ["/events", "Events"],
              ["/wishlist", "Wishlist"],
              ["/sell", "Sell on Plinth"],
              ...(user
                ? []
                : [
                    ["/login", "Sign in"],
                    ["/register", "Create account"],
                  ]),
            ].map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setMenu(false)} className="rounded px-2 py-3 text-ink hover:bg-stone-200/60">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}