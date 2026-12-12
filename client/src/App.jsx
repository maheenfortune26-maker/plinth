import { useEffect, lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadUser } from "./features/authSlice";
import { connectSocket, disconnectSocket } from "./app/socket";
import { RequireRole, GuestOnly } from "./components/Guards";
import { PageLoader } from "./components/ui";
import Shell from "./layouts/Shell";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Events from "./pages/Events";
import Makers from "./pages/Makers";
import ShopPage from "./pages/ShopPage";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import { Login, Register, SellerRegister, Activate } from "./pages/Auth";
import NotFound from "./pages/NotFound";

const Checkout = lazy(() => import("./pages/Checkout"));
const Account = lazy(() => import("./pages/Account"));
const Inbox = lazy(() => import("./pages/Inbox"));
const SellerLayout = lazy(() => import("./pages/seller/SellerLayout"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);

  useEffect(() => { dispatch(loadUser()); }, [dispatch]);
  useEffect(() => {
    if (user) connectSocket();
    else disconnectSocket();
  }, [user?._id]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="events" element={<Events />} />
          <Route path="makers" element={<Makers />} />
          <Route path="makers/:id" element={<ShopPage />} />
          <Route path="cart" element={<Cart />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="activate/:token" element={<Activate />} />
          <Route element={<GuestOnly />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="sell" element={<SellerRegister />} />
          </Route>
          <Route element={<RequireRole />}>
            <Route path="checkout" element={<Checkout />} />
            <Route path="account/*" element={<Account />} />
            <Route path="inbox" element={<Inbox />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<RequireRole roles={["seller"]} />}>
          <Route path="seller/*" element={<SellerLayout />} />
        </Route>
        <Route element={<RequireRole roles={["admin"]} />}>
          <Route path="admin/*" element={<AdminLayout />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
