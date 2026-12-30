import { useCallback, useEffect, useRef, useState } from "react";
import { DS } from "../../styles/ds";
import { API_URL } from "../../config/api";
import { validateFields, focusFirstInvalidField, handleEnterNextField } from "../../utils/formValidation";
import RazorpayCheckout from "../../components/RazorpayCheckout";
import {
  FARM_INPUT_CATEGORIES,
  getRecommendedCategoryIds,
  getVisibleFarmInputs,
} from "../../data/farmInputsCatalog";
import {
  Search, Sprout, FlaskConical, ShieldCheck, Truck, Droplets, Leaf,
  Flower2, HardHat, Package, Wheat, ShoppingCart, AlertTriangle,
  CheckCircle2, MapPin, CreditCard, Lightbulb, Send, Banknote,
  Smartphone, Landmark, RefreshCw, Star, X, SlidersHorizontal, Zap, Milk
} from "lucide-react";

const CATEGORY_ICONS = {
  Sprout,
  FlaskConical,
  ShieldCheck,
  Truck,
  Droplets,
  Leaf,
  Flower2,
  HardHat,
  Package,
  Wheat,
  SlidersHorizontal,
  Zap,
  Milk,
};

const CATEGORIES = FARM_INPUT_CATEGORIES.map((c) => ({
  ...c,
  Icon: CATEGORY_ICONS[c.iconKey] || Package,
}));

/* ── Stars ── */
const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={11}
          fill={i < full ? "#b45309" : "none"}
          color={i < full ? "#b45309" : "#94a3b8"}
        />
      ))}
      <span style={{ color: "#7a8fa6", marginLeft: 4, fontSize: 11 }}>{rating}</span>
    </span>
  );
};

/* ── Stock badge ── */
const StockBadge = ({ stock }) => {
  const cfg = {
    in:  { label: "In Stock",    cls: "badge-green" },
    low: { label: "Low Stock",   cls: "badge-amber" },
    out: { label: "Out of Stock",cls: "badge-red"   },
  }[stock] || { label: "In Stock", cls: "badge-green" };
  return <span className={`badge ${cfg.cls}`} style={{ fontSize: 10 }}>{cfg.label}</span>;
};

/* ── Product card ── */
function ProductCard({ item, onAdd, onQuickView }) {
  const disabled = item.stock === "out";
  return (
    <div className="item-card" style={{ cursor: "pointer" }} onClick={() => onQuickView(item)}>
      {/* Image area */}
      <div style={{
        height: 90, borderRadius: 10,
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 44, lineHeight: 1, position: "relative",
        overflow: "hidden", flexShrink: 0,
      }}>
        {item.img}
        {disabled && (
          <div style={{
            position: "absolute", inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 700, color: "#dc2626",
          }}>OUT OF STOCK</div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
        <div className="item-name" style={{ lineHeight: 1.3 }}>{item.name}</div>
        <div className="item-brand">by {item.brand}</div>
        <Stars rating={item.rating} />
        <StockBadge stock={item.stock} />
      </div>

      {/* Price + Add */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 4 }}>
        <div>
          <div className="item-price">₹{item.price.toLocaleString("en-IN")}</div>
          <div className="item-unit">per {item.unit}</div>
        </div>
        <button
          className={disabled ? "btn-ghost" : "btn-green"}
          style={{ padding: "8px 14px", fontSize: 12, fontWeight: 700, opacity: disabled ? 0.45 : 1 }}
          disabled={disabled}
          onClick={(e) => { e.stopPropagation(); if (!disabled) onAdd(item); }}
        >
          {disabled ? "—" : "+ Add"}
        </button>
      </div>
    </div>
  );
}

/* ── Quick View Modal ── */
function QuickViewModal({ item, onClose, onAdd }) {
  const disabled = item.stock === "out";
  // Escape key
  useEffect(() => {
    const fn = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box" style={{ maxWidth: 420 }}>
        {/* image */}
        <div style={{
          height: 120, borderRadius: 12, marginBottom: 20,
          background: "#f8fafc", border: "1px solid #e2e8f0",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56,
        }}>{item.img}</div>

        {/* info */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
          <div className="modal-title" style={{ fontSize: 18, marginBottom: 0 }}>{item.name}</div>
          <button
            onClick={onClose}
            style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, color: "#64748b", cursor: "pointer", width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}
          ><X size={16} /></button>
        </div>

        <div style={{ fontSize: 13, color: "#64748b", marginBottom: 10 }}>by {item.brand}</div>
        <Stars rating={item.rating} />

        <div style={{ margin: "12px 0", display: "flex", gap: 8, alignItems: "center" }}>
          <StockBadge stock={item.stock} />
          <span style={{ fontSize: 12, color: "#64748b" }}>/ {item.unit}</span>
        </div>

        <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.6, marginBottom: 16 }}>{item.desc}</div>

        <div style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", fontFamily: "'Space Grotesk',sans-serif", marginBottom: 16 }}>
          ₹{item.price.toLocaleString("en-IN")}
          <span style={{ fontSize: 13, color: "#7a8fa6", fontWeight: 400, marginLeft: 6 }}>per {item.unit}</span>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Close</button>
          <button
            className={disabled ? "btn-ghost" : "btn-green"}
            style={{ flex: 2, justifyContent: "center", opacity: disabled ? 0.45 : 1 }}
            disabled={disabled}
            onClick={() => { if (!disabled) { onAdd(item); onClose(); } }}
          >
            {disabled ? "Out of Stock" : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><ShoppingCart size={15} /> Add to Cart</span>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────── */
export default function BuyInputs() {
  const [activeCategory, setActiveCategory] = useState("seeds");
  const [cart,           setCart]           = useState([]);
  const [search,         setSearch]         = useState("");
  const [sortBy,         setSortBy]         = useState("featured");
  const [toast,          setToast]          = useState("");
  const [showCheckout,   setShowCheckout]   = useState(false);
  const [placing,        setPlacing]        = useState(false);
  const [orderSuccess,   setOrderSuccess]   = useState(null);
  // { orderId, rzpData } — set after DB order created, triggers Razorpay popup
  const [pendingRzpOrder,setPendingRzpOrder]= useState(null);
  const [paymentError,   setPaymentError]   = useState("");
  const formRef = useRef(null);
  const [form,           setForm]           = useState({ name: "", phone: "", address: "", city: "", payment: "cod" });
  const [formError,      setFormError]      = useState("");
  const [fieldErrors,    setFieldErrors]    = useState({});
  const [quickView,      setQuickView]      = useState(null);
  const [farm,           setFarm]           = useState(null);

  const user = JSON.parse(localStorage.getItem("agroconnect_user") || "{}");

  // Load farm profile for personalised recommendations
  useEffect(() => {
    const token = localStorage.getItem("agroconnect_token");
    if (!token) return;
    fetch(`${API_URL}/api/profile/farm`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.farm) setFarm(d.farm); })
      .catch(() => {});
  }, []);

  // Derive recommended categories from farm's crop / previousCrop
  const recommendedCatIds = getRecommendedCategoryIds(
    farm?.previousCrop || farm?.mainCrop || ""
  );

  /* ── Cart ─────────────────────────────────────────────────────── */
  const addToCart = (item) => {
    if (item.stock === "out") return;
    setCart(prev => {
      const ex = prev.find(c => c.id === item.id);
      if (ex) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
    setToast(`${item.name} added to cart`);
    setTimeout(() => setToast(""), 2500);
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(c => c.id !== id));
  const updateQty = (id, delta) =>
    setCart(prev => prev.map(c => c.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c));

  const totalAmount = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const totalItems  = cart.reduce((s, c) => s + c.qty, 0);
  const deliveryFee = totalAmount >= 2000 ? 0 : 150;

  /* ── Form ─────────────────────────────────────────────────────── */
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    const v = name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setForm(p => ({ ...p, [name]: v }));
    if (fieldErrors[name]) setFieldErrors(p => ({ ...p, [name]: "" }));
    if (formError) setFormError("");
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const { valid, errors, firstInvalidKey } = validateFields(form, {
      name: { required: "Please fill in this field" },
      phone: { required: "Please enter a 10-digit mobile number", phone: true },
      address: { required: "Please fill in your delivery address" },
      city: { required: "Please fill in your city or district" },
    });
    if (!valid) {
      setFieldErrors(errors);
      setFormError(errors[firstInvalidKey] || "Please fill all required fields.");
      focusFirstInvalidField(formRef.current, firstInvalidKey);
      return;
    }
    setFieldErrors({});
    if (placing) return; // duplicate-click guard
    setFormError(""); setPaymentError(""); setPlacing(true);

    try {
      const token = localStorage.getItem("agroconnect_token");

      // Step 1: Create application order in DB.
      //   - Backend calculates totalAmount from items — we never trust frontend total.
      //   - paymentMethod: "cod" or "razorpay"
      const isOnline = form.payment !== "cod";
      const r = await fetch(`${API_URL}/api/inputs/order`, {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: cart.map(c => ({ name: c.name, brand: c.brand, qty: c.qty, price: c.price, unit: c.unit })),
          delivery: { name: form.name, phone: form.phone, address: form.address, city: form.city },
          paymentMethod: isOnline ? "razorpay" : "cod",
        }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) {
        setFormError(d.message || "Failed to place order. Please try again.");
        setPlacing(false);
        return;
      }

      const dbOrderId  = d.orderId;
      const dbTotal    = d.totalAmount; // authoritative total from backend

      // ── COD: instant success ──────────────────────────────────────────────
      if (!isOnline) {
        setOrderSuccess({ orderId: dbOrderId, totalAmount: dbTotal, items: cart, delivery: form, payment: "cod" });
        setCart([]); setShowCheckout(false);
        setPlacing(false);
        return;
      }

      // ── Online (Razorpay): Step 2 — get Razorpay checkout data ───────────
      //   Amount is read from DB by the backend — frontend cannot inject amount.
      const rzpRes = await fetch(`${API_URL}/api/inputs/payment/create-order`, {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ orderId: String(dbOrderId) }),
      });
      const rzpData = await rzpRes.json();
      if (!rzpRes.ok || !rzpData.success) {
        setFormError(rzpData.message || "Payment initiation failed. Your order is saved — use retry later.");
        setPlacing(false);
        return;
      }

      // Step 3: Open Razorpay popup (handled by RazorpayCheckout via pendingRzpOrder).
      //   Do NOT show success yet — success is only shown after backend verification.
      setShowCheckout(false);
      setPendingRzpOrder({
        orderId:  String(dbOrderId),
        rzpData,  // { razorpayOrderId, amount, currency, keyId }
        snapshot: { totalAmount: dbTotal, items: cart, delivery: form, payment: "razorpay" },
      });
    } catch {
      setFormError("Network error. Please check your connection and try again.");
    } finally {
      setPlacing(false);
    }
  };

  // Called by RazorpayCheckout after backend payment verification succeeds.
  const onRzpSuccess = useCallback((orderId) => {
    if (!pendingRzpOrder) return;
    setOrderSuccess({
      orderId,
      totalAmount: pendingRzpOrder.snapshot.totalAmount,
      items:       pendingRzpOrder.snapshot.items,
      delivery:    pendingRzpOrder.snapshot.delivery,
      payment:     "razorpay",
    });
    setCart([]);
    setPendingRzpOrder(null);
    setPaymentError("");
  }, [pendingRzpOrder]);

  // Called by RazorpayCheckout on failure or popup dismiss.
  const onRzpFailure = useCallback((msg) => {
    setPendingRzpOrder(null);
    setPaymentError(msg || "Payment was not completed. Your order is saved — you can retry payment from your orders.");
  }, []);

  /* ── Filtered & sorted product list ───────────────────────────── */
  const activeItems = getVisibleFarmInputs({
    categories: CATEGORIES,
    activeCategory,
    search,
    sort: sortBy,
  });

  /* ── All-products count for stats ────────────────────────────── */
  const totalProductCount = CATEGORIES.reduce((s, c) => s + c.items.length, 0);

  /* ═══════════════════════════════════════════════════════════════
     RENDER
  ═════════════════════════════════════════════════════════════════ */
  return (
    <>
      <style>{DS + `
        /* ── Category tabs ── */
        .cat-tabs { display:flex; gap:7px; flex-wrap:wrap; margin-bottom:24px; }
        .cat-tab {
          padding:7px 14px; border-radius:10px; font-size:12px; font-weight:600;
          cursor:pointer; border:1px solid var(--border);
          background:var(--surface); color:#475569;
          transition:all 0.18s; white-space:nowrap;
        }
        .cat-tab.active  { background:var(--green-dim); color:#15803d; border-color:rgba(34,197,94,0.2); }
        .cat-tab:hover:not(.active) { border-color:var(--border2); color:var(--text); }

        /* ── Product grid ── */
        .item-grid {
          display:grid;
          grid-template-columns:repeat(auto-fill,minmax(200px,1fr));
          gap:14px;
        }
        @media(max-width:640px){
          .item-grid { grid-template-columns:1fr 1fr; gap:10px; }
        }
        @media(max-width:400px){
          .item-grid { grid-template-columns:1fr; }
        }

        /* ── Product card ── */
        .item-card {
          background:var(--surface); border:1px solid var(--border);
          border-radius:16px; padding:16px;
          display:flex; flex-direction:column; gap:8px;
          transition:border-color 0.2s,transform 0.2s,box-shadow 0.18s;
        }
        .item-card:hover {
          border-color:rgba(34,197,94,0.28);
          transform:translateY(-2px);
          box-shadow:0 10px 32px rgba(0,0,0,0.45);
        }
        .item-name  { font-size:13px; font-weight:700; color:#0f172a; line-height:1.3; }
        .item-brand { font-size:11px; color:#475569; }
        .item-price { font-family:'Space Grotesk',sans-serif; font-size:18px; font-weight:800; color:#15803d; }
        .item-unit  { font-size:10px; color:#475569; }

        /* ── Badge ── */
        .badge { display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:5px; font-size:11px; font-weight:600; }
        .badge-green  { background:rgba(34,197,94,0.12);  color:#15803d; border:1px solid rgba(34,197,94,0.2);  }
        .badge-amber  { background:#fef3c7; color:#b45309; border:1px solid #fde68a; }
        .badge-red    { background:rgba(239,68,68,0.12);  color:#dc2626; border:1px solid rgba(239,68,68,0.2);  }

        /* ── Toast ── */
        .toast {
          position:fixed; bottom:28px; right:28px;
          background:rgba(34,197,94,0.14); border:1px solid rgba(34,197,94,0.3);
          color:#15803d; padding:12px 20px; border-radius:12px;
          font-size:14px; font-weight:600; z-index:9998;
          backdrop-filter:blur(12px); animation:slideUp 0.3s ease;
        }
        @keyframes slideUp { from{transform:translateY(20px);opacity:0} to{transform:translateY(0);opacity:1} }

        /* ── Modal ── */
        .modal-overlay {
          position:fixed; inset:0; background:rgba(15,23,42,0.45); z-index:9999;
          display:flex; align-items:center; justify-content:center;
          padding:20px; backdrop-filter:blur(6px);
        }
        .modal-box {
          background:#ffffff; border:1px solid #e2e8f0;
          border-radius:24px; padding:28px; width:100%; max-width:460px;
          max-height:90vh; overflow-y:auto; animation:fadeIn 0.2s ease;
          box-shadow:0 20px 40px rgba(0,0,0,0.12);
        }
        @keyframes fadeIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
        .modal-title { font-family:'Space Grotesk',sans-serif; font-size:20px; font-weight:800; color:#0f172a; margin-bottom:4px; }
        .modal-sub { font-size:13px; color:#475569; margin-bottom:20px; }

        /* Checkout form */
        .checkout-fields { display:flex; flex-direction:column; gap:14px; margin-bottom:20px; }
        .pay-opts { display:flex; gap:10px; flex-wrap:wrap; }
        .pay-opt { flex:1; min-width:100px; padding:11px; border-radius:12px; border:1px solid var(--border); background:var(--surface); cursor:pointer; text-align:center; font-size:12px; font-weight:600; color:#475569; transition:all 0.2s; }
        .pay-opt.selected { border-color:rgba(34,197,94,0.3); background:var(--green-dim); color:#15803d; }

        /* Success */
        .success-wrap { text-align:center; padding:40px 20px; }
        .success-icon { font-size:64px; margin-bottom:16px; animation:pop 0.4s ease; }
        @keyframes pop { from{transform:scale(0.5);opacity:0} to{transform:scale(1);opacity:1} }
        .success-title { font-family:'Space Grotesk',sans-serif; font-size:26px; font-weight:800; color:#15803d; margin-bottom:8px; }
        .success-sub { font-size:14px; color:#475569; margin-bottom:24px; }
        .order-id-badge { display:inline-block; padding:8px 20px; background:rgba(34,197,94,0.08); border:1px solid rgba(34,197,94,0.2); border-radius:100px; font-size:13px; color:#15803d; font-weight:700; margin-bottom:20px; }

        /* Cart qty */
        .qty-ctrl { display:flex; align-items:center; gap:8px; }
        .qty-btn { width:24px; height:24px; border-radius:6px; border:1px solid var(--border); background:var(--surface); color:#0f172a; cursor:pointer; font-size:14px; display:flex; align-items:center; justify-content:center; transition:background 0.15s; }
        .qty-btn:hover { background:var(--surface2); }

        /* Recommendation bar */
        .rec-bar {
          display:flex; gap:8px; flex-wrap:wrap;
          padding:14px 18px; border-radius:14px;
          background:#f0fdf4; border:1px solid rgba(34,197,94,0.14);
          margin-bottom:20px; align-items:center;
        }

        /* Layout: products + cart side panel */
        .shop-layout { display:grid; grid-template-columns:1fr 290px; gap:24px; align-items:start; }
        @media(max-width:900px) { .shop-layout { grid-template-columns:1fr; } }
      `}</style>

      {toast && <div className="toast" style={{ display: "flex", alignItems: "center", gap: 8 }}><CheckCircle2 size={16} color="#16a34a" /> {toast}</div>}
      {quickView && <QuickViewModal item={quickView} onClose={() => setQuickView(null)} onAdd={(item) => { addToCart(item); setToast(`${item.name} added to cart`); }} />}

      {/* ── Payment error after Razorpay dismissal / failure ─────────────── */}
      {paymentError && !orderSuccess && (
        <div className="modal-overlay" onClick={() => setPaymentError("")}>
          <div className="modal-box" style={{ textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
              <AlertTriangle size={48} color="#ef4444" />
            </div>
            <div className="modal-title" style={{ color: "#dc2626", marginBottom: 8 }}>Payment Not Completed</div>
            <div style={{ fontSize: 14, color: "var(--text2)", marginBottom: 24, lineHeight: 1.6 }}>{paymentError}</div>
            <button className="btn-green" onClick={() => setPaymentError("")}>OK</button>
          </div>
        </div>
      )}

      {/* ── Razorpay popup (opened after DB order created for online payments) */}
      {pendingRzpOrder && (
        <RazorpayCheckout
          orderId={pendingRzpOrder.orderId}
          amount={pendingRzpOrder.snapshot.totalAmount}
          orderDesc={`AgroConnect 360 — ${pendingRzpOrder.snapshot.items.length} farm input(s)`}
          userName={user.name || form.name || ""}
          userEmail={user.email || ""}
          userPhone={form.phone || ""}
          onSuccess={onRzpSuccess}
          onFailure={onRzpFailure}
          preloadedData={pendingRzpOrder.rzpData}
          verifyEndpoint={`${API_URL}/api/inputs/payment/verify`}
          autoOpen={true}
        >
          <span style={{ display: "none" }} />
        </RazorpayCheckout>
      )}


      {/* ══ ORDER SUCCESS ══════════════════════════════════════════ */}
      {orderSuccess && (
        <div className="success-wrap">
          <div className="success-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle2 size={48} color="#16a34a" />
          </div>
          <div className="success-title">Order Placed Successfully!</div>
          <div className="success-sub">Your farm inputs are on the way.</div>
          <div className="order-id-badge">Order ID: {orderSuccess.orderId}</div>
          <div className="card" style={{ maxWidth: 420, margin: "0 auto 20px", textAlign: "left" }}>
            <div className="card-title" style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <Package size={18} color="#16a34a" /> Order Summary
            </div>
            {orderSuccess.items.map(item => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span>{item.name} × {item.qty}</span>
                <span style={{ color: "#15803d", fontWeight: 700 }}>₹{(item.price * item.qty).toLocaleString("en-IN")}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontWeight: 800, fontSize: 16 }}>
              <span>Total (incl. delivery)</span>
              <span style={{ color: "#15803d" }}>₹{orderSuccess.totalAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <div style={{ padding: "12px 20px", background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
              <MapPin size={15} color="#16a34a" /> Delivery to: <strong style={{ color: "#0f172a" }}>{orderSuccess.delivery.city}</strong>
            </div>
            <div style={{ padding: "12px 20px", background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
              <CreditCard size={15} color="#16a34a" /> Payment: <strong style={{ color: "#0f172a" }}>
                {orderSuccess.payment === "cod" ? "Cash on Delivery" : "Paid Online (Razorpay)"}
              </strong>
            </div>
          </div>
          <button className="btn-green" style={{ marginTop: 28, padding: "14px 32px", display: "inline-flex", alignItems: "center", gap: 8 }} onClick={() => setOrderSuccess(null)}>
            <ShoppingCart size={16} /> Continue Shopping
          </button>
        </div>
      )}

      {/* ══ MAIN SHOP ══════════════════════════════════════════════ */}
      {!orderSuccess && (
        <>
          {/* Page header */}
          <div className="pg-head">
            <div>
              <div className="eyebrow">Farmer Store</div>
              <h1 className="pg-title"><ShoppingCart size={22} strokeWidth={2} style={{ marginRight: 8, color: "#16a34a", verticalAlign: "middle" }} />Buy Farm Inputs</h1>
              <p className="pg-sub">
                {totalProductCount} products across {CATEGORIES.length} categories — delivered to your farm.
              </p>
            </div>
            {cart.length > 0 && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, color: "var(--text2)", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }}><ShoppingCart size={14} /> {totalItems} items</div>
                <div style={{ fontWeight: 800, color: "#0f172a", fontSize: 18 }}>₹{totalAmount.toLocaleString("en-IN")}</div>
              </div>
            )}
          </div>

          {/* ── Personalised recommendation bar ── */}
          {farm && farm.previousCrop ? (
            <div className="rec-bar">
              <span style={{ fontSize: 12, color: "#15803d", fontWeight: 700, marginRight: 4, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Sprout size={14} /> Recommended for {farm.previousCrop}:
              </span>
              {recommendedCatIds.length > 0 ? (
                recommendedCatIds.map(cid => {
                  const cat = CATEGORIES.find(c => c.id === cid);
                  if (!cat) return null;
                  return (
                    <button
                      key={cid}
                      style={{
                        padding: "4px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                        background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.2)",
                        color: "#15803d", transition: "all 0.15s",
                      }}
                      onClick={() => { setActiveCategory(cid); setSearch(""); }}
                    >
                      {cat.Icon && <cat.Icon size={12} strokeWidth={1.75} style={{ verticalAlign: "middle", marginRight: 4 }} />}{cat.label}
                    </button>
                  );
                })
              ) : (
                <span style={{ fontSize: 12, color: "var(--text2)" }}>
                  Browse categories below to find inputs for your farm.
                </span>
              )}
            </div>
          ) : !farm ? (
            <div style={{ padding: "12px 16px", borderRadius: 12, background: "#f8fafc", border: "1px solid var(--border)", marginBottom: 20, fontSize: 13, color: "var(--text2)", display: "flex", alignItems: "center", gap: 8 }}>
              <Lightbulb size={16} color="#16a34a" style={{ flexShrink: 0 }} />
              <span><strong style={{ color: "#0f172a" }}>Complete your Farm Profile</strong> to get personalised input recommendations for your crops.</span>
            </div>
          ) : null}

          {/* ── Search & Sort ── */}
          <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
            <input
              className="field-input"
              placeholder="Search products, brands, categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ maxWidth: 420, flex: "1 1 240px" }}
            />
            <select
              aria-label="Sort products"
              className="field-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ width: "auto", minWidth: 185, cursor: "pointer" }}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            {search && (
              <button className="btn-ghost" onClick={() => setSearch("")} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <X size={14} /> Clear
              </button>
            )}
          </div>

          {/* ── Category tabs ── */}
          {!search && (
            <div className="cat-tabs">
              <button
                className={`cat-tab ${activeCategory === "all" ? "active" : ""}`}
                onClick={() => setActiveCategory("all")}
              >
                <Package size={14} strokeWidth={1.75} style={{ verticalAlign: "middle", marginRight: 5 }} />All Products ({totalProductCount})
              </button>
              {CATEGORIES.map(c => (
                <button
                  key={c.id}
                  className={`cat-tab ${activeCategory === c.id ? "active" : ""}`}
                  onClick={() => setActiveCategory(c.id)}
                >
                  {c.Icon && <c.Icon size={14} strokeWidth={1.75} style={{ verticalAlign: "middle", marginRight: 5 }} />}{c.label} ({c.items.length})
                </button>
              ))}
            </div>
          )}

          {/* ── Category heading (when not searching) ── */}
          {!search && (() => {
            const isAll = activeCategory === "all";
            const cat = CATEGORIES.find(c => c.id === activeCategory);
            return (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
                  {isAll ? (
                    <><Package size={16} strokeWidth={1.75} style={{ verticalAlign: "middle", marginRight: 6, color: "#15803d" }} />All Farm Inputs</>
                  ) : (
                    <>{cat?.Icon && <cat.Icon size={16} strokeWidth={1.75} style={{ verticalAlign: "middle", marginRight: 6, color: "#15803d" }} />}{cat?.label}</>
                  )}
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>
                  {isAll ? `${totalProductCount} products across ${CATEGORIES.length} categories` : `${cat?.items.length} products`}
                </div>
              </div>
            );
          })()}

          {/* ── Search heading ── */}
          {search && (
            <div style={{ marginBottom: 16, fontSize: 14, color: "var(--text2)" }}>
              {activeItems.length} result{activeItems.length !== 1 ? "s" : ""} for "<strong style={{ color: "#0f172a" }}>{search}</strong>"
            </div>
          )}

          {/* ── Products + Cart side panel ── */}
          <div className={cart.length > 0 ? "shop-layout" : ""}>
            {/* Products grid */}
            <div className="item-grid">
              {activeItems.map(item => (
                <ProductCard
                  key={item.id}
                  item={item}
                  onAdd={addToCart}
                  onQuickView={setQuickView}
                />
              ))}
              {activeItems.length === 0 && (
                <div style={{ gridColumn: "1/-1" }} className="card empty-state">
                  <div className="empty-emoji"><Search size={40} strokeWidth={1.5} color="#bbf7d0" /></div>
                  <div className="empty-title">No results for "{search}"</div>
                  <div className="empty-sub">Try: tomato, fertilizer, sprayer, drip, gloves…</div>
                </div>
              )}
            </div>

            {/* ── Cart side panel ── */}
            {cart.length > 0 && (
              <div className="card" style={{ position: "sticky", top: 24 }}>
                <div className="card-title" style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <ShoppingCart size={18} color="#16a34a" /> Cart ({totalItems})
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
                  {cart.map(c => (
                    <div key={c.id} style={{ padding: "10px 12px", background: "var(--surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", flex: 1, lineHeight: 1.3 }}>{c.name}</div>
                        <button
                          onClick={() => removeFromCart(c.id)}
                          style={{ background: "rgba(239,68,68,0.1)", border: "none", borderRadius: 6, padding: "2px 4px", color: "#dc2626", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", marginLeft: 6 }}
                        ><X size={12} /></button>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div className="qty-ctrl">
                          <button className="qty-btn" onClick={() => updateQty(c.id, -1)}>−</button>
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", minWidth: 18, textAlign: "center" }}>{c.qty}</span>
                          <button className="qty-btn" onClick={() => updateQty(c.id, 1)}>+</button>
                        </div>
                        <span style={{ fontWeight: 800, color: "#15803d", fontSize: 13 }}>₹{(c.qty * c.price).toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text2)", marginBottom: 3 }}>
                    <span>Subtotal</span>
                    <span>₹{totalAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text2)", marginBottom: 8 }}>
                    <span>Delivery</span>
                    <span style={{ color: deliveryFee === 0 ? "#16a34a" : undefined }}>{deliveryFee === 0 ? "FREE" : "₹150"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 15 }}>
                    <span>Total</span>
                    <span style={{ color: "#15803d" }}>₹{(totalAmount + deliveryFee).toLocaleString("en-IN")}</span>
                  </div>
                  {deliveryFee > 0 && (
                    <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 6, textAlign: "center" }}>
                      Add ₹{(2000 - totalAmount).toLocaleString("en-IN")} more for free delivery
                    </div>
                  )}
                </div>

                <button
                  className="btn-green"
                  style={{ width: "100%", justifyContent: "center", padding: "13px", fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}
                  onClick={() => setShowCheckout(true)}
                >
                  <Send size={16} /> Place Order
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* ══ CHECKOUT MODAL ════════════════════════════════════════ */}
      {showCheckout && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCheckout(false)}>
          <div className="modal-box">
            <div className="modal-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Package size={20} color="#16a34a" /> Confirm Your Order
            </div>
            <div className="modal-sub">Enter delivery details to place your order.</div>

            {/* Mini summary */}
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "12px 16px", marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <ShoppingCart size={13} /> {totalItems} items
              </div>
              {cart.map(c => (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text2)", marginBottom: 3 }}>
                  <span>{c.name} × {c.qty}</span>
                  <span style={{ color: "#15803d" }}>₹{(c.price * c.qty).toLocaleString("en-IN")}</span>
                </div>
              ))}
              <div style={{ borderTop: "1px solid var(--border)", marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 14 }}>
                <span>Total (incl. delivery)</span>
                <span style={{ color: "#15803d" }}>₹{(totalAmount + deliveryFee).toLocaleString("en-IN")}</span>
              </div>
            </div>

            {formError && <div className="alert-error" style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}><AlertTriangle size={16} /> {formError}</div>}

            <form
              ref={formRef}
              onSubmit={handlePlaceOrder}
              onKeyDown={(e) => handleEnterNextField(e, ["name", "phone", "address", "city"])}
              noValidate
            >
              <div className="checkout-fields">
                <div>
                  <label className="field-label">Full Name *</label>
                  <input name="name" className={`field-input${fieldErrors.name ? " field-input-error" : ""}`} required value={form.name} onChange={handleFormChange} placeholder="Your name" />
                  {fieldErrors.name && <div className="field-error-text">{fieldErrors.name}</div>}
                </div>
                <div>
                  <label className="field-label">Phone Number *</label>
                  <input name="phone" className={`field-input${fieldErrors.phone ? " field-input-error" : ""}`} type="tel" required value={form.phone} onChange={handleFormChange} placeholder="9876543210" maxLength={10} />
                  {fieldErrors.phone && <div className="field-error-text">{fieldErrors.phone}</div>}
                </div>
                <div>
                  <label className="field-label">Delivery Address *</label>
                  <input name="address" className={`field-input${fieldErrors.address ? " field-input-error" : ""}`} required value={form.address} onChange={handleFormChange} placeholder="House/Farm address, Village" />
                  {fieldErrors.address && <div className="field-error-text">{fieldErrors.address}</div>}
                </div>
                <div>
                  <label className="field-label">City / District *</label>
                  <input name="city" className={`field-input${fieldErrors.city ? " field-input-error" : ""}`} required value={form.city} onChange={handleFormChange} placeholder="e.g. Bangalore, Karnataka" />
                  {fieldErrors.city && <div className="field-error-text">{fieldErrors.city}</div>}
                </div>
                <div>
                  <label className="field-label">Payment Method *</label>
                  <div className="pay-opts">
                    {[
                      { val: "cod", label: "Cash on Delivery", Icon: Banknote },
                      { val: "upi", label: "UPI", Icon: Smartphone },
                      { val: "bank", label: "Bank Transfer", Icon: Landmark }
                    ].map(({ val, label, Icon }) => (
                      <div key={val} className={`pay-opt ${form.payment === val ? "selected" : ""}`} onClick={() => setForm(p => ({ ...p, payment: val }))} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <Icon size={16} /> {label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setShowCheckout(false)}>← Back</button>
                <button type="submit" className="btn-green" style={{ flex: 2, justifyContent: "center", padding: "13px" }} disabled={placing}>
                  {placing ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><RefreshCw size={14} className="animate-spin" /> Placing…</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><CheckCircle2 size={14} /> Confirm Order</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
