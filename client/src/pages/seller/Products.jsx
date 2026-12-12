import { useState } from "react";
import toast from "react-hot-toast";
import http, { errMsg } from "../../api/http";
import useFetch from "../../app/useFetch";
import { Empty, Modal, PageLoader } from "../../components/ui";
import { PageHead } from "../../components/DashShell";
import { money, date } from "../../app/format";
import ProductForm from "./ProductForm";

export function Listing({ kind }) {
  const isEvent = kind === "events";
  const { data, loading, reload } = useFetch(`/seller/${kind}`);
  const [modal, setModal] = useState(null); // null | "new" | product
  const rows = data?.[kind] || [];

  const remove = async (p) => {
    if (!confirm(`Delete “${p.name}”? This can't be undone.`)) return;
    try { await http.delete(`/seller/products/${p._id}`); toast.success("Deleted"); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHead title={isEvent ? "Events" : "Products"}><button className="btn-primary" onClick={() => setModal("new")}>{isEvent ? "New event" : "New product"}</button></PageHead>
      {loading ? <PageLoader /> : rows.length ? (
        <div className="table-wrap bg-white">
          <table>
            <thead><tr><th>Item</th><th>Price</th><th>Stock</th><th>Sold</th>{isEvent && <th>Runs</th>}<th /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p._id}>
                  <td><div className="flex items-center gap-3"><img src={p.images?.[0]?.url} alt="" className="h-10 w-10 rounded object-cover bg-stone-100" /><span className="max-w-[220px] truncate font-medium">{p.name}</span></div></td>
                  <td>{money(p.price)}</td><td className={p.stock <= 3 ? "text-amber-700" : ""}>{p.stock}</td><td>{p.sold}</td>
                  {isEvent && <td className="whitespace-nowrap">{date(p.startDate)} – {date(p.endDate)}</td>}
                  <td className="whitespace-nowrap text-right">
                    {!isEvent && <button className="btn-ghost px-2 py-1" onClick={() => setModal(p)}>Edit</button>}
                    <button className="btn-ghost px-2 py-1 text-red-700" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty title={isEvent ? "No events yet" : "No products yet"} hint={isEvent ? "Events run for at least 3 days." : "Add your first product to open the shop."} action={<button className="btn-primary" onClick={() => setModal("new")}>{isEvent ? "Create an event" : "Add a product"}</button>} />}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "new" ? (isEvent ? "New event" : "New product") : "Edit product"}>
        {modal && <ProductForm endpoint={`/seller/${kind}`} isEvent={isEvent} initial={modal === "new" ? null : modal} onDone={() => { setModal(null); reload(); }} />}
      </Modal>
    </>
  );
}

export default function Products() { return <Listing kind="products" />; }
