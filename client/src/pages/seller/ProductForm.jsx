import { useState } from "react";
import toast from "react-hot-toast";
import http, { errMsg } from "../../api/http";
import { Field, Spinner } from "../../components/ui";
import { CATEGORIES } from "../../app/format";

export default function ProductForm({ endpoint, initial, isEvent, onDone }) {
  const editing = Boolean(initial);
  const [f, setF] = useState({
    name: initial?.name || "", description: initial?.description || "", category: initial?.category || "",
    tags: initial?.tags?.join(", ") || "", originalPrice: initial?.originalPrice || "", price: initial?.price || "", stock: initial?.stock ?? "",
    startDate: "", endDate: "",
  });
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const today = new Date().toISOString().slice(0, 10);
  const minEnd = f.startDate ? new Date(new Date(f.startDate).getTime() + 3 * 86400000).toISOString().slice(0, 10) : today;

  const submit = async (e) => {
    e.preventDefault();
    if (!editing && !files.length) return toast.error("Add at least one image");
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => { if (v !== "" && v !== undefined) fd.append(k, v); });
      files.forEach((file) => fd.append("images", file));
      editing ? await http.put(`${endpoint}/${initial._id}`, fd) : await http.post(endpoint, fd);
      toast.success(editing ? "Changes saved" : isEvent ? "Event created" : "Product published");
      onDone();
    } catch (e) { toast.error(errMsg(e)); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Name"><input className="input" value={f.name} onChange={set("name")} required /></Field>
      <Field label="Description"><textarea className="input min-h-28" value={f.description} onChange={set("description")} required /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Category"><select className="input" value={f.category} onChange={set("category")} required><option value="">Choose…</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Tags" hint="Comma separated."><input className="input" value={f.tags} onChange={set("tags")} /></Field>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Field label="Original price"><input className="input" type="number" min="0" step="0.01" value={f.originalPrice} onChange={set("originalPrice")} /></Field>
        <Field label="Price"><input className="input" type="number" min="0" step="0.01" value={f.price} onChange={set("price")} required /></Field>
        <Field label="Stock"><input className="input" type="number" min="0" value={f.stock} onChange={set("stock")} required /></Field>
      </div>
      {isEvent && !editing && (
        <div className="grid grid-cols-2 gap-4">
          <Field label="Starts"><input className="input" type="date" min={today} value={f.startDate} onChange={set("startDate")} required /></Field>
          <Field label="Ends" hint="At least 3 days after the start."><input className="input" type="date" min={minEnd} value={f.endDate} onChange={set("endDate")} required /></Field>
        </div>
      )}
      <Field label={editing ? "Add more images" : "Images"} hint="Up to 6 images, 5 MB each.">
        <input className="input" type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files].slice(0, 6))} />
      </Field>
      {files.length > 0 && <div className="flex flex-wrap gap-2">{files.map((file, i) => <img key={i} src={URL.createObjectURL(file)} alt="" className="h-16 w-16 rounded object-cover" />)}</div>}
      <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : editing ? "Save changes" : isEvent ? "Create event" : "Publish product"}</button>
    </form>
  );
}
