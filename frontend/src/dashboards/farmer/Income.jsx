import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { API_URL } from "../../config/api";
import { IndianRupee, CalendarDays, CheckCircle2, Scale, BarChart3, ClipboardList, Sprout, AlertTriangle, Wallet } from "lucide-react";
import { DS } from "../../styles/ds";
import {
  buildMonthlyIncomeBreakdown,
  buildIncomeByCrop,
  buildIncomeByPayment,
  formatRupeeCompact,
} from "../../utils/incomeCharts";

/* ── helpers ─────────────────────────────────────────────────────── */
const fmt  = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const na   = (v) => (v != null && v !== "" ? v : "—");

const CHART_TOOLTIP_STYLE = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  color: "#0f172a",
  boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
  fontSize: 13,
};

const PAYMENT_LABELS = {
  cod:        "Cash on Delivery",
  upi:        "UPI",
  card:       "Card",
  netbanking: "Net Banking",
  razorpay:   "Online (Razorpay)",
};

export default function Income() {
  const [summary,      setSummary]      = useState({
    totalIncome: 0, currentMonthIncome: 0,
    completedOrders: 0, totalQuantitySold: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [chartView,    setChartView]    = useState("bar");
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");

  useEffect(() => {
    const token = localStorage.getItem("agroconnect_token");
    fetch(`${API_URL}/api/orders/farmer/income`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.summary)      setSummary(d.summary);
        if (d.transactions) setTransactions(d.transactions);
        if (!d.summary)     setError(d.message || "Unable to load income");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  /* ── Chart datasets (recharts) ────────────────────────────── */
  const curYear = new Date().getFullYear();
  const curMon  = new Date().getMonth();

  const monthlyIncome = useMemo(
    () => buildMonthlyIncomeBreakdown(transactions, curYear, curMon),
    [transactions, curYear, curMon]
  );

  const cropIncome = useMemo(
    () => buildIncomeByCrop(transactions),
    [transactions]
  );

  const paymentBreakdown = useMemo(
    () => buildIncomeByPayment(transactions, PAYMENT_LABELS),
    [transactions]
  );

  const statCards = [
    { Icon: IndianRupee,  label: "Total Earnings",   value: fmt(summary.totalIncome),        color: "#15803d", glow: "#22c55e" },
    { Icon: CalendarDays, label: "This Month",       value: fmt(summary.currentMonthIncome),  color: "#0369a1", glow: "#38bdf8" },
    { Icon: CheckCircle2, label: "Completed Orders", value: summary.completedOrders,          color: "#7c3aed", glow: "#a78bfa" },
    { Icon: Scale,        label: "Qty Sold",         value: `${summary.totalQuantitySold}`,   color: "#b45309", glow: "#fbbf24" },
  ];

  return (
    <>
      <style>{DS + `
        .inc-head-row { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; margin-bottom:16px; }
        .inc-pill-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .inc-pill { font-size:11px; font-weight:700; padding:4px 10px; border-radius:20px; white-space:nowrap; }
        .inc-pill-green { background:#f0fdf4; border:1px solid #bbf7d0; color:#15803d; }
        .inc-pill-blue { background:#f0f9ff; border:1px solid #bae6fd; color:#0369a1; }
        .inc-toggle { display:inline-flex; background:#f1f5f9; border:1px solid #e2e8f0; border-radius:10px; padding:3px; gap:2px; }
        .inc-toggle button { border:none; background:transparent; color:#475569; font-size:11.5px; font-weight:700; padding:5px 10px; border-radius:7px; cursor:pointer; font-family:'Inter',sans-serif; }
        .inc-toggle button.active { background:#ffffff; color:#15803d; box-shadow:0 1px 3px rgba(15,23,42,0.08); }
        .inc-grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:20px; margin-bottom:24px; }
        .inc-donut-wrap { display:flex; align-items:center; gap:18px; }
        .inc-donut-box { position:relative; width:165px; height:170px; flex-shrink:0; }
        .inc-donut-center { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; text-align:center; }
        .inc-donut-total { font-family:'Space Grotesk',sans-serif; font-size:17px; font-weight:800; color:#0f172a; line-height:1.1; }
        .inc-donut-sub { font-size:11px; color:#64748b; margin-top:2px; }
        .inc-legend-list { flex:1; min-width:0; display:flex; flex-direction:column; gap:10px; width:100%; }
        .inc-legend-row { display:flex; flex-direction:column; gap:4px; }
        .inc-legend-top { display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12px; }
        .inc-track { width:100%; height:7px; background:#f1f5f9; border-radius:999px; overflow:hidden; }
        .inc-track-fill { height:100%; border-radius:999px; }
        @media(max-width:520px){
          .inc-donut-wrap{flex-direction:column;}
        }
      `}</style>

      {/* ── Page header ── */}
      <div className="pg-head">
        <div>
          <div className="eyebrow">Earnings</div>
          <h1 className="pg-title"><IndianRupee size={22} strokeWidth={2} style={{ marginRight: 8, color: "#16a34a", verticalAlign: "middle" }} />Income</h1>
          <p className="pg-sub">Track your farm earnings and transaction history.</p>
        </div>
      </div>

      {error && <div className="alert-error" style={{ display: "flex", alignItems: "center", gap: 8 }}><AlertTriangle size={16} /> {error}</div>}

      {loading ? (
        <div className="loading-wrap">
          <div className="spinner" />
          <span>Loading income data…</span>
        </div>
      ) : (
        <>
          {/* ── Stat cards ── */}
          <div className="stat-grid">
            {statCards.map(({ Icon, label, value, color, glow }) => (
              <div key={label} className="stat-card">
                <div className="stat-glow" style={{ background: glow }} />
                <div className="stat-icon" style={{ color }}><Icon size={22} strokeWidth={1.75} /></div>
                <div className="stat-val" style={{ fontSize: 26 }}>{value}</div>
                <div className="stat-lbl">{label}</div>
              </div>
            ))}
          </div>

          {/* ── Earnings Breakdown chart (Recharts) ── */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="inc-head-row">
              <div>
                <div className="card-title"><BarChart3 size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#16a34a", verticalAlign: "middle" }} />Earnings Breakdown</div>
                <div className="card-sub">Monthly delivered income — {curYear}</div>
              </div>
              <div className="inc-pill-row">
                {monthlyIncome.peakMonth && (
                  <span className="inc-pill inc-pill-green">
                    Peak: {monthlyIncome.peakMonth.month} ({fmt(monthlyIncome.peakMonth.revenue)})
                  </span>
                )}
                {monthlyIncome.activeMonths > 0 && (
                  <span className="inc-pill inc-pill-blue">
                    {monthlyIncome.activeMonths} active mo.
                  </span>
                )}
                {transactions.length > 0 && (
                  <div className="inc-toggle" role="group" aria-label="Chart style">
                    <button type="button" className={chartView === "bar" ? "active" : ""} onClick={() => setChartView("bar")}>
                      Bar
                    </button>
                    <button type="button" className={chartView === "area" ? "active" : ""} onClick={() => setChartView("area")}>
                      Trend
                    </button>
                  </div>
                )}
              </div>
            </div>

            {transactions.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text2)", fontSize: 14 }}>
                No completed orders yet — earnings will appear here once orders are delivered.
              </div>
            ) : (
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  {chartView === "bar" ? (
                    <BarChart data={monthlyIncome.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                      <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={62}
                        tickFormatter={formatRupeeCompact}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(22,163,74,0.06)" }}
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(val, _name, item) => {
                          const orders = item?.payload?.orders || 0;
                          const qty = item?.payload?.quantity || 0;
                          return [
                            `${fmt(val)}${orders ? ` · ${orders} order${orders !== 1 ? "s" : ""}` : ""}${qty ? ` · ${qty} units` : ""}`,
                            "Income",
                          ];
                        }}
                        labelFormatter={(m) => `${m} ${curYear}`}
                      />
                      <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={38}>
                        {monthlyIncome.series.map((entry) => (
                          <Cell
                            key={entry.month}
                            fill={
                              entry.revenue === 0
                                ? "#e2e8f0"
                                : entry.isPeak || entry.isCurrentMonth
                                  ? "#16a34a"
                                  : "#0284c7"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  ) : (
                    <AreaChart data={monthlyIncome.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="incomeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a34a" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                      <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={62}
                        tickFormatter={formatRupeeCompact}
                      />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(val, _name, item) => {
                          const orders = item?.payload?.orders || 0;
                          return [`${fmt(val)}${orders ? ` (${orders} order${orders !== 1 ? "s" : ""})` : ""}`, "Income"];
                        }}
                        labelFormatter={(m) => `${m} ${curYear}`}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#16a34a"
                        strokeWidth={2.5}
                        fill="url(#incomeAreaGrad)"
                        dot={{ r: 3.5, fill: "#16a34a", stroke: "#ffffff", strokeWidth: 1.5 }}
                        activeDot={{ r: 5.5 }}
                      />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}

            {transactions.length > 0 && chartView === "bar" && (
              <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#475569", fontWeight: 500 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: "#16a34a" }} />
                  Current / Peak month
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#475569", fontWeight: 500 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: "#0284c7" }} />
                  Other earning months
                </div>
              </div>
            )}
          </div>

          {/* ── Row 2 Charts: Crop Revenue & Payment Methods ── */}
          {transactions.length > 0 && (
            <div className="inc-grid-2">
              <div className="card">
                <div className="inc-head-row" style={{ marginBottom: 12 }}>
                  <div>
                    <div className="card-title"><Sprout size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#16a34a", verticalAlign: "middle" }} />Earnings by Crop</div>
                    <div className="card-sub">Revenue share across sold produce</div>
                  </div>
                  {cropIncome.totalRevenue > 0 && (
                    <span className="inc-pill inc-pill-green">{cropIncome.series.length} crop{cropIncome.series.length !== 1 ? "s" : ""}</span>
                  )}
                </div>
                {cropIncome.series.length === 0 ? (
                  <p style={{ color: "var(--text2)", fontSize: 13 }}>No crop earnings yet.</p>
                ) : (
                  <div style={{ width: "100%", height: Math.max(190, cropIncome.series.slice(0, 6).length * 42) }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={cropIncome.series.slice(0, 6)}
                        layout="vertical"
                        margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                        <XAxis
                          type="number"
                          stroke="#64748b"
                          fontSize={12}
                          tickLine={false}
                          axisLine={{ stroke: "#e2e8f0" }}
                          tickFormatter={formatRupeeCompact}
                        />
                        <YAxis
                          type="category"
                          dataKey="crop"
                          stroke="#334155"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          width={90}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(2,132,199,0.06)" }}
                          contentStyle={CHART_TOOLTIP_STYLE}
                          formatter={(val, _name, item) => [
                            `${fmt(val)} (${item?.payload?.sharePct ?? 0}%)`,
                            "Revenue",
                          ]}
                        />
                        <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={26}>
                          {cropIncome.series.slice(0, 6).map((entry) => (
                            <Cell key={entry.crop} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="card">
                <div className="inc-head-row" style={{ marginBottom: 12 }}>
                  <div>
                    <div className="card-title"><Wallet size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#0284c7", verticalAlign: "middle" }} />Payment Methods</div>
                    <div className="card-sub">Earnings distribution by payment mode</div>
                  </div>
                </div>
                {paymentBreakdown.total === 0 ? (
                  <p style={{ color: "var(--text2)", fontSize: 13 }}>No payment data available.</p>
                ) : (
                  <div className="inc-donut-wrap">
                    <div className="inc-donut-box">
                      <ResponsiveContainer width="100%" height={170}>
                        <PieChart>
                          <Pie
                            data={paymentBreakdown.activeSlices}
                            dataKey="value"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            innerRadius={48}
                            outerRadius={72}
                            paddingAngle={paymentBreakdown.activeSlices.length > 1 ? 3 : 0}
                            stroke="#ffffff"
                            strokeWidth={2}
                          >
                            {paymentBreakdown.activeSlices.map((entry) => (
                              <Cell key={entry.label} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={CHART_TOOLTIP_STYLE}
                            formatter={(value, name) => {
                              const row = paymentBreakdown.rows.find((r) => r.label === name);
                              return [`${fmt(value)} (${row?.pct ?? 0}%)`, name];
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="inc-donut-center">
                        <div className="inc-donut-total">{formatRupeeCompact(paymentBreakdown.total)}</div>
                        <div className="inc-donut-sub">Total</div>
                      </div>
                    </div>

                    <div className="inc-legend-list">
                      {paymentBreakdown.rows.map(({ label, value, color, pct }) => (
                        <div key={label} className="inc-legend-row">
                          <div className="inc-legend-top">
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600, color: "#334155" }}>
                              <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, flexShrink: 0 }} />
                              {label}
                            </span>
                            <span style={{ color: "#475569", fontWeight: 600 }}>
                              <strong style={{ color: "#0f172a" }}>{fmt(value)}</strong> ({pct}%)
                            </span>
                          </div>
                          <div className="inc-track">
                            <div className="inc-track-fill" style={{ width: `${pct}%`, background: color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Transaction History ── */}
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div className="card-title"><ClipboardList size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#16a34a", verticalAlign: "middle" }} />Transaction History</div>
              {transactions.length > 0 && (
                <div style={{
                  fontSize: 12, color: "#7a8fa6",
                  background: "var(--surface2)", padding: "4px 10px",
                  borderRadius: 8, border: "1px solid var(--border)",
                }}>
                  {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
                </div>
              )}
            </div>

            {transactions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-emoji"><IndianRupee size={40} strokeWidth={1.5} color="#bbf7d0" /></div>
                <div className="empty-title">No transactions yet</div>
                <div className="empty-sub">Completed orders will appear here as income.</div>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Crop</th>
                      <th>Buyer</th>
                      <th>Quantity</th>
                      <th>Payment</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t, i) => {
                      const txDate  = new Date(t.date || t.deliveredAt || t.createdAt);
                      const txAmt   = t.amount ?? t.totalAmount ?? 0;
                      const txQty   = t.quantity ?? 0;
                      const txUnit  = t.unit || "kg";
                      const txCrop  = t.cropName || t.crop?.name || na(null);
                      const txBuyer = t.buyerName || t.buyer?.name || na(null);
                      const txPay   = PAYMENT_LABELS[t.paymentMethod] || t.paymentMethod || na(null);
                      return (
                        <tr key={t.orderId || t._id || i}>
                          <td style={{ color: "var(--text2)", whiteSpace: "nowrap" }}>
                            {txDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </td>
                          <td style={{ fontWeight: 600 }}>{txCrop}</td>
                          <td style={{ color: "var(--text2)" }}>{txBuyer}</td>
                          <td>{txQty} {txUnit}</td>
                          <td style={{ color: "var(--text2)", fontSize: 12 }}>{txPay}</td>
                          <td style={{ color: "#15803d", fontWeight: 700 }}>{fmt(txAmt)}</td>
                          <td>
                            <span className="badge badge-green" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a" }} /> Delivered
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Items breakdown (if multi-item orders exist) ── */}
          {transactions.some(t => Array.isArray(t.items) && t.items.length > 1) && (
            <div className="card" style={{ marginTop: 20 }}>
              <div className="card-title" style={{ marginBottom: 16 }}><Sprout size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#16a34a", verticalAlign: "middle" }} />Order Item Details</div>
              {transactions.map((t, ti) => {
                const items = Array.isArray(t.items) ? t.items : [];
                if (items.length === 0) return null;
                return (
                  <div key={ti} style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#7a8fa6", marginBottom: 8 }}>
                      Order #{String(t.orderId || "").slice(-8).toUpperCase()} &nbsp;·&nbsp;
                      {new Date(t.date || t.deliveredAt).toLocaleDateString("en-IN")}
                    </div>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Crop</th>
                          <th>Qty</th>
                          <th>Price/Unit</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item, ii) => (
                          <tr key={ii}>
                            <td>{item.cropName || "—"}</td>
                            <td>{item.quantity} {item.unit || "kg"}</td>
                            <td style={{ color: "var(--text2)" }}>{fmt(item.price)}</td>
                            <td style={{ color: "#15803d", fontWeight: 700 }}>{fmt(item.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </>
  );
}