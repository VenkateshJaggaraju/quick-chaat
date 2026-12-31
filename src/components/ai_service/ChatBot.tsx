import { useEffect, useRef, useState } from "react";
import "../../styles/ChatBot.css";
import { useAuth } from "../../auth/AuthContext";
import { loadCart, loadMenus, loadOrders, loadOwnRestaurants, loadPartnerReviews } from "./AppData";

type Message = { role: "user" | "assistant"; content: string };

const CHAT_URL = "/api/chat"; // needs a dev proxy, see README

export default function ChatBot() {
  // Opens with the app; stays closed for this visit once the customer closes it
  const [open, setOpen] = useState(() => sessionStorage.getItem("chatClosed") !== "1");
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const userRef = useRef(user);
  const menus = useRef<{ user: unknown; at: number; data: Promise<unknown> } | null>(null);

  // Clear the chat when someone signs in or out, so one customer never sees another's
  const [owner, setOwner] = useState(user);
  if (owner !== user) {
    setOwner(user);
    setMessages([]);
  }
  useEffect(() => { userRef.current = user; }, [user]);

  // Menus are loaded once and reused for 5 minutes
  function getMenus() {
    const cached = menus.current;
    if (cached && cached.user === user && Date.now() - cached.at < 300_000) return cached.data;
    const data = loadMenus().catch(() => {
      menus.current = null;
      return "unavailable" as const;
    });
    menus.current = { user, at: Date.now(), data };
    return data;
  }

  // Start loading as soon as the chat is open, so the first reply doesn't wait
  useEffect(() => { if (user && open) void getMenus(); }, [user, open]);

  async function getAppData() {
    // Guests must not call protected APIs: a 401 would send them to the login page
    if (!user) return { signedIn: false };
    const isCustomer = user.role === "CUSTOMER";
    const [restaurants, cart, orders] = await Promise.all([
      getMenus(),
      isCustomer ? loadCart().catch(() => "unavailable") : "not a customer account",
      isCustomer ? loadOrders().catch(() => "unavailable") : "not a customer account",
    ]);
    // Not cached, so menu changes show up straight away
    const myRestaurants = user.role === "RESTAURANT_OWNER"
      ? await loadOwnRestaurants().catch(() => "unavailable")
      : undefined;
    const myDeliveryReviews = user.role === "DELIVERY_PARTNER"
      ? await loadPartnerReviews().catch(() => "unavailable")
      : undefined;
    return { signedIn: true, role: user.role, myRestaurants, myDeliveryReviews, cart, recentOrders: orders, restaurants };
  }

  useEffect(() => { end.current?.scrollIntoView(); }, [messages, open]);

  const toggle = (value: boolean) => {
    sessionStorage.setItem("chatClosed", value ? "0" : "1");
    setOpen(value);
  };

  async function send(e: { preventDefault(): void }) {
    e.preventDefault();
    const question = text.trim();
    if (!question || busy) return;
    const history: Message[] = [...messages, { role: "user", content: question }];
    const show = (answer: string) => setMessages([...history, { role: "assistant", content: answer }]);
    setText("");
    setBusy(true);
    show("Typing...");
    try {
      const appData = await getAppData();
      if (userRef.current !== user) return;
      const res = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, appData }),
      });
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done || userRef.current !== user) break;
        answer += decoder.decode(value, { stream: true });
        show(answer);
      }
      if (!answer && userRef.current === user) show("Sorry, no reply. Please try again.");
    } catch {
      show("Can't reach the assistant. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return <button className="qc-bubble" onClick={() => toggle(true)} aria-label="Open chat">💬</button>;
  }

  return (
    <div className="qc-chat">
      <div className="qc-head">
        <span>QuickChaat Assistant</span>
        <button onClick={() => toggle(false)} aria-label="Close chat">✕</button>
      </div>
      <div className="qc-body">
        <div className="qc-msg assistant">
          {user?.role === "RESTAURANT_OWNER" ? "Hi! How can I help with your restaurant?" : "Hi! What would you like to eat today?"}
        </div>
        {messages.map((m, i) => <div key={i} className={`qc-msg ${m.role}`}>{m.content}</div>)}
        <div ref={end} />
      </div>
      <form className="qc-form" onSubmit={send}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Ask anything..." maxLength={1000} />
        <button disabled={busy}>Send</button>
      </form>
    </div>
  );
}
