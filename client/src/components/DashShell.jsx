import { NavLink, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import http from "../api/http";
import { clearUser } from "../features/authSlice";
import { Logo } from "../layouts/Header";
import { Avatar } from "./ui";

export default function DashShell({ links, title, children }) {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const cls = ({ isActive }) => `flex items-center gap-3 rounded px-3 py-2 text-sm font-medium ${isActive ? "bg-moss-tint text-moss-dark" : "text-stone-700 hover:bg-stone-100"}`;

  const logout = async () => { await http.post("/auth/logout"); dispatch(clearUser()); toast.success("Signed out"); nav("/"); };

  return (
    <div className="min-h-screen bg-stone-50 md:grid md:grid-cols-[230px_1fr]">
      <aside className="border-b border-stone-200 bg-white p-4 md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between md:block">
          <Logo />
          <p className="hidden pt-1 text-xs text-stone-500 md:block">{title}</p>
        </div>
        <nav className="mt-4 flex gap-1 overflow-x-auto md:mt-6 md:flex-col" aria-label={title}>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={cls}><Icon size={17} />{label}</NavLink>
          ))}
        </nav>
        <div className="mt-6 hidden items-center gap-2 border-t border-stone-200 pt-4 md:flex">
          <Avatar src={user.avatar?.url} name={user.name} size={32} />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user.name}</p><button onClick={logout} className="text-xs text-stone-500 hover:text-red-700">Sign out</button></div>
        </div>
        <Link to="/" className="mt-3 hidden text-xs text-stone-500 hover:text-moss md:block">View storefront</Link>
      </aside>
      <div className="min-w-0 p-5 md:p-8">{children}</div>
    </div>
  );
}

export const Stat = ({ label, value, hint }) => (
  <div className="rounded-lg border border-stone-200 bg-white p-5">
    <p className="text-sm text-stone-500">{label}</p>
    <p className="mt-1 font-display text-3xl font-bold">{value}</p>
    {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
  </div>
);

export const PageHead = ({ title, children }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">{title}</h1><div className="flex gap-2">{children}</div></div>
);
