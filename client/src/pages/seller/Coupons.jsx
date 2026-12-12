import { useState } from "react";
import toast from "react-hot-toast";
import http, { errMsg } from "../../api/http";
import useFetch from "../../app/useFetch";
import { Empty, Field, Modal, PageLoader } from "../../components/ui";
import { PageHead } from "../../components/DashShell";
import { money, date } from "../../app/format";

export default function Coupons() {
  const { data, loading, reload } = useFetch("/seller/coupons");
  const prods = useFetch("/seller/products");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ code: "", percent: "", minAmount: "", maxDiscount: "", expiresAt: "", products: [] });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    try { await http.post("/seller/coupons", { ...f, expiresAt: f.expiresAt || undefined }); toast.success("Coupon created"); setOpen(false); setF({ code: "", percent: "", minAmount: "", maxDiscount: "", expiresAt: "", products: [] }); reload(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const del = async (id) => { try { await http.delete(`/seller/coupons/${id}`); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHead title="Coupons"><button className="btn-primary" onClick={() => setOpen(true)}>New coupon</button></PageHead>
      {loading ? <PageLoader /> : data.coupons.length ? (
        <div className="table-wrap bg-white"><table><thead><tr><th>Code</th><th>Discount</th><th>Min order</th><th>Cap</th><th>Applies to</th><th>Expires</th><th /></tr></thead>
          <tbody>{data.coupons.map((c) => (
            <tr key={c._id}><td className="font-mono font-medium">{c.code}</td><td>{c.percent}%</td><td>{c.minAmount ? money(c.minAmount) : "None"}</td><td>{c.maxDiscount ? money(c.maxDiscount) : "None"}</td>
              <td>{c.products.length ? c.products.map((p) => p.name).join(", ") : "Whole shop"}</td><td>{c.expiresAt ? date(c.expiresAt) : "Never"}</td>
              <td className="text-right"><button className="btn-ghost px-2 py-1 text-red-700" onClick={() => del(c._id)}>Delete</button></td></tr>
          ))}</tbody></table></div>
      ) : <Empty title="No coupons yet" hint="Create a code buyers can enter at checkout." />}

      <Modal open={open} onClose={() => setOpen(false)} title="New coupon">
        <form onSubmit={create} className="space-y-4">
          <Field label="Code"><input className="input uppercase" value={f.code} onChange={set("code")} required /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Discount (%)"><input className="input" type="number" min="1" max="90" value={f.percent} onChange={set("percent")} required /></Field>
            <Field label="Expires" hint="Optional"><input className="input" type="date" value={f.expiresAt} onChange={set("expiresAt")} /></Field>
            <Field label="Minimum order"><input className="input" type="number" min="0" value={f.minAmount} onChange={set("minAmount")} /></Field>
            <Field label="Maximum discount"><input className="input" type="number" min="0" value={f.maxDiscount} onChange={set("maxDiscount")} /></Field>
          </div>
          <Field label="Limit to products" hint="Hold Ctrl or Cmd to pick several. Leave empty for the whole shop.">
            <select multiple className="input h-28" value={f.products} onChange={(e) => setF({ ...f, products: [...e.target.selectedOptions].map((o) => o.value) })}>
              {prods.data?.products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </Field>
          <button className="btn-primary w-full">Create coupon</button>
        </form>
      </Modal>
    </>
  );
}
