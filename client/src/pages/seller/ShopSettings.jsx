import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import http, { errMsg } from "../../api/http";
import { setShop } from "../../features/authSlice";
import { Avatar, Field, Spinner } from "../../components/ui";
import { PageHead } from "../../components/DashShell";

export default function ShopSettings() {
  const shop = useSelector((s) => s.auth.shop);
  const dispatch = useDispatch();
  const [f, setF] = useState({ name: shop.name, description: shop.description || "", phone: shop.phone || "", address: shop.address || "", zip: shop.zip || "" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append("avatar", file);
      const { data } = await http.put("/seller/shop", fd);
      dispatch(setShop(data.shop));
      toast.success("Shop updated");
    } catch (e) { toast.error(errMsg(e)); }
    setBusy(false);
  };

  return (
    <>
      <PageHead title="Shop settings" />
      <form onSubmit={save} className="max-w-xl space-y-4 rounded-lg border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <Avatar src={file ? URL.createObjectURL(file) : shop.avatar?.url} name={shop.name} size={64} />
          <label className="btn-outline cursor-pointer">Change logo<input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files[0])} /></label>
        </div>
        <Field label="Shop name"><input className="input" value={f.name} onChange={set("name")} required /></Field>
        <Field label="About your shop"><textarea className="input min-h-28" value={f.description} onChange={set("description")} placeholder="Tell buyers who you are and how you make things." /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Phone"><input className="input" value={f.phone} onChange={set("phone")} /></Field>
          <Field label="ZIP / postcode"><input className="input" value={f.zip} onChange={set("zip")} /></Field>
        </div>
        <Field label="Studio address"><input className="input" value={f.address} onChange={set("address")} /></Field>
        <button className="btn-primary" disabled={busy}>{busy ? <Spinner /> : "Save changes"}</button>
      </form>
    </>
  );
}
