import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, ShoppingBag, Heart, Menu, X, MessageCircle, LogOut, User as UserIcon, LayoutDashboard } from "lucide-react";
import toast from "react-hot-toast";
import http from "../api/http";
import { clearUser } from "../features/authSlice";
import { money } from "../app/format";
import { Avatar } from "../components/ui";

export const Logo = ({ className = "" }) => (
  <Link to="/" className={`flex items-center gap-2 ${className}`} aria-label="Plinth home">
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#2F5D4E" /><path d="M9 23V9h8a5 5 0 0 1 0 10h-3v4z" fill="#fff" /></svg>
    <span className="font-display text-xl font-bold tracking-tight">Plinth</span>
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
    const t = setTimeout(() => http.get("/products/suggest", { params: { q } }).then((r) => setResults(r.data.products)).catch(() => {}), 250);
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
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder="Search for something handmade" className="input rounded-full bg-stone-100 pl-9 border-transparent" aria-label="Search products" />
      </form>
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto rounded-lg border border-stone-200 bg-white p-1 shadow-lg">
          {results.map((p) => (
            <li key={p._id}>
              <Link to={`/product/${p._id}`} onClick={() => { setOpen(false); setQ(""); onDone?.(); }} className="flex items-center gap-3 rounded p-2 hover:bg-stone-100">
                <img src={p.images?.[0]?.url} alt="" className="h-10 w-10 rounded object-cover bg-stone-100" />
                <span className="flex-1 truncate text-sm">{p.name}</span>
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

  const link = ({ isActive }) => `text-sm font-medium ${isActive ? "text-moss" : "text-stone-700 hover:text-ink"}`;
  const dash = user?.role === "admin" ? "/admin" : "/seller";

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-6">
        <button className="md:hidden -ml-2 p-2" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={22} /></button>
        <Logo />
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          <NavLink to="/shop" className={link}>Shop</NavLink>
          <NavLink to="/events" className={link}>Events</NavLink>
          <NavLink to="/makers" className={link}>Makers</NavLink>
        </nav>
        <div className="mx-auto hidden w-full max-w-md md:block"><SearchBox /></div>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link to="/wishlist" className="relative rounded-full p-2 hover:bg-stone-100" aria-label={`Wishlist, ${wishCount} saved`}>
            <Heart size={20} />
            {wishCount > 0 && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-moss" />}
          </Link>
          <Link to="/cart" className="relative rounded-full p-2 hover:bg-stone-100" aria-label={`Bag, ${cartCount} items`}>
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-moss px-1 text-[10px] font-semibold text-white">{cartCount}</span>}
          </Link>
          {user ? (
            <div ref={acctRef} className="relative">
              <button onClick={() => setAcct((v) => !v)} className="ml-1 rounded-full" aria-label="Account menu" aria-expanded={acct}><Avatar src={user.avatar?.url} name={user.name} size={32} /></button>
              {acct && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-stone-200 bg-white p-1 shadow-lg">
                  <p className="truncate px-3 py-2 text-sm font-medium">{user.name}<span className="block truncate text-xs font-normal text-stone-500">{user.email}</span></p>
                  {user.role !== "buyer" && <Link onClick={() => setAcct(false)} to={dash} className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-stone-100"><LayoutDashboard size={16} />{user.role === "admin" ? "Admin panel" : "Seller dashboard"}</Link>}
                  {user.role !== "admin" && <Link onClick={() => setAcct(false)} to="/account" className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-stone-100"><UserIcon size={16} />My account</Link>}
                  <Link onClick={() => setAcct(false)} to="/inbox" className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-stone-100"><MessageCircle size={16} />Messages</Link>
                  <button onClick={logout} className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-red-700 hover:bg-red-50"><LogOut size={16} />Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-primary ml-2 hidden sm:inline-flex">Sign in</Link>
          )}
        </div>
      </div>

      {menu && (
        <div className="fixed inset-0 z-50 bg-white p-4 md:hidden">
          <div className="mb-6 flex items-center justify-between"><Logo /><button onClick={() => setMenu(false)} aria-label="Close menu" className="p-2"><X size={22} /></button></div>
          <SearchBox onDone={() => setMenu(false)} />
          <nav className="mt-6 flex flex-col gap-1 font-display text-2xl font-semibold">
            {[["/shop", "Shop"], ["/events", "Events"], ["/makers", "Makers"], ["/wishlist", "Wishlist"], ...(user ? [] : [["/login", "Sign in"], ["/register", "Create account"]])].map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setMenu(false)} className="rounded px-2 py-3 hover:bg-stone-100">{label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
