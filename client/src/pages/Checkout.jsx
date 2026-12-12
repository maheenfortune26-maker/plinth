import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import toast from "react-hot-toast";
import http, { errMsg } from "../api/http";
import { clearCart } from "../features/cartSlice";
import { Empty, Field, Spinner } from "../components/ui";
import { money } from "../app/format";

const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY) : null;

function CardForm({ onPaid, busy, setBusy }) {
  const stripe = useStripe();
  const elements = useElements();
  const pay = async () => {
    if (!stripe || !elements) return;
    setBusy(true);
    const { error, paymentIntent } = await stripe.confirmPayment({ elements, redirect: "if_required" });
    if (error) { toast.error(error.message); setBusy(false); return; }
    if (paymentIntent.status === "succeeded") await onPaid(paymentIntent.id);
    else { toast.error("Payment is still processing. Check your orders shortly."); setBusy(false); }
  };
  return (
    <div>
      <PaymentElement />
      <button type="button" className="btn-primary mt-5 w-full py-3" disabled={!stripe || busy} onClick={pay}>{busy ? <Spinner /> : "Pay and place order"}</button>
    </div>
  );
}

export default function Checkout() {
  const items = useSelector((s) => s.cart.items);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const cart = useMemo(() => items.map((i) => ({ productId: i._id, qty: i.qty })), [items]);

  const [addr, setAddr] = useState({ name: user.name, phone: user.phone || "", country: "", city: "", line1: "", zip: "" });
  const [method, setMethod] = useState("cod");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const [quote, setQuote] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [intentId, setIntentId] = useState(null);
  const [busy, setBusy] = useState(false);

  const refreshQuote = async (c = applied) => {
    try {
      const { data } = await http.post("/orders/quote", { cart, couponCode: c });
      setQuote(data);
      return true;
    } catch (e) { toast.error(errMsg(e)); return false; }
  };
  useEffect(() => { if (items.length) refreshQuote(); /* eslint-disable-next-line */ }, []);

  // Fresh intent whenever card is chosen and the total changes
  useEffect(() => {
    if (method !== "stripe" || !quote || !stripePromise) return;
    let live = true;
    http.post("/orders/payment-intent", { cart, couponCode: applied })
      .then((r) => { if (live) { setClientSecret(r.data.clientSecret); setIntentId(r.data.intentId); } })
      .catch((e) => toast.error(errMsg(e)));
    return () => { live = false; setClientSecret(null); };
    // eslint-disable-next-line
  }, [method, quote?.total]);

  const applyCoupon = async () => {
    if (!code.trim()) return;
    try {
      const { data } = await http.post("/orders/quote", { cart, couponCode: code });
      setQuote(data);
      setApplied(code.trim().toUpperCase());
      toast.success("Coupon applied");
    } catch (e) { toast.error(errMsg(e)); }
  };

  const place = async (paidIntent) => {
    setBusy(true);
    try {
      await http.post("/orders", { cart, couponCode: applied, shippingAddress: addr, method, intentId: paidIntent });
      dispatch(clearCart());
      toast.success("Order placed");
      nav("/account/orders", { replace: true });
    } catch (e) { toast.error(errMsg(e)); setBusy(false); }
  };

  const saved = user.addresses || [];
  const set = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });
  const valid = addr.name && addr.line1 && addr.city && addr.country && addr.zip;

  if (!items.length) return <div className="container-x py-16"><Empty title="Your bag is empty" action={<Link to="/shop" className="btn-primary">Browse the shop</Link>} /></div>;

  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Checkout</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-semibold">Shipping address</h2>
            {saved.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {saved.map((a) => (
                  <button key={a._id} type="button" onClick={() => setAddr({ ...addr, country: a.country, city: a.city, line1: a.line1, zip: a.zip })} className="rounded-full border border-stone-300 px-3 py-1 text-sm hover:border-moss">{a.label}: {a.line1}</button>
                ))}
              </div>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className="input" value={addr.name} onChange={set("name")} autoComplete="name" /></Field>
              <Field label="Phone"><input className="input" value={addr.phone} onChange={set("phone")} autoComplete="tel" /></Field>
              <div className="sm:col-span-2"><Field label="Address"><input className="input" value={addr.line1} onChange={set("line1")} autoComplete="address-line1" /></Field></div>
              <Field label="City"><input className="input" value={addr.city} onChange={set("city")} autoComplete="address-level2" /></Field>
              <Field label="Country"><input className="input" value={addr.country} onChange={set("country")} autoComplete="country-name" /></Field>
              <Field label="ZIP / postcode"><input className="input" value={addr.zip} onChange={set("zip")} autoComplete="postal-code" /></Field>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Payment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[["cod", "Cash on delivery", "Pay the courier when it arrives."], ["stripe", "Card", "Secure payment by Stripe."]].map(([v, t, d]) => (
                <label key={v} className={`cursor-pointer rounded-lg border p-4 ${method === v ? "border-moss bg-moss-tint" : "border-stone-300"}`}>
                  <input type="radio" name="pay" className="sr-only" checked={method === v} onChange={() => setMethod(v)} />
                  <span className="block font-semibold">{t}</span><span className="text-sm text-stone-700">{d}</span>
                </label>
              ))}
            </div>
            <div className="mt-5">
              {method === "stripe" && !stripePromise && <p className="rounded bg-amber-50 p-3 text-sm text-amber-800">Card payments need VITE_STRIPE_PUBLIC_KEY to be set.</p>}
              {method === "stripe" && stripePromise && (clientSecret ? (
                valid ? (
                  <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#2F5D4E", borderRadius: "6px" } } }} key={clientSecret}>
                    <CardForm onPaid={place} busy={busy} setBusy={setBusy} />
                  </Elements>
                ) : <p className="text-sm text-stone-500">Complete the shipping address to enter card details.</p>
              ) : <Spinner />)}
              {method === "cod" && <button className="btn-primary w-full py-3" disabled={!valid || busy} onClick={() => place()}>{busy ? <Spinner /> : "Place order"}</button>}
              {method === "cod" && !valid && <p className="mt-2 text-sm text-stone-500">Complete the shipping address to place your order.</p>}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-lg bg-stone-50 p-6">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((i) => (
              <li key={i._id} className="flex items-center gap-3 text-sm">
                <img src={i.image} alt="" className="h-12 w-12 rounded object-cover" />
                <span className="line-clamp-1 flex-1">{i.name} <span className="text-stone-500">× {i.qty}</span></span>
                <span>{money(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex gap-2">
            <input className="input" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Coupon code" />
            <button className="btn-outline" onClick={applyCoupon}>Apply</button>
          </div>
          {quote && (
            <dl className="mt-5 space-y-2 border-t border-stone-200 pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(quote.subTotal)}</dd></div>
              {quote.discount > 0 && <div className="flex justify-between text-moss"><dt>Discount ({applied})</dt><dd>−{money(quote.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping</dt><dd>{quote.shipping ? money(quote.shipping) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-semibold"><dt>Total</dt><dd>{money(quote.total)}</dd></div>
            </dl>
          )}
          <p className="mt-4 text-xs text-stone-500">Shipping is $5 per shop, free when a shop's items come to $75 or more after discounts.</p>
        </aside>
      </div>
    </div>
  );
}
