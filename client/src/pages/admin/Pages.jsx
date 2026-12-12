import toast from "react-hot-toast";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import http, { errMsg } from "../../api/http";
import useFetch from "../../app/useFetch";
import { Avatar, Empty, PageLoader, StatusBadge } from "../../components/ui";
import { PageHead, Stat } from "../../components/DashShell";
import { date, money } from "../../app/format";

const run = async (fn, ok, reload) => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(errMsg(e)); } };

export function Overview() {
  const { data, loading } = useFetch("/admin/stats");
  if (loading) return <PageLoader />;
  const chart = data.daily.map((d) => ({ day: d._id.slice(5), sales: Math.round(d.sales), orders: d.orders }));
  return (
    <>
      <PageHead title="Overview" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Delivered revenue" value={money(data.revenue)} />
        <Stat label="Platform fees earned" value={money(data.fees)} />
        <Stat label="Orders" value={data.orders} />
        <Stat label="Pending withdrawals" value={data.pendingWithdrawals} />
        <Stat label="Buyers" value={data.users} />
        <Stat label="Shops" value={data.shops} />
        <Stat label="Products" value={data.products} />
      </div>
      <section className="mt-8 rounded-lg border border-stone-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold">Sales, last 30 days</h2>
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={chart}>
              <CartesianGrid vertical={false} stroke="#E7E5E1" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={44} />
              <Tooltip formatter={(v, n) => (n === "sales" ? money(v) : v)} />
              <Area type="monotone" dataKey="sales" stroke="#2F5D4E" fill="#E8F0EC" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}

export function UsersPage() {
  const { data, loading, reload } = useFetch("/admin/users", { role: "buyer" });
  if (loading) return <PageLoader />;
  return (
    <>
      <PageHead title="Buyers" />
      {data.users.length ? (
        <div className="table-wrap bg-white"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Status</th><th /></tr></thead>
          <tbody>{data.users.map((u) => (
            <tr key={u._id}><td><div className="flex items-center gap-2"><Avatar src={u.avatar?.url} name={u.name} size={28} />{u.name}</div></td><td>{u.email}</td><td>{date(u.createdAt)}</td>
              <td>{u.banned ? <span className="badge bg-red-50 text-red-700">Suspended</span> : <span className="badge bg-moss-tint text-moss-dark">Active</span>}</td>
              <td className="text-right"><button className="btn-outline px-3 py-1.5" onClick={() => run(() => http.put(`/admin/users/${u._id}/ban`), u.banned ? "Account restored" : "Account suspended", reload)}>{u.banned ? "Restore" : "Suspend"}</button></td></tr>
          ))}</tbody></table></div>
      ) : <Empty title="No buyers yet" />}
    </>
  );
}

export function ShopsPage() {
  const { data, loading, reload } = useFetch("/admin/shops");
  if (loading) return <PageLoader />;
  return (
    <>
      <PageHead title="Shops" />
      {data.shops.length ? (
        <div className="table-wrap bg-white"><table><thead><tr><th>Shop</th><th>Owner</th><th>Balance</th><th>Joined</th><th>Status</th><th /></tr></thead>
          <tbody>{data.shops.map((s) => (
            <tr key={s._id}><td><div className="flex items-center gap-2"><Avatar src={s.avatar?.url} name={s.name} size={28} />{s.name}</div></td><td>{s.owner?.name}<span className="block text-xs text-stone-500">{s.owner?.email}</span></td><td>{money(s.balance)}</td><td>{date(s.createdAt)}</td>
              <td>{s.status === "active" ? <span className="badge bg-moss-tint text-moss-dark">Active</span> : <span className="badge bg-red-50 text-red-700">Suspended</span>}</td>
              <td className="text-right"><button className="btn-outline px-3 py-1.5" onClick={() => run(() => http.put(`/admin/shops/${s._id}/toggle`), s.status === "active" ? "Shop suspended" : "Shop reactivated", reload)}>{s.status === "active" ? "Suspend" : "Reactivate"}</button></td></tr>
          ))}</tbody></table></div>
      ) : <Empty title="No shops yet" />}
    </>
  );
}

export function OrdersPage() {
  const { data, loading } = useFetch("/admin/orders");
  if (loading) return <PageLoader />;
  return (
    <>
      <PageHead title="Orders" />
      {data.orders.length ? (
        <div className="table-wrap bg-white"><table><thead><tr><th>Order</th><th>Buyer</th><th>Shop</th><th>Date</th><th>Total</th><th>Fee</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>{data.orders.map((o) => (
            <tr key={o._id}><td>#{o._id.slice(-6).toUpperCase()}</td><td>{o.user?.name}</td><td>{o.shop?.name}</td><td className="whitespace-nowrap">{date(o.createdAt)}</td><td>{money(o.total)}</td><td>{money(o.platformFee)}</td><td>{o.payment.method === "cod" ? "COD" : "Card"} · {o.payment.status}</td><td><StatusBadge status={o.status} /></td></tr>
          ))}</tbody></table></div>
      ) : <Empty title="No orders yet" />}
    </>
  );
}

export function WithdrawalsPage() {
  const { data, loading, reload } = useFetch("/admin/withdrawals");
  if (loading) return <PageLoader />;
  return (
    <>
      <PageHead title="Withdrawals" />
      {data.withdrawals.length ? (
        <div className="table-wrap bg-white"><table><thead><tr><th>Shop</th><th>Amount</th><th>Bank details</th><th>Requested</th><th>Status</th><th /></tr></thead>
          <tbody>{data.withdrawals.map((w) => (
            <tr key={w._id}><td>{w.shop?.name}</td><td>{money(w.amount)}</td><td className="text-xs">{w.bank.holder}<br />{w.bank.name} · {w.bank.account}</td><td>{date(w.createdAt)}</td><td><StatusBadge status={w.status} /></td>
              <td className="whitespace-nowrap text-right">{w.status === "Processing" && (<>
                <button className="btn-primary mr-2 px-3 py-1.5" onClick={() => run(() => http.put(`/admin/withdrawals/${w._id}`, { approve: true }), "Marked as paid", reload)}>Mark paid</button>
                <button className="btn-outline px-3 py-1.5" onClick={() => run(() => http.put(`/admin/withdrawals/${w._id}`, { approve: false }), "Rejected, balance restored", reload)}>Reject</button></>)}</td></tr>
          ))}</tbody></table></div>
      ) : <Empty title="No withdrawal requests" />}
    </>
  );
}
