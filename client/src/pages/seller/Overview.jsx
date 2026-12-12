import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import useFetch from "../../app/useFetch";
import { PageLoader, StatusBadge, Empty } from "../../components/ui";
import { PageHead, Stat } from "../../components/DashShell";
import { money, date } from "../../app/format";

export default function Overview() {
  const shop = useSelector((s) => s.auth.shop);
  const orders = useFetch("/seller/orders");
  const products = useFetch("/seller/products");
  const w = useFetch("/seller/withdrawals");
  if (orders.loading || products.loading || w.loading) return <PageLoader />;

  const list = orders.data.orders;
  const delivered = list.filter((o) => o.status === "Delivered");
  const lifetime = delivered.reduce((s, o) => s + o.sellerEarning, 0);
  const open = list.filter((o) => ["Processing", "Shipped", "Out for delivery"].includes(o.status)).length;

  const byDay = {};
  for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000); byDay[d.toISOString().slice(5, 10)] = 0; }
  list.filter((o) => !["Cancelled", "Refunded"].includes(o.status)).forEach((o) => { const k = new Date(o.createdAt).toISOString().slice(5, 10); if (k in byDay) byDay[k] += o.total; });
  const chart = Object.entries(byDay).map(([day, sales]) => ({ day, sales: Math.round(sales) }));

  return (
    <>
      <PageHead title={shop ? shop.name : "Overview"}><Link to={`/makers/${shop?._id}`} className="btn-outline">View public shop</Link></PageHead>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Available balance" value={money(w.data.balance)} hint="Credited when orders are delivered" />
        <Stat label="Lifetime earnings" value={money(lifetime)} hint="After the platform fee" />
        <Stat label="Open orders" value={open} />
        <Stat label="Products" value={products.data.products.length} />
      </div>

      <section className="mt-8 rounded-lg border border-stone-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold">Sales, last 14 days</h2>
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={chart}>
              <CartesianGrid vertical={false} stroke="#E7E5E1" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={40} />
              <Tooltip formatter={(v) => money(v)} cursor={{ fill: "#F5F4F2" }} />
              <Bar dataKey="sales" fill="#2F5D4E" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Latest orders</h2>
        {list.length ? (
          <div className="table-wrap bg-white"><table><thead><tr><th>Order</th><th>Buyer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>{list.slice(0, 5).map((o) => <tr key={o._id}><td>#{o._id.slice(-6).toUpperCase()}</td><td>{o.user?.name}</td><td>{date(o.createdAt)}</td><td>{money(o.total)}</td><td><StatusBadge status={o.status} /></td></tr>)}</tbody></table></div>
        ) : <Empty title="No orders yet" hint="Orders appear here as soon as someone buys." />}
      </section>
    </>
  );
}
