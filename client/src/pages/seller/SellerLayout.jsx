import { Route, Routes } from "react-router-dom";
import { LayoutDashboard, Package, CalendarDays, Ticket, ShoppingBag, Wallet, Settings, MessageCircle } from "lucide-react";
import DashShell from "../../components/DashShell";
import Overview from "./Overview";
import Products from "./Products";
import Events from "./Events";
import Coupons from "./Coupons";
import Orders from "./Orders";
import Withdraw from "./Withdraw";
import ShopSettings from "./ShopSettings";
import Inbox from "../Inbox";

const links = [
  { to: "/seller", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/seller/products", label: "Products", icon: Package },
  { to: "/seller/events", label: "Events", icon: CalendarDays },
  { to: "/seller/coupons", label: "Coupons", icon: Ticket },
  { to: "/seller/orders", label: "Orders", icon: ShoppingBag },
  { to: "/seller/withdraw", label: "Earnings", icon: Wallet },
  { to: "/seller/messages", label: "Messages", icon: MessageCircle },
  { to: "/seller/settings", label: "Shop settings", icon: Settings },
];

export default function SellerLayout() {
  return (
    <DashShell links={links} title="Seller dashboard">
      <Routes>
        <Route index element={<Overview />} />
        <Route path="products" element={<Products />} />
        <Route path="events" element={<Events />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="orders" element={<Orders />} />
        <Route path="withdraw" element={<Withdraw />} />
        <Route path="messages" element={<div className="-mx-4 -my-8"><Inbox /></div>} />
        <Route path="settings" element={<ShopSettings />} />
      </Routes>
    </DashShell>
  );
}
