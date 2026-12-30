import { useEffect, useState, useCallback, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { API_URL } from "../../config/api";
import { DS } from "../../styles/ds";
import {
  formatRupeeCompact,
  buildMonthlyIncomeSeries,
  buildStatusBreakdown,
  buildCropRevenueSeries,
  buildRevenueTrendSeries,
} from "../../utils/farmAnalyticsCharts";
import {
  Sprout,
  CircleDot,
  Package,
  CheckCircle2,
  IndianRupee,
  Stethoscope,
  BarChart3,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Trophy,
  Boxes,
} from "lucide-react";

const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("agroconnect_token")}`,
  "Content-Type": "application/json",
});

const fmt = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const TOOLTIP_STYLE = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  color: "#0f172a",
  boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
  fontSize: 13,
};

function StatusDonutCard({ title, Icon, items, emptyText, unitLabel }) {
  const breakdown = useMemo(() => buildStatusBreakdown(items), [items]);

  return (
    <div className="fa-chart-wrap">
      <div className="fa-chart-title" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Icon size={14} /> {title}
        </span>
        {breakdown.total > 0 && (
          <span className="fa-pill">{breakdown.total} {unitLabel}</span>
        )}
      </div>

      {breakdown.total === 0 ? (
        <p style={{ color: "var(--text2)", fontSize: 13 }}>{emptyText}</p>
      ) : (
        <div className="fa-donut-wrap">
          <div className="fa-donut-box">
            <ResponsiveContainer width="100%" height={170}>
              <PieChart>
                <Pie
                  data={breakdown.activeSlices}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={breakdown.activeSlices.length > 1 ? 3 : 0}
                  stroke="#ffffff"
                  strokeWidth={2}
                >
                  {breakdown.activeSlices.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value, name) => {
                    const row = breakdown.rows.find((r) => r.label === name);
                    return [`${value} (${row?.pct ?? 0}%)`, name];
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="fa-donut-center">
              <div className="fa-donut-total">{breakdown.total}</div>
              <div className="fa-donut-sub">{unitLabel}</div>
            </div>
          </div>

          <div className="fa-legend-list">
            {breakdown.rows.map(({ label, value, color, pct }) => (
              <div key={label} className="fa-legend-row">
                <div className="fa-legend-top">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600, color: "#334155", fontSize: 12 }}>
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, flexShrink: 0 }} />
                    {label}
                  </span>
                  <span style={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>
                    <strong style={{ color: "#0f172a" }}>{value}</strong> ({pct}%)
                  </span>
                </div>
                <div className="fa-track">
                  <div className="fa-track-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FarmAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    fetch(`${API_URL}/api/farmer/analytics`, { headers: authHeaders() })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setData(d);
        } else {
          setData(null);
          setError(d.message || "Unable to load analytics");
        }
      })
      .catch((e) => {
        setData(null);
        setError(e.message || "Unable to load analytics");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const monthlyIncome = useMemo(
    () => buildMonthlyIncomeSeries(data?.income?.monthly),
    [data]
  );
  const cropRevenue = useMemo(
    () => buildCropRevenueSeries(data?.cropSales),
    [data]
  );
  const trendSeries = useMemo(
    () => buildRevenueTrendSeries(data?.revenueTrend),
    [data]
  );

  return (
    <>
      <style>{DS + `
        .fa-section { margin-bottom:28px; }
        .fa-section-title { font-family:'Space Grotesk',sans-serif; font-size:16px; font-weight:700; color:#0f172a; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; }
        .fa-title-left { display:inline-flex; align-items:center; gap:8px; }
        .fa-grid { display:grid; gap:16px; }
        .fa-grid-2 { grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); }
        .fa-chart-wrap { background:var(--surface); border:1px solid var(--border); border-radius:16px; padding:20px; box-shadow:0 1px 3px rgba(15,23,42,0.03); }
        .fa-chart-title { font-size:12px; font-weight:700; color:#475569; margin-bottom:14px; text-transform:uppercase; letter-spacing:.05em; }
        .fa-pill { font-size:11px; font-weight:700; color:#15803d; background:#f0fdf4; border:1px solid #bbf7d0; padding:4px 10px; border-radius:20px; text-transform:none; letter-spacing:0; white-space:nowrap; }
        .fa-pill-blue { font-size:11px; font-weight:700; color:#0369a1; background:#f0f9ff; border:1px solid #bae6fd; padding:4px 10px; border-radius:20px; white-space:nowrap; }
        .fa-donut-wrap { display:flex; align-items:center; gap:20px; }
        .fa-donut-box { position:relative; width:165px; height:170px; flex-shrink:0; }
        .fa-donut-center { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; }
        .fa-donut-total { font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:800; color:#0f172a; line-height:1; }
        .fa-donut-sub { font-size:11px; color:#64748b; margin-top:3px; text-transform:capitalize; }
        .fa-legend-list { flex:1; min-width:0; display:flex; flex-direction:column; gap:10px; width:100%; }
        .fa-legend-row { display:flex; flex-direction:column; gap:5px; }
        .fa-legend-top { display:flex; justify-content:space-between; align-items:center; gap:8px; }
        .fa-track { width:100%; height:7px; background:#f1f5f9; border-radius:999px; overflow:hidden; }
        .fa-track-fill { height:100%; border-radius:999px; transition:width 0.5s ease; }
        .fa-crop-chips { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:10px; margin-top:16px; padding-top:14px; border-top:1px solid #f1f5f9; }
        .fa-crop-chip { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; border-radius:10px; background:#f8fafc; border:1px solid #e2e8f0; }
        .fa-note { padding:14px 16px; background:#fffbeb; border:1px solid rgba(251,191,36,0.2); border-radius:12px; font-size:13px; color:#b45309; line-height:1.6; margin-top:16px; display:flex; align-items:center; gap:8px; }
        @media(max-width:520px){
          .fa-donut-wrap{flex-direction:column;}
          .fa-grid-2{grid-template-columns:1fr;}
        }
      `}</style>

      <div className="pg-head">
        <div>
          <div className="eyebrow">Farm Intelligence</div>
          <h1 className="pg-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BarChart3 size={24} color="#16a34a" /> Farm Analytics
          </h1>
          <p className="pg-sub">Real data from your crops, orders, and income records.</p>
        </div>
        <button className="btn-ghost" onClick={load} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && <div className="alert-error" style={{ display: "flex", alignItems: "center", gap: 8 }}><AlertTriangle size={16} /> {error}</div>}

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /><span>Loading analytics…</span></div>
      ) : !data ? null : (
        <>
          {/* ── Top Stats ── */}
          <div className="stat-grid" style={{ marginBottom: 28 }}>
            {[
              { Icon: Sprout,       label: "Total Crops",   value: data.crops.total,      color: "#16a34a", glow: "#22c55e" },
              { Icon: CircleDot,    label: "Active Crops",  value: data.crops.active,     color: "#15803d", glow: "#22c55e" },
              { Icon: Package,      label: "Total Orders",  value: data.orders.total,     color: "#0369a1", glow: "#38bdf8" },
              { Icon: CheckCircle2, label: "Delivered",     value: data.orders.delivered, color: "#7c3aed", glow: "#a78bfa" },
              { Icon: IndianRupee,  label: "Total Income",  value: fmt(data.income.total), color: "#b45309", glow: "#fbbf24" },
              { Icon: Stethoscope,  label: "Health Scans",  value: data.diagnoses.total,  color: "#fb923c", glow: "#fb923c" },
            ].map(({ Icon, label, value, color, glow }) => (
              <div key={label} className="stat-card">
                <div className="stat-glow" style={{ background: glow }} />
                <div className="stat-icon" style={{ color }}><Icon size={20} strokeWidth={1.75} /></div>
                <div className="stat-val" style={{ fontSize: 22, color }}>{value}</div>
                <div className="stat-lbl">{label}</div>
              </div>
            ))}
          </div>

          {/* ── Monthly Income Chart ── */}
          <div className="fa-section">
            <div className="fa-section-title">
              <span className="fa-title-left"><IndianRupee size={18} color="#16a34a" /> Monthly Income This Year</span>
              {monthlyIncome.peakMonth && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="fa-pill">Peak: {monthlyIncome.peakMonth.month} ({fmt(monthlyIncome.peakMonth.income)})</span>
                  <span className="fa-pill-blue">Total: {fmt(monthlyIncome.yearlyTotal)}</span>
                </div>
              )}
            </div>
            <div className="fa-chart-wrap">
              <div className="fa-chart-title">Income by Month (₹)</div>
              {data.income.total === 0 ? (
                <p style={{ color: "var(--text2)", fontSize: 13 }}>No income recorded yet. Delivered orders will appear here.</p>
              ) : (
                <div style={{ width: "100%", height: 250 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyIncome.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                      <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={60}
                        tickFormatter={formatRupeeCompact}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(22,163,74,0.06)" }}
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(val) => [fmt(val), "Income"]}
                        labelFormatter={(m) => `Month: ${m}`}
                      />
                      <Bar dataKey="income" radius={[6, 6, 0, 0]} maxBarSize={38}>
                        {monthlyIncome.series.map((entry) => (
                          <Cell
                            key={entry.month}
                            fill={
                              entry.income === 0
                                ? "#e2e8f0"
                                : entry.isPeak || entry.isCurrentMonth
                                  ? "#16a34a"
                                  : "#38bdf8"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* ── Row 2 Charts: Donut Breakdowns ── */}
          <div className="fa-grid fa-grid-2 fa-section">
            <StatusDonutCard
              title="Crop Status Breakdown"
              Icon={Sprout}
              emptyText="No crops added yet."
              unitLabel="Crops"
              items={[
                { label: "Growing", value: data.crops.growing, color: "#16a34a" },
                { label: "Ready",   value: data.crops.ready,   color: "#d97706" },
                { label: "Listed",  value: data.crops.listed,  color: "#0284c7" },
                { label: "Sold",    value: data.crops.sold,    color: "#7c3aed" },
              ]}
            />

            <StatusDonutCard
              title="Orders by Status"
              Icon={Package}
              emptyText="No orders received yet."
              unitLabel="Orders"
              items={[
                { label: "Pending",   value: data.orders.pending,   color: "#d97706" },
                { label: "Accepted",  value: data.orders.accepted,  color: "#16a34a" },
                { label: "Delivered", value: data.orders.delivered, color: "#0284c7" },
                { label: "Cancelled", value: data.orders.cancelled, color: "#dc2626" },
              ]}
            />
          </div>

          {/* ── Crop-wise Sales ── */}
          {cropRevenue.series.length > 0 && (
            <div className="fa-section">
              <div className="fa-section-title">
                <span className="fa-title-left"><Trophy size={18} color="#d97706" /> Crop-wise Revenue</span>
                <span className="fa-pill">Delivered Total: {fmt(cropRevenue.totalRevenue)}</span>
              </div>
              <div className="fa-chart-wrap">
                <div className="fa-chart-title">Revenue per Crop (₹ from delivered orders)</div>
                <div style={{ width: "100%", height: Math.max(190, cropRevenue.series.length * 46) }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={cropRevenue.series}
                      layout="vertical"
                      margin={{ top: 6, right: 20, left: 6, bottom: 0 }}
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
                        stroke="#0f172a"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={92}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(2,132,199,0.06)" }}
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(value, _name, item) => [
                          `${fmt(value)} (${item?.payload?.sharePct ?? 0}%)`,
                          "Revenue",
                        ]}
                      />
                      <Bar dataKey="revenue" barSize={22} minPointSize={6} radius={[0, 6, 6, 0]}>
                        {cropRevenue.series.map((entry) => (
                          <Cell key={entry.crop} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="fa-crop-chips">
                  {cropRevenue.series.map(({ crop, revenue, sharePct, color }) => (
                    <div key={crop} className="fa-crop-chip">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12, fontWeight: 600, color: "#0f172a", minWidth: 0 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, flexShrink: 0 }} />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{crop}</span>
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, color, whiteSpace: "nowrap" }}>
                        {fmt(revenue)} <span style={{ color: "#64748b", fontWeight: 500 }}>({sharePct}%)</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Revenue Trend (Last 6 Months) ── */}
          <div className="fa-section">
            <div className="fa-section-title">
              <span className="fa-title-left"><TrendingUp size={18} color="#0284c7" /> Revenue Trend (Last 6 Months)</span>
            </div>
            <div className="fa-chart-wrap">
              <div className="fa-chart-title">6-Month Income Progression (₹)</div>
              {data.income.total === 0 ? (
                <p style={{ color: "var(--text2)", fontSize: 13 }}>No revenue data yet.</p>
              ) : (
                <div style={{ width: "100%", height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="faTrendGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                      <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        width={60}
                        tickFormatter={formatRupeeCompact}
                      />
                      <Tooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(val) => [fmt(val), "Income"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="income"
                        stroke="#0284c7"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#faTrendGrad)"
                        dot={{ r: 4, fill: "#0284c7", stroke: "#ffffff", strokeWidth: 2 }}
                        activeDot={{ r: 6 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* ── Crop Inventory ── */}
          {data.cropInventory?.length > 0 && (
            <div className="fa-section">
              <div className="fa-section-title">
                <span className="fa-title-left"><Boxes size={18} color="#16a34a" /> Crop Inventory</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Crop</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.cropInventory.map((c, i) => (
                      <tr key={i}>
                        <td>{c.name}</td>
                        <td style={{ fontWeight: 700, color: "#0f172a" }}>{c.quantity}</td>
                        <td style={{ color: "var(--text2)" }}>{c.unit}</td>
                        <td>
                          <span className={`badge ${c.status === "sold" ? "badge-red" : c.status === "ready" ? "badge-amber" : "badge-green"}`}>
                            ● {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Profit note ── */}
          <div className="fa-note">
            <AlertTriangle size={15} /> <span><strong>Expense Data Unavailable:</strong> {data.note}</span>
          </div>
        </>
      )}
    </>
  );
}
