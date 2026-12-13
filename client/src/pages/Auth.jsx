import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import http, { errMsg } from "../api/http";
import { loadUser, setUser } from "../features/authSlice";
import { Field, Spinner } from "../components/ui";
import { Logo } from "../layouts/Header";

const Frame = ({ title, sub, children, foot }) => (
  <div className="container-x flex justify-center py-14">
    <div className="w-full max-w-md">
      <h1 className="text-3xl font-bold">{title}</h1>
      {sub && <p className="mt-2 text-stone-700">{sub}</p>}
      <div className="mt-8">{children}</div>
      <div className="mt-6 text-sm text-stone-700">{foot}</div>
    </div>
  </div>
);

const Password = ({ value, onChange, label = "Password", hint }) => {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <div className="relative">
        <input className="input pr-10" type={show ? "text" : "password"} value={value} onChange={onChange} required minLength={8} autoComplete="current-password" />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
      </div>
    </Field>
  );
};

export function Login() {
  const [f, setF] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const loc = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await http.post("/auth/login", f);
      await dispatch(loadUser());
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}`);
      nav(loc.state?.from || (data.user.role === "admin" ? "/admin" : data.user.role === "seller" ? "/seller" : "/"), { replace: true });
    } catch (e) { toast.error(errMsg(e)); }
    setBusy(false);
  };

  return (
    <Frame title="Sign in" sub="Pick up where you left off." foot={<>New here? <Link to="/register" className="font-medium text-moss hover:underline">Create an account</Link>. Selling your work? <Link to="/sell" className="font-medium text-moss hover:underline">Open a shop</Link>.</>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required autoComplete="email" /></Field>
        <Password value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : "Sign in"}</button>
      </form>
    </Frame>
  );
}

function useSignup(endpoint) {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const submit = async (form) => {
    setBusy(true);
    try {
      const { data } = await http.post(endpoint, form);
      if (data.user) {
        dispatch(setUser({ user: data.user }));
        await dispatch(loadUser());
        toast.success("Your account is ready");
        nav(data.user.role === "seller" ? "/seller" : "/", { replace: true });
      } else setSent(true);
    } catch (e) { toast.error(errMsg(e)); }
    setBusy(false);
  };
  return { busy, sent, submit };
}

const Sent = () => (
  <Frame title="Check your inbox" sub="We sent a confirmation link. It works for 15 minutes.">
    <Link to="/login" className="btn-outline">Back to sign in</Link>
  </Frame>
);

function AvatarPick({ file, setFile }) {
  const ref = useRef();
  return (
    <div className="flex items-center gap-4">
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-stone-100 text-stone-500">
        {file ? <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" /> : <Logo className="pointer-events-none opacity-0" />}
      </div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files[0])} />
      <button type="button" className="btn-outline" onClick={() => ref.current.click()}>{file ? "Change photo" : "Add a photo"}</button>
    </div>
  );
}

export function Register() {
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [file, setFile] = useState(null);
  const { busy, sent, submit } = useSignup("/auth/register");
  if (sent) return <Sent />;
  const go = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("avatar", file);
    submit(fd);
  };
  return (
    <Frame title="Create your account" sub="Save favourites, track orders and message stores." foot={<>Already have an account? <Link to="/login" className="font-medium text-moss hover:underline">Sign in</Link></>}>
      <form onSubmit={go} className="space-y-4">
        <AvatarPick file={file} setFile={setFile} />
        <Field label="Full name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required autoComplete="name" /></Field>
        <Field label="Email"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required autoComplete="email" /></Field>
        <Password value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} hint="At least 8 characters." />
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : "Create account"}</button>
      </form>
    </Frame>
  );
}

export function SellerRegister() {
  const [f, setF] = useState({ shopName: "", name: "", email: "", phone: "", address: "", zip: "", password: "" });
  const [file, setFile] = useState(null);
  const { busy, sent, submit } = useSignup("/auth/register-seller");
  if (sent) return <Sent />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("avatar", file);
    submit(fd);
  };
  return (
    <Frame title="Open your shop" sub="Free to start. Plinth keeps 10% of each sale once it's delivered." foot={<>Just want to buy? <Link to="/register" className="font-medium text-moss hover:underline">Create a buyer account</Link></>}>
      <form onSubmit={go} className="space-y-4">
        <AvatarPick file={file} setFile={setFile} />
        <Field label="Shop name"><input className="input" value={f.shopName} onChange={set("shopName")} required /></Field>
        <Field label="Your name"><input className="input" value={f.name} onChange={set("name")} required autoComplete="name" /></Field>
        <Field label="Email"><input className="input" type="email" value={f.email} onChange={set("email")} required autoComplete="email" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Phone"><input className="input" value={f.phone} onChange={set("phone")} required autoComplete="tel" /></Field>
          <Field label="ZIP / postcode"><input className="input" value={f.zip} onChange={set("zip")} required /></Field>
        </div>
        <Field label="Studio address"><input className="input" value={f.address} onChange={set("address")} required /></Field>
        <Password value={f.password} onChange={set("password")} hint="At least 8 characters." />
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : "Open my shop"}</button>
      </form>
    </Frame>
  );
}

export function Activate() {
  const { token } = useParams();
  const [state, setState] = useState("working");
  const [msg, setMsg] = useState("");
  const dispatch = useDispatch();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // StrictMode runs effects twice in dev
    ran.current = true;
    http.post(`/auth/activate/${token}`)
      .then(async () => { await dispatch(loadUser()); setState("ok"); })
      .catch((e) => { setMsg(errMsg(e)); setState("error"); });
  }, [token, dispatch]);

  return (
    <Frame title={state === "ok" ? "Email confirmed" : state === "error" ? "That link didn't work" : "Confirming your email"} sub={state === "error" ? msg : state === "ok" ? "You're signed in and ready to go." : undefined}>
      {state === "working" && <Spinner className="h-6 w-6" />}
      {state === "ok" && <Link to="/" className="btn-primary">Start browsing</Link>}
      {state === "error" && <Link to="/register" className="btn-outline">Register again</Link>}
    </Frame>
  );
}
