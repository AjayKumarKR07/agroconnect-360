import { useState, useEffect, useCallback, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { API_URL } from "../../config/api";
import { DS_ADMIN, fmtINR, relativeTime } from "./adminStyles";
import { formatRupeeCompact } from "../../utils/farmAnalyticsCharts";
import { IndianRupee, TrendingUp, Package, Receipt, Gem, Clock, Ban, BarChart3, Lightbulb, RefreshCw, AlertTriangle } from "lucide-react";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ADMIN_TOOLTIP_STYLE = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  color: "#0f172a",
  boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
  fontSize: 13,
};

const STATUS_DONUT_COLORS = {
  delivered: "#16a34a",
  pending: "#f59e0b",
  accepted: "#0284c7",
  shipped: "#7c3aed",
  cancelled: "#dc2626",
};

export default function AdminFinance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const token = localStorage.getItem("agroconnect_token");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(`${API_URL}/api/admin/finance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await r.json();
      if (d.success) {
        setData(d.data);
        setLastUpdated(new Date());
      } else {
        throw new Error(d.message || "Failed to load finance data");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const statusTotal = (status) => data?.byStatus?.find((s) => s._id === status)?.total || 0;
  const statusCount = (status) => data?.byStatus?.find((s) => s._id === status)?.count || 0;

  const monthlySeries = useMemo(
    () =>
      (data?.monthlyRevenue || []).map((m) => ({
        label: `${MONTH_NAMES[(m._id?.month || 1) - 1] || ""} ${m._id?.year || ""}`.trim(),
        revenue: Number(m.revenue || 0),
        count: Number(m.count || 0),
      })),
    [data]
  );

  const statusChartRows = useMemo(
    () =>
      (data?.byStatus || [])
        .map((s) => ({
          name: String(s._id || "other"),
          value: Number(s.total || 0),
          count: Number(s.count || 0),
          color: STATUS_DONUT_COLORS[s._id] || "#4f46e5",
        }))
        .filter((s) => s.value > 0),
    [data]
  );

  return (
    <>
      <style>{DS_ADMIN}</style>

      <div className="pg-head">
        <div>
          <div className="eyebrow">Financial Analytics — Real Order Data</div>
          <h1 className="pg-title"><IndianRupee size={22} strokeWidth={2} style={{ marginRight: 8, color: "#4f46e5", verticalAlign: "middle" }} />Platform Finance & Revenue</h1>
          <p className="pg-sub">Order GMV, revenue breakdown, and transaction history derived from real database records.</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {lastUpdated && <span style={{ fontSize: 12, color: "#a5b4fc" }}>Updated {relativeTime(lastUpdated)}</span>}
          <button className="btn-indigo" onClick={load} disabled={loading} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <RefreshCw size={13} />} Refresh
          </button>
        </div>
      </div>

      {loading && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16, marginBottom: 26 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 110, borderRadius: 18 }} />)}
        </div>
      )}

      {!loading && error && (
        <div className="card error-state">
          <div className="error-state-icon"><AlertTriangle size={36} color="#dc2626" /></div>
          <div className="error-state-msg">Unable to load finance data</div>
          <div className="error-state-sub">{error}</div>
          <button className="btn-indigo" onClick={load}>Retry</button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* KPI Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16, marginBottom: 26 }}>
            {[
              [Gem,      "#16a34a", "Delivered GMV", fmtINR(statusTotal("delivered")), `${statusCount("delivered")} delivered orders`],
              [Clock,    "#fbbf24", "Pending GMV", fmtINR(statusTotal("pending")), `${statusCount("pending")} pending orders`],
              [Ban,      "#f87171", "Cancelled Value", fmtINR(statusTotal("cancelled")), `${statusCount("cancelled")} cancelled`],
              [BarChart3,"#818cf8", "Avg Order Value", fmtINR(data.avgOrderValue), `Across ${data.totalOrders} total orders`],
            ].map(([Icon, color, label, val, sub]) => (
              <div key={label} className="card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 10, background: color + "18", color, marginBottom: 8 }}><Icon size={20} strokeWidth={1.75} /></div>
                <div style={{ fontSize: 11, color: "#a5b4fc", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{label}</div>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{val}</div>
                <div style={{ fontSize: 12, color: "#a5b4fc", marginTop: 4 }}>{sub}</div>
              </div>
            ))}
          </div>

          {/* Commission Note */}
          <div style={{ marginBottom: 20, padding: "12px 18px", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 14, fontSize: 13, color: "#a5b4fc" }}>
            <Lightbulb size={14} strokeWidth={2} style={{ verticalAlign: "middle", marginRight: 6 }} /><strong style={{ color: "#c7d2fe" }}>Commission estimate:</strong> {fmtINR(data.commissionEstimated)} (2.5% of delivered GMV). {data.commissionNote}
          </div>

          {/* Monthly Revenue Chart (last 6 months — Recharts) */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
              <div className="card-title"><TrendingUp size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#4f46e5", verticalAlign: "middle" }} />Monthly Revenue (Last 6 Months — Delivered Orders)</div>
              {monthlySeries.length > 0 && (
                <span style={{ fontSize: 11.5, fontWeight: 700, color: "#4f46e5", background: "#eef2ff", border: "1px solid #c7d2fe", padding: "4px 10px", borderRadius: 20 }}>
                  Peak: {fmtINR(Math.max(...monthlySeries.map((m) => m.revenue), 0))}
                </span>
              )}
            </div>
            {monthlySeries.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><TrendingUp size={36} color="#94a3b8" /></div>
                <div className="empty-state-msg">No delivered orders in the last 6 months</div>
              </div>
            ) : (
              <div style={{ width: "100%", height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={64} tickFormatter={formatRupeeCompact} />
                    <Tooltip
                      cursor={{ fill: "rgba(79,70,229,0.06)" }}
                      contentStyle={ADMIN_TOOLTIP_STYLE}
                      formatter={(val, _name, item) => [
                        `${fmtINR(val)} (${item?.payload?.count || 0} orders)`,
                        "Delivered Revenue",
                      ]}
                    />
                    <Bar dataKey="revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={44} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* GMV by Status — Donut + Table */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 20, marginBottom: 24 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom: 14 }}><Package size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#4f46e5", verticalAlign: "middle" }} />Order GMV Distribution</div>
              {statusChartRows.length === 0 ? (
                <div className="empty-state" style={{ padding: "24px 0" }}>
                  <div className="empty-state-msg">No order value distribution available</div>
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
                  <div style={{ width: 175, height: 175, flexShrink: 0, margin: "0 auto" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartRows}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={48}
                          outerRadius={72}
                          paddingAngle={statusChartRows.length > 1 ? 3 : 0}
                          stroke="#ffffff"
                          strokeWidth={2}
                        >
                          {statusChartRows.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={ADMIN_TOOLTIP_STYLE}
                          formatter={(val, name, item) => [`${fmtINR(val)} (${item?.payload?.count || 0} orders)`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ flex: 1, minWidth: 160, display: "flex", flexDirection: "column", gap: 10 }}>
                    {statusChartRows.map((item) => (
                      <div key={item.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, textTransform: "capitalize", fontWeight: 600, color: "#334155" }}>
                          <span style={{ width: 9, height: 9, borderRadius: "50%", background: item.color }} />
                          {item.name}
                        </span>
                        <span style={{ fontWeight: 700, color: "#0f172a" }}>{fmtINR(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}><Package size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#4f46e5", verticalAlign: "middle" }} />Order Value by Status</div>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead><tr><th>Status</th><th>Orders</th><th>Total Value</th></tr></thead>
                  <tbody>
                    {data.byStatus.map((s) => (
                      <tr key={s._id}>
                        <td><span style={{ padding: "3px 10px", borderRadius: 8, background: "rgba(99,102,241,0.1)", color: "#4338ca", fontWeight: 700, fontSize: 12 }}>{s._id}</span></td>
                        <td style={{ color: "#0f172a", fontWeight: 700 }}>{s.count}</td>
                        <td style={{ color: "#0f172a", fontWeight: 800, fontFamily: "'Space Grotesk',sans-serif" }}>{fmtINR(s.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recent Delivered Orders */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}><Receipt size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#4f46e5", verticalAlign: "middle" }} />Recent Delivered Orders</div>
            {data.recentDelivered.length === 0 ? (
              <div className="empty-state"><div className="empty-state-msg">No delivered orders yet</div></div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {data.recentDelivered.map((o) => (
                  <div key={o._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "rgba(99,102,241,0.03)", borderRadius: 12, border: "1px solid rgba(99,102,241,0.08)", flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 14 }}>
                        {o.items?.map((it) => it.cropName).join(", ") || "Order"}
                      </div>
                      <div style={{ fontSize: 12, color: "#a5b4fc", marginTop: 2 }}>
                        Buyer: {o.buyer?.name || "—"} · {(o.paymentMethod || "cod").toUpperCase()} · {relativeTime(o.updatedAt)}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
                        {fmtINR(o.totalAmount)}
                      </div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                        Est. fee: {fmtINR(o.totalAmount * 0.025)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
