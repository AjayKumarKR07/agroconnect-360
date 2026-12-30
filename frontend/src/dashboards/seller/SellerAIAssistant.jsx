import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../config/api";
import { formatAiMarkdown } from "../../utils/formatMarkdown";
import AssistantLanguageSelect from "../../components/AssistantLanguageSelect";
import {
  getAssistantLocaleCopy,
  getLanguageMeta,
  loadSavedAssistantLanguage,
  saveAssistantLanguage,
  shouldRefreshGreeting,
} from "../../utils/regionalLanguages";
import { 
  Package, 
  ShoppingCart, 
  IndianRupee, 
  TrendingUp, 
  LayoutDashboard,
  BarChart2,
  CircleDollarSign,
  Receipt,
  Truck,
  Handshake,
  ClipboardList,
  HelpCircle,
  Store,
  User,
  Trash2,
  Send,
  Loader2
} from "lucide-react";

/* ═══════════════════════════════════════════════════════
   SELLER-SPECIFIC QUICK PROMPTS
═══════════════════════════════════════════════════════ */
const QUICK_PROMPTS = [
  { icon: BarChart2, text: "Best crops to procure this season?" },
  { icon: CircleDollarSign, text: "Current wholesale price of tomato?" },
  { icon: Receipt, text: "GST on agricultural products?" },
  { icon: Package, text: "How to manage bulk inventory?" },
  { icon: Truck, text: "Cold chain logistics costs in India?" },
  { icon: TrendingUp, text: "High-margin crops for resale?" },
  { icon: Handshake, text: "How to negotiate with farmers?" },
  { icon: ClipboardList, text: "How to use the Procurement page?" },
];

const TOPIC_CARDS = [
  {
    icon: ShoppingCart,
    title: "Procurement",
    desc: "Sourcing, bulk pricing, seasonal availability",
    prompts: ["Best Kharif crops to source?", "How to evaluate a farmer supplier?", "Minimum order quantity for onions?"],
  },
  {
    icon: BarChart2,
    title: "Market Prices",
    desc: "APMC rates, wholesale trends, margins",
    prompts: ["Current wholesale price of potato?", "Wheat market trend this season?", "Mango procurement margin?"],
  },
  {
    icon: Package,
    title: "Inventory & Logistics",
    desc: "Stock management, cold chain, transport",
    prompts: ["Cold storage cost per quintal?", "How long can I store onions?", "Truck freight rates per ton?"],
  },
  {
    icon: HelpCircle,
    title: "Portal Help",
    desc: "How to use AgroConnect Seller Portal",
    prompts: ["How to place a bulk order?", "How to track my orders?", "How to read my revenue report?"],
  },
];

/* ═══════════════════════════════════════════════════════
   STYLES
═══════════════════════════════════════════════════════ */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700;800&display=swap');

  .sai-layout {
    display: grid;
    grid-template-columns: 260px 1fr;
    gap: 20px;
    height: calc(100vh - 140px);
    min-height: 580px;
  }

  /* ── Sidebar ── */
  .sai-sidebar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
  }
  .sai-sidebar::-webkit-scrollbar { width: 0; }

  .sai-topic-card {
    padding: 14px 16px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    cursor: default;
    transition: border-color 0.2s, background 0.2s;
  }
  .sai-topic-card:hover { background: #f8fafc; border-color: #cbd5e1; }

  .sai-topic-icon { font-size: 20px; margin-bottom: 6px; }
  .sai-topic-title { font-family: 'Space Grotesk',sans-serif; font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 2px; }
  .sai-topic-desc { font-size: 11px; color: #64748b; margin-bottom: 10px; }
  .sai-topic-prompt {
    display: block; width: 100%;
    text-align: left; background: none; border: none;
    color: #64748b; font-size: 11.5px;
    font-family: 'Inter',sans-serif; font-weight: 500;
    padding: 5px 0; cursor: pointer; border-radius: 5px;
    transition: color 0.15s;
  }
  .sai-topic-prompt:hover { color: #7c3aed; }
  .sai-topic-prompt::before { content: '› '; color: rgba(167,139,250,0.4); }

  /* ── Chat pane ── */
  .sai-chat {
    display: flex;
    flex-direction: column;
    border-radius: 18px;
    overflow: hidden;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    position: relative;
  }

  /* No grid overlay needed for light theme */

  /* ── Header ── */
  .sai-header {
    position: relative; z-index: 2;
    padding: 16px 22px;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
    display: flex; align-items: center; justify-content: space-between;
    flex-wrap: wrap; gap: 10px;
    flex-shrink: 0;
  }
  .sai-avatar-wrap {
    width: 40px; height: 40px; border-radius: 12px;
    background: #f3e8ff;
    border: 1px solid #e9d5ff;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; flex-shrink: 0;
  }
  .sai-status-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: #7c3aed;
    animation: saiDot 1.8s ease infinite;
  }
  @keyframes saiDot { 0%,100%{opacity:1} 50%{opacity:0.4} }

  /* ── Body ── */
  .sai-body {
    flex:1; overflow-y:auto; padding:22px 22px 10px;
    display:flex; flex-direction:column; gap:18px;
    position:relative; z-index:1;
  }
  .sai-body::-webkit-scrollbar { width:3px; }
  .sai-body::-webkit-scrollbar-track { background:transparent; }
  .sai-body::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:2px; }

  .sai-msg-row { display:flex; gap:10px; align-items:flex-start; }
  .sai-msg-row.user { flex-direction:row-reverse; }

  .sai-msg-avatar {
    width:32px; height:32px; border-radius:50%;
    display:flex; align-items:center; justify-content:center;
    font-size:14px; flex-shrink:0; margin-top:2px;
  }
  .sai-msg-avatar.ai   { background:#f3e8ff; border:1px solid #e9d5ff; }
  .sai-msg-avatar.user { background:#ede9fe; border:1px solid #ddd6fe; }

  .sai-bubble-wrap { max-width:76%; display:flex; flex-direction:column; }
  .sai-msg-row.user .sai-bubble-wrap { align-items:flex-end; }

  .sai-bubble {
    padding:12px 16px; font-size:13.5px; line-height:1.78;
    word-break:break-word; font-family:'Inter',sans-serif;
  }
  .sai-bubble.ai {
    background:#ffffff;
    border:1px solid #e2e8f0;
    border-radius:4px 14px 14px 14px;
    color:#0f172a;
    box-shadow:0 1px 3px rgba(0,0,0,0.04);
  }
  .sai-bubble.user {
    background:linear-gradient(135deg,#7c3aed,#9333ea);
    border-radius:14px 4px 14px 14px;
    color:#ffffff;
    box-shadow:0 2px 8px rgba(124,58,237,0.3);
  }

  .sai-msg-meta {
    font-size:10px; color:#94a3b8;
    margin-top:4px; padding:0 4px;
    font-family:'Inter',sans-serif;
  }

  /* Typing */
  .sai-typing-pill {
    padding:12px 16px;
    background:#ffffff; border:1px solid #e2e8f0;
    border-radius:4px 14px 14px 14px;
    display:inline-flex; align-items:center; gap:5px;
  }
  .sai-td { width:7px; height:7px; border-radius:50%; background:#7c3aed; animation:saiTd 1.2s infinite; }
  .sai-td:nth-child(2){ animation-delay:.2s; }
  .sai-td:nth-child(3){ animation-delay:.4s; }
  @keyframes saiTd{0%,80%,100%{transform:translateY(0);opacity:.35}40%{transform:translateY(-7px);opacity:1}}

  /* ── Footer ── */
  .sai-footer {
    padding:14px 18px;
    background:#ffffff;
    border-top:1px solid #e2e8f0;
    position:relative; z-index:2; flex-shrink:0;
  }
  .sai-quick-row { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:11px; }
  .sai-quick-chip {
    display:inline-flex; align-items:center; gap:5px;
    padding:5px 12px;
    background:#faf5ff;
    border:1px solid #e9d5ff;
    color:#7c3aed; border-radius:20px;
    font-size:11.5px; font-weight:600;
    cursor:pointer; transition:all 0.18s;
    font-family:'Inter',sans-serif; white-space:nowrap;
  }
  .sai-quick-chip:hover {
    background:#f3e8ff; border-color:#ddd6fe;
    color:#6d28d9; transform:translateY(-1px);
  }

  .sai-input-row {
    display:flex; gap:8px; align-items:flex-end;
    background:#f8fafc;
    border:1px solid #cbd5e1;
    border-radius:12px; padding:7px 7px 7px 15px;
    transition:border-color 0.2s, box-shadow 0.2s;
  }
  .sai-input-row:focus-within {
    border-color:#7c3aed;
    box-shadow:0 0 0 3px rgba(124,58,237,0.1);
  }
  .sai-input {
    flex:1; background:transparent; border:none; outline:none;
    color:#0f172a; font-size:14px; font-family:'Inter',sans-serif;
    resize:none; line-height:1.5; padding:4px 0; max-height:110px; overflow:auto;
  }
  .sai-input::placeholder { color:#94a3b8; }

  .sai-send-btn {
    width:38px; height:38px; border-radius:10px; border:none; cursor:pointer;
    background:#7c3aed;
    color:#ffffff; font-size:16px;
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
    transition:all 0.2s;
  }
  .sai-send-btn:hover:not(:disabled){ background:#6d28d9; transform:scale(1.05); }
  .sai-send-btn:disabled { opacity:0.35; cursor:not-allowed; transform:none; box-shadow:none; }

  .sai-clear-btn {
    display:inline-flex; align-items:center; gap:6px;
    padding:7px 13px; border-radius:9px;
    border:1px solid #fecaca;
    background:#fef2f2;
    color:#dc2626; font-size:12px; font-weight:700;
    cursor:pointer; font-family:'Inter',sans-serif;
    transition:all 0.2s;
  }
  .sai-clear-btn:hover { background:#fee2e2; border-color:#fca5a5; }

  .sai-gemini-badge {
    display:inline-flex; align-items:center; gap:5px;
    font-size:10px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase;
    background:linear-gradient(90deg,#a78bfa,#7c3aed,#6d28d9);
    -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  }

  .sai-bubble code {
    background:#f3e8ff; padding:2px 6px; border-radius:5px;
    font-family:monospace; font-size:12px; color:#7c3aed; border:1px solid #e9d5ff;
  }
  .sai-bubble strong { color:#6d28d9; }
  .sai-bubble.user strong { color:#ffffff; }
  .sai-bubble.user code { background:rgba(255,255,255,0.2); color:#ffffff; border-color:rgba(255,255,255,0.3); }

  /* Responsive */
  @media(max-width:860px) {
    .sai-layout { grid-template-columns:1fr; height:auto; }
    .sai-sidebar { flex-direction:row; flex-wrap:wrap; overflow-x:auto; overflow-y:visible; padding-bottom:4px; }
    .sai-topic-card { min-width:200px; flex:1 1 200px; }
    .sai-chat { min-height:520px; height:calc(100vh - 220px); }
    .sai-quick-row { display:none; }
  }
  @media(max-width:520px) {
    .sai-sidebar { display:none; }
    .sai-chat { height:calc(100vh - 155px); border-radius:16px; }
  }
`;

/* ═══════════════════════════════════════════════════════
   INIT MESSAGE
═══════════════════════════════════════════════════════ */
export default function SellerAIAssistant() {
  const [language, setLanguage] = useState(() => loadSavedAssistantLanguage());
  const localeCopy              = getAssistantLocaleCopy("seller", language);
  const langMeta                = getLanguageMeta(language);
  const [messages, setMessages] = useState(() => [
    {
      role: "assistant",
      text: getAssistantLocaleCopy("seller", loadSavedAssistantLanguage()).greeting,
      time: new Date(),
      dir: getLanguageMeta(loadSavedAssistantLanguage()).dir,
    },
  ]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const bottomRef               = useRef(null);
  const inputRef                = useRef(null);
  const token                   = localStorage.getItem("agroconnect_token");

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleLanguageChange = (nextLang) => {
    const savedLang = saveAssistantLanguage(nextLang);
    setLanguage(savedLang);
    if (shouldRefreshGreeting(messages)) {
      const nextCopy = getAssistantLocaleCopy("seller", savedLang);
      const nextMeta = getLanguageMeta(savedLang);
      setMessages((prev) => [{ ...prev[0], text: nextCopy.greeting, dir: nextMeta.dir }]);
    }
  };

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput("");

    const activeMeta = getLanguageMeta(language);
    const userMsg = { role: "user", text: msg, time: new Date(), dir: "auto" };
    setMessages(p => [...p, userMsg]);
    setLoading(true);

    // Build history for context (last 6 turns, excluding initial greeting)
    const history = messages
      .filter((_, idx) => idx > 0)
      .slice(-6)
      .map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));

    try {
      const r = await fetch(`${API_URL}/api/assistant/seller-chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: msg, history, language }),
      });
      const d = await r.json();
      const reply = d.reply || d.message || "Sorry, I couldn't get a response. Please try again.";
      setMessages(p => [...p, { role: "assistant", text: reply, time: new Date(), dir: activeMeta.dir }]);
    } catch {
      setMessages(p => [...p, { role: "assistant", text: "Network error. Please check your connection and try again.", time: new Date(), dir: "ltr" }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const formatTime = (d) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  const clearChat = () => {
    const nextCopy = getAssistantLocaleCopy("seller", language);
    setMessages([{ role: "assistant", text: nextCopy.clearGreeting, time: new Date(), dir: langMeta.dir }]);
    setInput("");
  };

  // Markdown-lite renderer
  const renderText = (text) => formatAiMarkdown(text);

  return (
    <>
      <style>{STYLES}</style>

      {/* Page header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>
            <span className="sai-gemini-badge">✦ Powered by Groq AI</span>
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "clamp(20px,3vw,26px)", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
            <Store size={26} color="#7c3aed" /> Seller Business AI
          </h1>
          <p style={{ fontSize: 12, color: "rgba(167,139,250,0.7)", marginTop: 4 }}>
            Procurement · Market Prices · Inventory · Business Operations
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <Link to="/seller/market-trends"
            style={{ fontSize: 12, color: "#7c3aed", background: "rgba(167,139,250,0.07)", border: "1px solid rgba(167,139,250,0.15)", padding: "7px 14px", borderRadius: 10, textDecoration: "none", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6 }}>
            <BarChart2 size={14} /> Market Trends
          </Link>
          <Link to="/seller/procurement"
            style={{ fontSize: 12, color: "#15803d", background: "rgba(74,222,128,0.07)", border: "1px solid rgba(74,222,128,0.15)", padding: "7px 14px", borderRadius: 10, textDecoration: "none", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShoppingCart size={14} /> Procurement
          </Link>
          <button className="sai-clear-btn" onClick={clearChat} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Trash2 size={14} /> Clear
          </button>
        </div>
      </div>

      {/* Layout */}
      <div className="sai-layout">
        {/* Sidebar — topic cards */}
        <div className="sai-sidebar">
          {TOPIC_CARDS.map(card => {
            const CardIcon = card.icon;
            return (
              <div key={card.title} className="sai-topic-card">
                <div className="sai-topic-icon"><CardIcon size={20} color="#7c3aed" /></div>
                <div className="sai-topic-title">{card.title}</div>
                <div className="sai-topic-desc">{card.desc}</div>
                {card.prompts.map(p => (
                  <button key={p} className="sai-topic-prompt" onClick={() => sendMessage(p)} disabled={loading}>
                    {p}
                  </button>
                ))}
              </div>
            );
          })}

          {/* Quick nav */}
          <div style={{ padding: "12px 14px", background: "#faf5ff", border: "1px solid rgba(167,139,250,0.1)", borderRadius: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "rgba(167,139,250,0.7)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>Quick Nav</div>
            {[
              { Icon: Package,         label: "Orders",      to: "/seller/orders" },
              { Icon: ShoppingCart,    label: "Procurement", to: "/seller/procurement" },
              { Icon: IndianRupee,     label: "Revenue",     to: "/seller/revenue" },
              { Icon: TrendingUp,      label: "Analytics",   to: "/seller/analytics" },
              { Icon: LayoutDashboard, label: "Dashboard",   to: "/seller/dashboard" },
            ].map(nav => (
              <Link key={nav.label} to={nav.to}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", textDecoration: "none", color: "#475569", fontSize: 12, fontWeight: 600, transition: "color 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.color = "#a78bfa"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.5)"}
              >
                <span style={{ display: "flex" }}><nav.Icon size={14} strokeWidth={1.75} /></span> {nav.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Chat pane */}
        <div className="sai-chat">
          {/* Header */}
          <div className="sai-header">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="sai-avatar-ring">
                <div className="sai-avatar-inner" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Store size={18} color="#a78bfa" />
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 14, fontWeight: 800, color: "#0f172a" }}>AgroConnect Seller AI</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                  <div className="sai-status-dot" />
                  <span style={{ fontSize: 11, color: "#7c3aed", fontWeight: 600, fontFamily: "'Inter',sans-serif" }}>Online · Groq LLaMA</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <AssistantLanguageSelect
                value={language}
                onChange={handleLanguageChange}
                portal="seller"
                disabled={loading}
              />
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "#64748b", fontFamily: "'Inter',sans-serif" }}>{messages.length - 1} messages</div>
                <div style={{ fontSize: 10, color: "rgba(167,139,250,0.4)", marginTop: 2 }}>Business specialist</div>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="sai-body">
            {messages.map((m, i) => (
              <div key={i} className={`sai-msg-row ${m.role === "user" ? "user" : ""}`}>
                <div className={`sai-msg-avatar ${m.role === "user" ? "user" : "ai"}`} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {m.role === "assistant" ? <Store size={16} color="#a78bfa" /> : <User size={16} color="#ffffff" />}
                </div>
                <div className="sai-bubble-wrap">
                  <div
                    className={`sai-bubble ${m.role === "assistant" ? "ai" : "user"}`}
                    dir={m.dir || "auto"}
                    dangerouslySetInnerHTML={{ __html: renderText(m.text) }}
                  />
                  <div className="sai-msg-meta">{formatTime(m.time)}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="sai-msg-row">
                <div className="sai-msg-avatar ai" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Store size={16} color="#a78bfa" />
                </div>
                <div className="sai-bubble-wrap">
                  <div className="sai-typing-pill">
                    <div className="sai-td" /><div className="sai-td" /><div className="sai-td" />
                  </div>
                  <div className="sai-msg-meta">{localeCopy.thinkingLabel}</div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Footer */}
          <div className="sai-footer">
            {/* Quick prompts */}
            <div className="sai-quick-row">
              {QUICK_PROMPTS.map((p, idx) => {
                const QuickIcon = p.icon;
                const promptText = localeCopy.quickPrompts?.[idx] || p.text;
                return (
                  <button
                    key={p.text}
                    className="sai-quick-chip"
                    onClick={() => sendMessage(promptText)}
                    disabled={loading}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                  >
                    <QuickIcon size={13} style={{ flexShrink: 0 }} /> <span>{promptText}</span>
                  </button>
                );
              })}
            </div>

            {/* Input */}
            <form className="sai-input-row" onSubmit={e => { e.preventDefault(); sendMessage(); }}>
              <textarea
                ref={inputRef}
                className="sai-input"
                rows={1}
                dir={langMeta.dir}
                placeholder={localeCopy.placeholder}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
                }}
                disabled={loading}
              />
              <button type="submit" className="sai-send-btn" disabled={loading || !input.trim()} title="Send (Enter)" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                {loading ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
              </button>
            </form>

            <div style={{ fontSize: 10, color: "#64748b", marginTop: 7, textAlign: "center", fontFamily: "'Inter',sans-serif" }}>
              Enter to send · Shift+Enter for new line · Verify prices at your local APMC mandi
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
