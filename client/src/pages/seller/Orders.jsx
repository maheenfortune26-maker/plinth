import toast from "react-hot-toast";
import http, { errMsg } from "../../api/http";
import useFetch from "../../app/useFetch";
import { Empty, PageLoader, StatusBadge } from "../../components/ui";
import { PageHead } from "../../components/DashShell";
import { money, date } from "../../app/format";

const NEXT = { Processing: "Shipped", Shipped: "Out for delivery", "Out for delivery": "Delivered" };

export default function Orders() {
  const { data, loading, reload } = useFetch("/seller/orders");
  const run = async (fn, ok) => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHead title="Orders" />
      {loading ? <PageLoader /> : data.orders.length ? (
        <div className="table-wrap bg-white">
          <table>
            <thead><tr><th>Order</th><th>Items</th><th>Ship to</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th><th /></tr></thead>
            <tbody>
              {data.orders.map((o) => (
                <tr key={o._id}>
                  <td className="whitespace-nowrap font-medium">#{o._id.slice(-6).toUpperCase()}<span className="block text-xs font-normal text-stone-500">{o.user?.name}</span></td>
                  <td className="max-w-[200px]">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                  <td className="min-w-[160px] text-xs text-stone-700">{o.shippingAddress.name}<br />{o.shippingAddress.line1}, {o.shippingAddress.city}<br />{o.shippingAddress.phone}</td>
                  <td className="whitespace-nowrap">{date(o.createdAt)}</td>
                  <td>{money(o.total)}<span className="block text-xs text-stone-500">You earn {money(o.sellerEarning)}</span></td>
                  <td>{o.payment.method === "cod" ? "COD" : "Card"} · {o.payment.status}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="whitespace-nowrap text-right">
                    {NEXT[o.status] && <button className="btn-outline px-3 py-1.5" onClick={() => run(() => http.put(`/seller/orders/${o._id}/status`, { status: NEXT[o.status] }), `Marked ${NEXT[o.status].toLowerCase()}`)}>Mark {NEXT[o.status].toLowerCase()}</button>}
                    {o.status === "Refund requested" && (
                      <>
                        <button className="btn-primary mr-2 px-3 py-1.5" onClick={() => confirm("Approve and refund this order?") && run(() => http.put(`/seller/orders/${o._id}/refund`, { approve: true }), "Refund issued")}>Approve</button>
                        <button className="btn-outline px-3 py-1.5" onClick={() => run(() => http.put(`/seller/orders/${o._id}/refund`, { approve: false }), "Request declined")}>Decline</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty title="No orders yet" />}
    </>
  );
}
