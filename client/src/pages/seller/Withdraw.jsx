import { useState } from "react";
import toast from "react-hot-toast";
import http, { errMsg } from "../../api/http";
import useFetch from "../../app/useFetch";
import { Empty, Field, Modal, PageLoader, StatusBadge } from "../../components/ui";
import { PageHead, Stat } from "../../components/DashShell";
import { money, date } from "../../app/format";

export default function Withdraw() {
  const { data, loading, reload } = useFetch("/seller/withdrawals");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ amount: "", holder: "", name: "", account: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await http.post("/seller/withdrawals", { amount: f.amount, bank: { holder: f.holder, name: f.name, account: f.account } });
      toast.success("Withdrawal requested"); setOpen(false); reload();
    } catch (e) { toast.error(errMsg(e)); }
  };

  if (loading) return <PageLoader />;
  return (
    <>
      <PageHead title="Earnings"><button className="btn-primary" onClick={() => setOpen(true)} disabled={data.balance < 10}>Withdraw</button></PageHead>
      <div className="grid max-w-xl grid-cols-2 gap-4"><Stat label="Available to withdraw" value={money(data.balance)} hint="Minimum $10" /></div>
      <h2 className="mb-3 mt-8 text-lg font-semibold">History</h2>
      {data.withdrawals.length ? (
        <div className="table-wrap bg-white"><table><thead><tr><th>Date</th><th>Amount</th><th>Bank</th><th>Status</th></tr></thead>
          <tbody>{data.withdrawals.map((w) => <tr key={w._id}><td>{date(w.createdAt)}</td><td>{money(w.amount)}</td><td>{w.bank.name} · ••••{w.bank.account.slice(-4)}</td><td><StatusBadge status={w.status} /></td></tr>)}</tbody></table></div>
      ) : <Empty title="No withdrawals yet" />}
      <Modal open={open} onClose={() => setOpen(false)} title="Request a withdrawal">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Amount" hint={`Up to ${money(data.balance)}`}><input className="input" type="number" min="10" max={data.balance} step="0.01" value={f.amount} onChange={set("amount")} required /></Field>
          <Field label="Account holder"><input className="input" value={f.holder} onChange={set("holder")} required /></Field>
          <Field label="Bank name"><input className="input" value={f.name} onChange={set("name")} required /></Field>
          <Field label="Account number / IBAN"><input className="input" value={f.account} onChange={set("account")} required /></Field>
          <button className="btn-primary w-full">Request withdrawal</button>
        </form>
      </Modal>
    </>
  );
}
