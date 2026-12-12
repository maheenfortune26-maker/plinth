import { Router } from "express";
import { protect, requireRole } from "../middleware/auth.js";
import { upload } from "../utils/upload.js";
import * as auth from "../controllers/auth.js";
import * as shop from "../controllers/shop.js";
import * as product from "../controllers/product.js";
import * as coupon from "../controllers/coupon.js";
import * as order from "../controllers/order.js";
import * as chat from "../controllers/chat.js";
import * as withdraw from "../controllers/withdraw.js";
import * as admin from "../controllers/admin.js";

const r = Router();
const seller = [protect, requireRole("seller")];
const adminOnly = [protect, requireRole("admin")];

// auth
r.post("/auth/register", upload.single("avatar"), auth.register);
r.post("/auth/register-seller", upload.single("avatar"), auth.registerSeller);
r.post("/auth/activate/:token", auth.activate);
r.post("/auth/login", auth.login);
r.post("/auth/logout", auth.logout);
r.get("/auth/me", protect, auth.me);
r.put("/auth/profile", protect, upload.single("avatar"), auth.updateProfile);
r.put("/auth/password", protect, auth.changePassword);
r.post("/auth/addresses", protect, auth.addAddress);
r.delete("/auth/addresses/:id", protect, auth.deleteAddress);

// storefront
r.get("/products", product.listProducts);
r.get("/products/suggest", product.suggest);
r.get("/products/categories", product.categories);
r.get("/products/:id", product.getProduct);
r.post("/products/:id/reviews", protect, product.addReview);
r.get("/events", product.listEvents);
r.get("/shops", shop.listShops);
r.get("/shops/:id", shop.getShop);

// seller
r.get("/seller/products", ...seller, product.myProducts);
r.post("/seller/products", ...seller, upload.array("images", 6), product.createProduct);
r.put("/seller/products/:id", ...seller, upload.array("images", 6), product.updateProduct);
r.delete("/seller/products/:id", ...seller, product.deleteProduct);
r.get("/seller/events", ...seller, product.myEvents);
r.post("/seller/events", ...seller, upload.array("images", 6), product.createEvent);
r.get("/seller/coupons", ...seller, coupon.myCoupons);
r.post("/seller/coupons", ...seller, coupon.createCoupon);
r.delete("/seller/coupons/:id", ...seller, coupon.deleteCoupon);
r.get("/seller/orders", ...seller, order.shopOrders);
r.put("/seller/orders/:id/status", ...seller, order.updateStatus);
r.put("/seller/orders/:id/refund", ...seller, order.resolveRefund);
r.put("/seller/shop", ...seller, upload.single("avatar"), shop.updateMyShop);
r.get("/seller/withdrawals", ...seller, withdraw.myWithdrawals);
r.post("/seller/withdrawals", ...seller, withdraw.requestWithdraw);

// checkout and orders
r.post("/orders/quote", protect, order.quote);
r.post("/orders/payment-intent", protect, order.createPaymentIntent);
r.post("/orders", protect, order.placeOrder);
r.get("/orders/mine", protect, order.myOrders);
r.put("/orders/:id/cancel", protect, order.cancelOrder);
r.put("/orders/:id/refund-request", protect, order.requestRefund);

// chat
r.post("/chat/conversations", protect, chat.startConversation);
r.get("/chat/conversations", protect, chat.myConversations);
r.get("/chat/conversations/:id/messages", protect, chat.getMessages);
r.post("/chat/messages", protect, chat.sendMessage);

// admin
r.get("/admin/stats", ...adminOnly, admin.stats);
r.get("/admin/users", ...adminOnly, admin.listUsers);
r.put("/admin/users/:id/ban", ...adminOnly, admin.toggleBan);
r.get("/admin/shops", ...adminOnly, admin.listShops);
r.put("/admin/shops/:id/toggle", ...adminOnly, admin.toggleShop);
r.get("/admin/orders", ...adminOnly, admin.listOrders);
r.get("/admin/withdrawals", ...adminOnly, admin.listWithdrawals);
r.put("/admin/withdrawals/:id", ...adminOnly, admin.resolveWithdrawal);
r.delete("/admin/products/:id", ...adminOnly, product.deleteProduct);

export default r;
