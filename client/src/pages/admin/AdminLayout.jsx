import { Route, Routes } from "react-router-dom";
import { LayoutDashboard, Users, Store, ShoppingBag, Wallet } from "lucide-react";
import DashShell from "../../components/DashShell";
import { Overview, UsersPage, ShopsPage, OrdersPage, WithdrawalsPage } from "./Pages";

const links = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Buyers", icon: Users },
  { to: "/admin/shops", label: "Shops", icon: Store },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/withdrawals", label: "Withdrawals", icon: Wallet },
];

export default function AdminLayout() {
  return (
    <DashShell links={links} title="Admin panel">
      <Routes>
        <Route index element={<Overview />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="shops" element={<ShopsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="withdrawals" element={<WithdrawalsPage />} />
      </Routes>
    </DashShell>
  );
}
