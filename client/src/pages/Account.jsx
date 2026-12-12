import { useState } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import http, { errMsg } from "../api/http";
import useFetch from "../app/useFetch";
import { setUser } from "../features/authSlice";
import { Avatar, Empty, Field, Modal, PageLoader, Spinner, StatusBadge } from "../components/ui";
import { date, money } from "../app/format";

function Orders() {
  const { data, loading, reload } = useFetch("/orders/mine");
  const [review, setReview] = useState(null);
  const [form, setForm] = useState({ rating: 5, comment: "" });
  const [busy, setBusy] = useState(false);

  const act = async (fn, ok) => {
    try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await http.post(`/products/${review.item.product}/reviews`, { ...form, orderId: review.order._id });
      toast.success("Thanks for the review");
      setReview(null); setForm({ rating: 5, comment: "" }); reload();
    } catch (e) { toast.error(errMsg(e)); }
    setBusy(false);
  };

  if (loading) return <PageLoader />;
  if (!data.orders.length) return <Empty title="No orders yet" hint="When you place an order it will appear here with live status." />;

  return (
    <>
      <ul className="space-y-5">
        {data.orders.map((o) => (
          <li key={o._id} className="rounded-lg border border-stone-200">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50 px-5 py-3 text-sm">
              <div><span className="font-semibold">{o.shop?.name}</span><span className="ml-3 text-stone-500">{date(o.createdAt)} · #{o._id.slice(-6).toUpperCase()}</span></div>
              <div className="flex items-center gap-3"><StatusBadge status={o.status} /><span className="font-semibold">{money(o.total)}</span></div>
            </div>
            <ul className="divide-y divide-stone-100 px-5">
              {o.items.map((i) => (
                <li key={i._id} className="flex items-center gap-4 py-4">
                  <img src={i.image} alt="" className="h-14 w-14 rounded bg-stone-100 object-cover" />
                  <div className="min-w-0 flex-1"><p className="truncate font-medium">{i.name}</p><p className="text-sm text-stone-500">{i.qty} × {money(i.price)}</p></div>
                  {o.status === "Delivered" && !i.reviewed && <button className="btn-outline" onClick={() => setReview({ order: o, item: i })}>Write a review</button>}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 px-5 py-3 text-sm text-stone-500">
              <span>{o.payment.method === "cod" ? "Cash on delivery" : "Paid by card"}{o.payment.status === "refunded" && " · refunded"}</span>
              <div className="flex gap-2">
                {o.status === "Processing" && <button className="btn-danger" onClick={() => confirm("Cancel this order?") && act(() => http.put(`/orders/${o._id}/cancel`), "Order cancelled")}>Cancel order</button>}
                {o.status === "Delivered" && <button className="btn-outline" onClick={() => act(() => http.put(`/orders/${o._id}/refund-request`), "Refund requested")}>Request refund</button>}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Modal open={!!review} onClose={() => setReview(null)} title={review ? `Review ${review.item.name}` : ""}>
        <form onSubmit={submitReview} className="space-y-4">
          <Field label="Rating">
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} role="radio" aria-checked={form.rating === n} onClick={() => setForm({ ...form, rating: n })} className={`h-10 w-10 rounded border text-sm font-medium ${form.rating >= n ? "border-moss bg-moss text-white" : "border-stone-300"}`}>{n}</button>
              ))}
            </div>
          </Field>
          <Field label="Your review"><textarea className="input min-h-28" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="What did you like? What would you tell another buyer?" /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : "Post review"}</button>
        </form>
      </Modal>
    </>
  );
}

function Profile() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [f, setF] = useState({ name: user.name, email: user.email, phone: user.phone || "", currentPassword: "" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ oldPassword: "", newPassword: "" });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append("avatar", file);
      const { data } = await http.put("/auth/profile", fd);
      dispatch(setUser({ user: data.user }));
      setF({ ...f, currentPassword: "" });
      toast.success("Profile saved");
    } catch (e) { toast.error(errMsg(e)); }
    setBusy(false);
  };

  const changePw = async (e) => {
    e.preventDefault();
    try { await http.put("/auth/password", pw); setPw({ oldPassword: "", newPassword: "" }); toast.success("Password updated"); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="max-w-xl space-y-12">
      <form onSubmit={save} className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar src={file ? URL.createObjectURL(file) : user.avatar?.url} name={user.name} size={64} />
          <label className="btn-outline cursor-pointer">Change photo<input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files[0])} /></label>
        </div>
        <Field label="Full name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
        <Field label="Email"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></Field>
        <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Current password" hint="Required to save changes."><input className="input" type="password" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} required /></Field>
        <button className="btn-primary" disabled={busy}>{busy ? <Spinner /> : "Save changes"}</button>
      </form>
      <form onSubmit={changePw} className="space-y-4 border-t border-stone-200 pt-10">
        <h2 className="text-xl font-semibold">Change password</h2>
        <Field label="Current password"><input className="input" type="password" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} required /></Field>
        <Field label="New password" hint="At least 8 characters."><input className="input" type="password" minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></Field>
        <button className="btn-outline">Update password</button>
      </form>
    </div>
  );
}

function Addresses() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [f, setF] = useState({ label: "Home", country: "", city: "", line1: "", zip: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try { const { data } = await http.post("/auth/addresses", f); dispatch(setUser({ user: data.user })); setF({ label: "Home", country: "", city: "", line1: "", zip: "" }); toast.success("Address saved"); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const del = async (id) => {
    try { const { data } = await http.delete(`/auth/addresses/${id}`); dispatch(setUser({ user: data.user })); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <h2 className="mb-4 text-xl font-semibold">Saved addresses</h2>
        {user.addresses?.length ? (
          <ul className="space-y-3">
            {user.addresses.map((a) => (
              <li key={a._id} className="flex items-start justify-between rounded-lg border border-stone-200 p-4">
                <div className="text-sm"><p className="font-semibold">{a.label}</p><p>{a.line1}</p><p className="text-stone-500">{a.city}, {a.country} {a.zip}</p></div>
                <button className="text-sm text-red-700 hover:underline" onClick={() => del(a._id)}>Remove</button>
              </li>
            ))}
          </ul>
        ) : <Empty title="No saved addresses" hint="Add one and it's a single tap at checkout." />}
      </div>
      <form onSubmit={add} className="space-y-4">
        <h2 className="text-xl font-semibold">Add an address</h2>
        <Field label="Label"><input className="input" value={f.label} onChange={set("label")} /></Field>
        <Field label="Address"><input className="input" value={f.line1} onChange={set("line1")} required /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="City"><input className="input" value={f.city} onChange={set("city")} required /></Field>
          <Field label="ZIP / postcode"><input className="input" value={f.zip} onChange={set("zip")} required /></Field>
        </div>
        <Field label="Country"><input className="input" value={f.country} onChange={set("country")} required /></Field>
        <button className="btn-primary">Save address</button>
      </form>
    </div>
  );
}

export default function Account() {
  const tab = ({ isActive }) => `border-b-2 px-1 pb-3 text-sm font-medium ${isActive ? "border-moss text-moss" : "border-transparent text-stone-500 hover:text-ink"}`;
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">My account</h1>
      <nav className="mt-6 flex gap-6 border-b border-stone-200" aria-label="Account sections">
        <NavLink to="/account/orders" className={tab}>Orders</NavLink>
        <NavLink to="/account/profile" className={tab}>Profile</NavLink>
        <NavLink to="/account/addresses" className={tab}>Addresses</NavLink>
      </nav>
      <div className="mt-8">
        <Routes>
          <Route index element={<Navigate to="orders" replace />} />
          <Route path="orders" element={<Orders />} />
          <Route path="profile" element={<Profile />} />
          <Route path="addresses" element={<Addresses />} />
        </Routes>
      </div>
    </div>
  );
}
