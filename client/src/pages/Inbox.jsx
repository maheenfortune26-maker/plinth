import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Send } from "lucide-react";
import toast from "react-hot-toast";
import http, { errMsg } from "../api/http";
import { connectSocket } from "../app/socket";
import { Avatar, Empty, PageLoader } from "../components/ui";
import { time } from "../app/format";

export default function Inbox() {
  const me = useSelector((s) => s.auth.user);
  const loc = useLocation();
  const [convos, setConvos] = useState(null);
  const [active, setActive] = useState(loc.state?.open || null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [online, setOnline] = useState([]);
  const [typing, setTyping] = useState(false);
  const bottom = useRef();
  const activeRef = useRef(active);
  activeRef.current = active;

  const loadConvos = () => http.get("/chat/conversations").then((r) => setConvos(r.data.conversations)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { loadConvos(); }, []);

  useEffect(() => {
    if (!active) return;
    http.get(`/chat/conversations/${active}/messages`).then((r) => { setMessages(r.data.messages); loadConvos(); });
  }, [active]);

  useEffect(() => {
    const s = connectSocket();
    const onMsg = (m) => {
      if (m.conversation === activeRef.current) {
        setMessages((prev) => [...prev, m]);
        http.get(`/chat/conversations/${m.conversation}/messages`).catch(() => {});
      }
      loadConvos();
    };
    let t;
    const onTyping = ({ from }) => { setTyping(from); clearTimeout(t); t = setTimeout(() => setTyping(false), 1500); };
    s.on("message:new", onMsg);
    s.on("presence", setOnline);
    s.on("typing", onTyping);
    return () => { s.off("message:new", onMsg); s.off("presence", setOnline); s.off("typing", onTyping); clearTimeout(t); };
  }, []);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // Fallback for hosts without WebSockets (e.g. Vercel): refresh every 5 seconds while the tab is open
  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden) return;
      loadConvos();
      if (activeRef.current)
        http.get(`/chat/conversations/${activeRef.current}/messages`).then((r) => setMessages(r.data.messages)).catch(() => {});
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const current = convos?.find((c) => c._id === active);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const body = text;
    setText("");
    try {
      const { data } = await http.post("/chat/messages", { conversationId: active, text: body });
      setMessages((prev) => [...prev, data.message]);
      loadConvos();
    } catch (err) { toast.error(errMsg(err)); setText(body); }
  };

  if (!convos) return <PageLoader />;

  return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-4xl font-bold">Messages</h1>
      {convos.length === 0 ? (
        <Empty title="No conversations yet" hint="Open a product or shop page and choose “Message” to ask a maker a question." />
      ) : (
        <div className="grid h-[70vh] overflow-hidden rounded-lg border border-stone-200 md:grid-cols-[300px_1fr]">
          <ul className={`${active ? "hidden md:block" : ""} overflow-y-auto border-r border-stone-200`}>
            {convos.map((c) => (
              <li key={c._id}>
                <button onClick={() => setActive(c._id)} className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-stone-50 ${active === c._id ? "bg-moss-tint" : ""}`}>
                  <div className="relative">
                    <Avatar src={c.other.avatar} name={c.other.name} size={40} />
                    {online.includes(c.other._id) && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" aria-label="Online" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{c.other.name}</p>
                    <p className="truncate text-sm text-stone-500">{c.lastMessage || "Say hello"}</p>
                  </div>
                  {c.unread > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-moss px-1 text-xs text-white">{c.unread}</span>}
                </button>
              </li>
            ))}
          </ul>

          <div className={`${active ? "flex" : "hidden md:flex"} min-h-0 flex-col`}>
            {current ? (
              <>
                <div className="flex items-center gap-3 border-b border-stone-200 px-4 py-3">
                  <button className="md:hidden text-sm text-moss" onClick={() => setActive(null)}>Back</button>
                  <Avatar src={current.other.avatar} name={current.other.name} size={32} />
                  <div><p className="text-sm font-semibold leading-tight">{current.other.name}</p><p className="text-xs text-stone-500">{typing === current.other._id ? "typing…" : online.includes(current.other._id) ? "Online" : "Offline"}</p></div>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto bg-stone-50 p-4">
                  {messages.map((m) => {
                    const mine = m.sender === me._id;
                    return (
                      <div key={m._id} className={`flex ${mine ? "justify-end" : ""}`}>
                        <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${mine ? "bg-moss text-white" : "bg-white"}`}>
                          <p className="whitespace-pre-wrap break-words">{m.text}</p>
                          <p className={`mt-1 text-[11px] ${mine ? "text-white/70" : "text-stone-500"}`}>{time(m.createdAt)}</p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottom} />
                </div>
                <form onSubmit={send} className="flex gap-2 border-t border-stone-200 p-3">
                  <input className="input" value={text} onChange={(e) => { setText(e.target.value); connectSocket().emit("typing", { to: current.other._id }); }} placeholder="Write a message" aria-label="Message" />
                  <button className="btn-primary px-3" aria-label="Send"><Send size={16} /></button>
                </form>
              </>
            ) : <div className="m-auto text-sm text-stone-500">Select a conversation</div>}
          </div>
        </div>
      )}
    </div>
  );
}