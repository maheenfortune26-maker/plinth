export const money = (n = 0) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
export const date = (d) => new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
export const time = (d) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export const CATEGORIES = ["Ceramics", "Textiles", "Prints & Art", "Jewelry", "Home & Living", "Stationery", "Bath & Body", "Accessories"];
export const STATUS_STYLE = {
  Processing: "bg-amber-50 text-amber-800",
  Shipped: "bg-sky-50 text-sky-800",
  "Out for delivery": "bg-indigo-50 text-indigo-800",
  Delivered: "bg-moss-tint text-moss-dark",
  Cancelled: "bg-stone-100 text-stone-700",
  "Refund requested": "bg-orange-50 text-orange-800",
  Refunded: "bg-stone-100 text-stone-700",
  Succeeded: "bg-moss-tint text-moss-dark",
  Rejected: "bg-red-50 text-red-700",
};
