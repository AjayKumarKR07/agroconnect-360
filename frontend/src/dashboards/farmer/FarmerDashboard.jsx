import { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { API_URL } from "../../config/api";
import { DS } from "../../styles/ds";
import UserAvatarBadge from "../../components/UserAvatarBadge";
import { buildMonthlyIncomeSeries, formatRupeeCompact } from "../../utils/farmAnalyticsCharts";
import { calculateProfileCompletion } from "../../utils/profileUtils";
import {
  getTimeGreeting,
  daysUntilDate,
  formatRelativeTime,
  isLowStockCrop,
  buildPriorityActions,
  buildContextualTips,
} from "../../utils/farmerDashboardUtils";
import {
  Sprout,
  Package,
  IndianRupee,
  Wheat,
  AlertTriangle,
  RefreshCw,
  Plus,
  Clock,
  BarChart3,
  AlertCircle,
  Globe2,
  Microscope,
  TrendingUp,
  CloudSun,
  Bot,
  ShoppingCart,
  MapPin,
  CheckCircle2,
  Wrench,
  Truck,
  Trophy,
  Leaf,
  XCircle,
  Ban,
  ArrowRight,
  Sparkles,
  User,
} from "lucide-react";

const EXTRA_CSS = `
  .fd-hero {
    display:flex; align-items:center; justify-content:space-between; gap:18px; flex-wrap:wrap;
    background:linear-gradient(135deg,#f0fdf4 0%,#ffffff 60%,#f8fafc 100%);
    border:1px solid #dcfce7; border-radius:18px; padding:20px 24px; margin-bottom:20px;
    box-shadow:0 1px 4px rgba(15,23,42,0.04);
  }
  .fd-hero-left { display:flex; align-items:center; gap:16px; min-width:0; flex:1 1 280px; }
  .fd-hero-avatar {
    width:54px; height:54px; border-radius:14px; flex-shrink:0;
    background:linear-gradient(135deg,#16a34a,#22c55e);
    display:flex; align-items:center; justify-content:center;
    color:#ffffff; font-family:'Space Grotesk',sans-serif; font-size:20px; font-weight:800;
    box-shadow:0 6px 16px rgba(22,163,74,0.2);
  }
  .fd-hero-meta { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:6px; }
  .fd-meta-pill {
    display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:600;
    padding:3px 10px; border-radius:20px; background:#ffffff; border:1px solid #e2e8f0; color:#475569;
  }
  .fd-meta-pill.green { background:#ecfdf5; border-color:#bbf7d0; color:#15803d; }

  .fd-kpi-grid {
    display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; margin-bottom:20px;
  }
  .fd-kpi-card {
    background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:18px 20px;
    text-decoration:none; display:flex; flex-direction:column; gap:8px;
    box-shadow:0 1px 3px rgba(15,23,42,0.03);
    transition:transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  }
  .fd-kpi-card:hover { transform:translateY(-2px); border-color:#cbd5e1; box-shadow:0 8px 20px rgba(15,23,42,0.06); }
  .fd-kpi-top { display:flex; align-items:center; justify-content:space-between; gap:8px; }
  .fd-kpi-icon { width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; }
  .fd-kpi-arrow { color:#94a3b8; }
  .fd-kpi-val { font-family:'Space Grotesk',sans-serif; font-size:28px; font-weight:800; color:#0f172a; line-height:1.1; word-break:break-word; }
  .fd-kpi-lbl { font-size:12.5px; font-weight:600; color:#64748b; }
  .fd-kpi-sub { font-size:11.5px; font-weight:600; padding:3px 9px; border-radius:999px; width:fit-content; margin-top:2px; }

  .fd-two { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; margin-bottom:20px; align-items:stretch; }
  .fd-card {
    background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:20px 22px;
    box-shadow:0 1px 3px rgba(15,23,42,0.03); display:flex; flex-direction:column;
  }
  .fd-sec-head { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; flex-wrap:wrap; }
  .fd-sec-title { display:inline-flex; align-items:center; gap:7px; font-family:'Space Grotesk',sans-serif; font-size:16px; font-weight:700; color:#0f172a; }
  .fd-sec-sub { font-size:12.5px; color:#64748b; margin-top:2px; }
  .fd-link-pill { font-size:12px; font-weight:700; text-decoration:none; color:#15803d; display:inline-flex; align-items:center; gap:4px; white-space:nowrap; }
  .fd-link-pill:hover { text-decoration:underline; }

  .fd-action-row {
    display:flex; align-items:center; justify-content:space-between; gap:10px;
    padding:10px 13px; border-radius:12px; text-decoration:none;
    border:1px solid #e2e8f0; background:#f8fafc; transition:all 0.15s ease;
  }
  .fd-action-row.urgent { background:#fef2f2; border-color:#fecaca; }
  .fd-action-row.urgent:hover { background:#fee2e2; }
  .fd-action-row.attention { background:#fffbeb; border-color:#fde68a; }
  .fd-action-row.attention:hover { background:#fef3c7; }
  .fd-action-row.upcoming { background:#f0fdf4; border-color:#bbf7d0; }
  .fd-action-row.upcoming:hover { background:#dcfce7; }

  .fd-priority-chip { font-size:10px; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; padding:2px 7px; border-radius:6px; flex-shrink:0; }
  .fd-priority-chip.urgent { background:#fee2e2; color:#b91c1c; }
  .fd-priority-chip.attention { background:#fef3c7; color:#b45309; }
  .fd-priority-chip.upcoming { background:#dcfce7; color:#15803d; }

  .fd-stock-chips { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; padding-top:12px; border-top:1px solid #f1f5f9; }
  .fd-stock-chip {
    display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:10px;
    background:#fffbeb; border:1px solid #fde68a; text-decoration:none; color:#92400e; font-size:12px; font-weight:600;
  }
  .fd-stock-chip:hover { background:#fef3c7; }

  .fd-price-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:10px; }
  .fd-price-tile { padding:13px 14px; border-radius:12px; background:#f8fafc; border:1px solid #e2e8f0; }

  .fd-harvest-row {
    display:flex; align-items:center; justify-content:space-between; gap:10px;
    padding:9px 0; border-bottom:1px solid #f1f5f9; text-decoration:none;
  }
  .fd-harvest-row:last-child { border-bottom:none; }

  .fd-act-row { display:flex; align-items:center; gap:11px; padding:8px 0; border-bottom:1px solid #f1f5f9; }
  .fd-act-row:last-child { border-bottom:none; }
  .fd-act-icon { width:28px; height:28px; border-radius:8px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }

  .fd-quick-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; }
  .fd-quick-card {
    display:flex; align-items:center; gap:12px; padding:14px 16px; border-radius:14px;
    background:#ffffff; border:1px solid #e2e8f0; text-decoration:none; color:#0f172a;
    font-size:13.5px; font-weight:600; transition:all 0.16s ease;
  }
  .fd-quick-card:hover { transform:translateY(-2px); border-color:#cbd5e1; box-shadow:0 6px 16px rgba(15,23,42,0.05); }
  .fd-quick-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }

  .fd-tips-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:10px; }
  .fd-tip-link {
    display:flex; align-items:center; justify-content:space-between; gap:10px;
    padding:12px 14px; border-radius:12px; background:#f8fafc; border:1px solid #e2e8f0;
    color:#334155; font-size:13px; font-weight:600; text-decoration:none; transition:all 0.15s;
  }
  .fd-tip-link:hover { background:#f0fdf4; border-color:#bbf7d0; color:#15803d; }

  .fd-skel { border-radius:10px; background:#e2e8f0; animation:fdPulse 1.6s ease-in-out infinite; }
  @keyframes fdPulse { 0%,100%{opacity:1} 50%{opacity:0.45} }

  @media(max-width:1024px){
    .fd-kpi-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .fd-quick-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  }
  @media(max-width:780px){
    .fd-two { grid-template-columns:1fr; }
  }
  @media(max-width:480px){
    .fd-hero { padding:16px; }
    .fd-kpi-grid { gap:10px; }
    .fd-kpi-card { padding:14px; }
    .fd-kpi-val { font-size:22px; }
    .fd-quick-grid { grid-template-columns:1fr; }
  }
`;

const authH = () => ({ Authorization: `Bearer ${localStorage.getItem("agroconnect_token")}` });

const TOOLTIP_STYLE = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  color: "#0f172a",
  boxShadow: "0 4px 14px rgba(15,23,42,0.08)",
  fontSize: 13,
};

function Skel({ h = 54 }) {
  return <div className="fd-skel" style={{ height: h }} />;
}

export default function FarmerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("agroconnect_user") || "{}"));

  useEffect(() => {
    const syncUser = () => setUser(JSON.parse(localStorage.getItem("agroconnect_user") || "{}"));
    window.addEventListener("ac_user_update", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("ac_user_update", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const [stats,        setStats]        = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [exportStats,  setExportStats]  = useState(null);
  const [crops,        setCrops]        = useState([]);
  const [analytics,    setAnalytics]    = useState(null);
  const [prices,       setPrices]       = useState([]);
  const [priceMode,    setPriceMode]    = useState("crops");

  const [loadingStats,  setLoadingStats]  = useState(true);
  const [loadingExport, setLoadingExport] = useState(true);
  const [loadingCrops,  setLoadingCrops]  = useState(true);
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [refreshing,    setRefreshing]    = useState(false);
  const [errStats,      setErrStats]      = useState("");

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    setErrStats("");
    try {
      const r = await fetch(`${API_URL}/api/orders/farmer/dashboard-stats`, { headers: authH() });
      const d = await r.json();
      if (d.success || d.stats) {
        setStats(d.stats);
        setRecentOrders(d.recentOrders || []);
      } else {
        setErrStats(d.message || "Failed to load stats");
      }
    } catch {
      setErrStats("Network error — could not load dashboard summary");
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchExportStats = useCallback(async () => {
    setLoadingExport(true);
    try {
      const r = await fetch(`${API_URL}/api/export/stats`, { headers: authH() });
      const d = await r.json();
      if (d.success) setExportStats(d);
    } catch {
      // keep silent degrade for secondary card
    } finally {
      setLoadingExport(false);
    }
  }, []);

  const fetchCrops = useCallback(async () => {
    setLoadingCrops(true);
    try {
      const r = await fetch(`${API_URL}/api/crops/my`, { headers: authH() });
      const d = await r.json();
      if (d.crops) setCrops(d.crops);
    } catch {
      // handled gracefully
    } finally {
      setLoadingCrops(false);
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const r = await fetch(`${API_URL}/api/farmer/analytics`, { headers: authH() });
      const d = await r.json();
      if (d.success) setAnalytics(d);
    } catch {
      // optional chart enhancement
    }
  }, []);

  const fetchPrices = useCallback(async (cropList, stateName) => {
    const farmerState = stateName || "Karnataka";
    setLoadingPrices(true);
    try {
      const names = [...new Set((cropList || []).map((c) => c.name).filter(Boolean))].slice(0, 4);
      const cropMatches = names.length
        ? await Promise.all(
            names.map((name) =>
              fetch(`${API_URL}/api/prices/live?commodity=${encodeURIComponent(name)}&state=${encodeURIComponent(farmerState)}`, {
                headers: authH(),
              })
                .then((r) => r.json())
                .then((d) => {
                  const p = d?.success && d.prices?.[0];
                  if (!p) return null;
                  return {
                    name,
                    modalPrice: p.modalPrice,
                    minPrice: p.minPrice,
                    maxPrice: p.maxPrice,
                    market: p.market || farmerState,
                  };
                })
                .catch(() => null)
            )
          )
        : [];

      const validCropPrices = cropMatches.filter(Boolean).slice(0, 3);
      if (validCropPrices.length > 0) {
        setPrices(validCropPrices);
        setPriceMode("crops");
        return;
      }

      // Fallback to state-level APMC benchmarks so farmers always get live market rates
      const trendRes = await fetch(
        `${API_URL}/api/prices/market-trends?state=${encodeURIComponent(farmerState)}`,
        { headers: authH() }
      );
      const trendJson = await trendRes.json();
      const rows = (trendJson?.latestPrices || trendJson?.topHighest || []).slice(0, 4);
      if (rows.length > 0) {
        setPrices(
          rows.map((p) => ({
            name: p.commodity || p._id || "Commodity",
            modalPrice: p.modalPrice || p.maxPrice || p.averagePrice || 0,
            minPrice: p.minPrice || 0,
            maxPrice: p.maxPrice || 0,
            market: p.market || p.district || farmerState,
          }))
        );
        setPriceMode("benchmark");
      } else {
        setPrices([]);
      }
    } catch {
      setPrices([]);
    } finally {
      setLoadingPrices(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.allSettled([fetchStats(), fetchExportStats(), fetchCrops(), fetchAnalytics()]);
    setRefreshing(false);
  }, [fetchStats, fetchExportStats, fetchCrops, fetchAnalytics]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    if (!loadingCrops) {
      fetchPrices(crops, user.state);
    }
  }, [crops, loadingCrops, user.state, fetchPrices]);

  const activeCropCount =
    stats?.activeCrops ?? crops.filter((c) => ["growing", "ready", "listed"].includes(c.status)).length;
  const listedCropCount =
    stats?.listedCrops ?? crops.filter((c) => c.status === "listed").length;
  const pendingCount     = stats?.pendingOrders   ?? 0;
  const deliveredCount   = stats?.deliveredOrders ?? 0;
  const pendingInterests = exportStats?.pendingInterests ?? 0;

  const upcomingHarvests = useMemo(
    () =>
      crops
        .filter((c) => {
          const d = daysUntilDate(c.harvestDate);
          return d !== null && d >= 0;
        })
        .sort((a, b) => new Date(a.harvestDate) - new Date(b.harvestDate))
        .slice(0, 4),
    [crops]
  );

  const overdueHarvests = useMemo(
    () =>
      crops.filter((c) => {
        const d = daysUntilDate(c.harvestDate);
        return d !== null && d < 0 && !["sold", "listed"].includes(c.status);
      }),
    [crops]
  );

  const lowStockCrops = useMemo(() => crops.filter(isLowStockCrop).slice(0, 4), [crops]);

  const actions = useMemo(
    () =>
      buildPriorityActions({
        stats,
        recentOrders,
        exportStats,
        upcomingHarvests,
        overdueHarvests,
        loadingStats,
        loadingExport,
        loadingCrops,
      }),
    [stats, recentOrders, exportStats, upcomingHarvests, overdueHarvests, loadingStats, loadingExport, loadingCrops]
  );

  const activity = useMemo(() => {
    const events = [];
    const statusMap = {
      pending:    { Icon: Package,      color: "#d97706", bg: "#fef3c7", text: (o) => `Order received: ${o.cropName || "Crop"}` },
      accepted:   { Icon: CheckCircle2, color: "#16a34a", bg: "#dcfce7", text: (o) => `Order accepted: ${o.cropName || "Crop"}` },
      processing: { Icon: Wrench,       color: "#7c3aed", bg: "#f3e8ff", text: (o) => `Processing: ${o.cropName || "Crop"}` },
      shipped:    { Icon: Truck,        color: "#0284c7", bg: "#e0f2fe", text: (o) => `Shipped: ${o.cropName || "Crop"}` },
      delivered:  { Icon: Trophy,       color: "#15803d", bg: "#dcfce7", text: (o) => `Delivered: ${o.cropName || "Crop"} to ${o.buyerName || "buyer"}` },
      cancelled:  { Icon: XCircle,      color: "#dc2626", bg: "#fee2e2", text: (o) => `Cancelled: ${o.cropName || "Crop"}` },
      rejected:   { Icon: Ban,          color: "#64748b", bg: "#f1f5f9", text: (o) => `Rejected: ${o.cropName || "Crop"}` },
    };

    recentOrders.forEach((o) => {
      const ts = o.updatedAt || o.createdAt;
      const cfg = statusMap[o.status];
      if (ts && cfg) {
        events.push({ ts: new Date(ts).getTime(), Icon: cfg.Icon, color: cfg.color, bg: cfg.bg, text: cfg.text(o) });
      }
    });

    crops.forEach((c) => {
      const d = daysUntilDate(c.createdAt);
      if (c.createdAt && d !== null && d >= -30) {
        events.push({
          ts: new Date(c.createdAt).getTime(),
          Icon: Leaf,
          color: "#16a34a",
          bg: "#dcfce7",
          text: `Crop listed: ${c.name} (${c.quantity} ${c.unit})`,
        });
      }
    });

    return events.sort((a, b) => b.ts - a.ts).slice(0, 6);
  }, [recentOrders, crops]);

  const incomeChart = useMemo(
    () => buildMonthlyIncomeSeries(analytics?.income?.monthly || []),
    [analytics]
  );

  const profileSummary = useMemo(
    () => calculateProfileCompletion(user, "farmer", user.farmName ? { farmName: user.farmName } : null),
    [user]
  );

  const tips = useMemo(
    () =>
      buildContextualTips({
        totalCrops: stats?.totalCrops ?? crops.length,
        pendingOrders: pendingCount,
        hasFarmProfile: Boolean(user.farmName),
      }),
    [stats, crops.length, pendingCount, user.farmName]
  );

  const isLoadingCore = loadingStats || loadingExport || loadingCrops;

  return (
    <>
      <style>{DS + EXTRA_CSS}</style>

      {/* 1. HERO HEADER */}
      <div className="fd-hero">
        <div className="fd-hero-left">
          <UserAvatarBadge user={user} fallbackLetter="F" className="fd-hero-avatar" />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#15803d" }}>
              Farmer Workspace
            </div>
            <h1 className="pg-title" style={{ marginTop: 2 }}>
              {getTimeGreeting()}, {user.name?.split(" ")[0] || "Farmer"}
            </h1>
            <div className="fd-hero-meta">
              {(user.district || user.state) && (
                <span className="fd-meta-pill">
                  <MapPin size={12} color="#16a34a" />
                  {[user.district, user.state].filter(Boolean).join(", ")}
                </span>
              )}
              <span className="fd-meta-pill green">
                <Sprout size={12} /> {listedCropCount} Live Listings
              </span>
              {pendingCount > 0 && (
                <Link to="/farmer/orders" className="fd-meta-pill" style={{ background: "#fffbeb", borderColor: "#fde68a", color: "#b45309", textDecoration: "none" }}>
                  <Package size={12} /> {pendingCount} Pending Order{pendingCount > 1 ? "s" : ""}
                </Link>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Link to="/farmer/smart-farm-planner" className="btn-ghost" style={{ padding: "9px 14px", fontSize: 13 }}>
            <Sparkles size={14} color="#16a34a" /> Smart Planner
          </Link>
          <button
            type="button"
            onClick={refreshAll}
            disabled={refreshing}
            className="btn-ghost"
            style={{ padding: "9px 14px", fontSize: 13 }}
          >
            <RefreshCw size={14} className={refreshing ? "spin" : ""} />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
          <Link to="/farmer/crops/add" className="btn-green" id="dash-add-crop" style={{ padding: "9px 16px", fontSize: 13 }}>
            <Plus size={15} strokeWidth={2.5} /> Add Crop
          </Link>
        </div>
      </div>

      {errStats && (
        <div className="alert-error" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={15} /> {errStats}
          </span>
          <button type="button" onClick={fetchStats} className="btn-sm" style={{ background: "#ffffff", border: "1px solid #fecaca", color: "#dc2626" }}>
            Retry
          </button>
        </div>
      )}

      {/* 2. KPI STRIP (Balanced 4 Cards) */}
      <div className="fd-kpi-grid">
        {loadingStats ? (
          [1, 2, 3, 4].map((i) => (
            <div key={i} className="fd-kpi-card">
              <Skel h={28} />
              <Skel h={32} />
              <Skel h={16} />
            </div>
          ))
        ) : (
          [
            {
              Icon: Sprout,
              label: "Active Crops",
              value: activeCropCount,
              sub: `${listedCropCount} listed · ${stats?.totalCrops ?? crops.length} total`,
              color: "#16a34a",
              bg: "#f0fdf4",
              pillBg: "#dcfce7",
              pillColor: "#15803d",
              to: "/farmer/crops",
            },
            {
              Icon: Package,
              label: "Total Orders",
              value: stats?.totalOrders ?? 0,
              sub: pendingCount > 0 ? `${pendingCount} pending reply` : `${deliveredCount} delivered`,
              color: "#0284c7",
              bg: "#f0f9ff",
              pillBg: pendingCount > 0 ? "#fef3c7" : "#e0f2fe",
              pillColor: pendingCount > 0 ? "#b45309" : "#0369a1",
              to: "/farmer/orders",
            },
            {
              Icon: IndianRupee,
              label: "Total Earnings",
              value: `₹${Number(stats?.totalIncome || 0).toLocaleString("en-IN")}`,
              sub: `${deliveredCount} delivered order${deliveredCount !== 1 ? "s" : ""}`,
              color: "#d97706",
              bg: "#fffbeb",
              pillBg: "#fef3c7",
              pillColor: "#b45309",
              to: "/farmer/income",
            },
            {
              Icon: Globe2,
              label: "Export Interests",
              value: pendingInterests,
              sub: `${exportStats?.listingCount ?? 0} active export listing${(exportStats?.listingCount ?? 0) !== 1 ? "s" : ""}`,
              color: "#7c3aed",
              bg: "#f5f3ff",
              pillBg: "#f3e8ff",
              pillColor: "#6d28d9",
              to: "/farmer/export",
            },
          ].map(({ Icon, label, value, sub, color, bg, pillBg, pillColor, to }) => (
            <Link key={label} to={to} className="fd-kpi-card">
              <div className="fd-kpi-top">
                <div className="fd-kpi-icon" style={{ background: bg, color }}>
                  <Icon size={18} strokeWidth={2} />
                </div>
                <ArrowRight size={15} className="fd-kpi-arrow" />
              </div>
              <div className="fd-kpi-val">{value}</div>
              <div className="fd-kpi-lbl">{label}</div>
              <span className="fd-kpi-sub" style={{ background: pillBg, color: pillColor }}>
                {sub}
              </span>
            </Link>
          ))
        )}
      </div>

      {/* 3. REVENUE PULSE CHART + ACTION CENTER */}
      <div className="fd-two">
        {/* Monthly Revenue Pulse */}
        <div className="fd-card">
          <div className="fd-sec-head">
            <div>
              <div className="fd-sec-title">
                <TrendingUp size={17} color="#16a34a" /> Monthly Income Pulse
              </div>
              <div className="fd-sec-sub">Delivered farm earnings across {new Date().getFullYear()}</div>
            </div>
            <Link to="/farmer/farm-analytics" className="fd-link-pill">
              Full Analytics <ArrowRight size={13} />
            </Link>
          </div>

          {incomeChart.yearlyTotal === 0 && !stats?.totalIncome ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "28px 12px", color: "#64748b", fontSize: 13 }}>
              <BarChart3 size={34} color="#cbd5e1" style={{ marginBottom: 8 }} />
              No delivered earnings recorded yet this year.
            </div>
          ) : (
            <div style={{ width: "100%", height: 215, marginTop: "auto" }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={incomeChart.series} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} width={54} tickFormatter={formatRupeeCompact} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(v) => [`₹${Number(v || 0).toLocaleString("en-IN")}`, "Income"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#16a34a"
                    strokeWidth={2.5}
                    fill="url(#dashIncomeGrad)"
                    dot={{ r: 3, fill: "#16a34a", stroke: "#ffffff", strokeWidth: 1.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Priority Action & Stock Center */}
        <div className="fd-card">
          <div className="fd-sec-head">
            <div>
              <div className="fd-sec-title">
                <AlertTriangle size={17} color="#d97706" /> Action Required
              </div>
              <div className="fd-sec-sub">Prioritized tasks and low-stock watch</div>
            </div>
            {!isLoadingCore && actions.length > 0 && (
              <span className="badge badge-amber">{actions.length} Pending</span>
            )}
          </div>

          {isLoadingCore ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Skel h={48} /><Skel h={48} />
            </div>
          ) : actions.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderRadius: 12, background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#15803d", fontSize: 13, fontWeight: 600 }}>
              <CheckCircle2 size={16} /> All caught up — no urgent actions right now.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {actions.slice(0, 4).map((a) => (
                <Link key={a.key} to={a.to} state={a.navState} className={`fd-action-row ${a.priority}`}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                    <span className={`fd-priority-chip ${a.priority}`}>{a.label}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {a.msg}
                      </div>
                      {a.sub && <div style={{ fontSize: 11, color: "#64748b", marginTop: 1 }}>{a.sub}</div>}
                    </div>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#15803d", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 3 }}>
                    {a.cta} <ArrowRight size={12} />
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Integrated Low-Stock Watch */}
          {!loadingCrops && (
            <div className="fd-stock-chips" style={{ marginTop: "auto" }}>
              {lowStockCrops.length > 0 ? (
                <>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#b45309", display: "inline-flex", alignItems: "center", gap: 4, width: "100%" }}>
                    <AlertCircle size={12} /> Low Stock (&le; 50 kg):
                  </span>
                  {lowStockCrops.map((c) => (
                    <Link key={c._id} to={`/farmer/crops/${c._id}`} className="fd-stock-chip">
                      <span>{c.name}</span>
                      <span style={{ color: "#b45309", fontWeight: 800 }}>· {c.quantity} {c.unit}</span>
                    </Link>
                  ))}
                </>
              ) : crops.length > 0 ? (
                <span style={{ fontSize: 12, fontWeight: 600, color: "#15803d", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle2 size={14} /> All listed crops have healthy stock (&gt; 50 kg).
                </span>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* 4. LIVE MANDI WATCH + UPCOMING HARVESTS */}
      <div className="fd-two">
        {/* Market Watch */}
        <div className="fd-card">
          <div className="fd-sec-head">
            <div>
              <div className="fd-sec-title">
                <BarChart3 size={17} color="#0284c7" /> Market Watch
              </div>
              <div className="fd-sec-sub">
                {priceMode === "crops"
                  ? "APMC prices for your listed crops"
                  : `Top mandi benchmarks (${user.state || "Karnataka"})`}
              </div>
            </div>
            <Link to="/farmer/market-trends" className="fd-link-pill" style={{ color: "#0284c7" }}>
              Explore Markets <ArrowRight size={13} />
            </Link>
          </div>

          {loadingPrices ? (
            <div className="fd-price-grid">
              {[1, 2, 3].map((i) => <Skel key={i} h={84} />)}
            </div>
          ) : prices.length === 0 ? (
            <div style={{ textAlign: "center", padding: "24px 12px", color: "#64748b", fontSize: 13 }}>
              Check daily state-wise APMC mandi rates in Market Trends.
            </div>
          ) : (
            <div className="fd-price-grid">
              {prices.map((p) => (
                <div key={p.name} className="fd-price-tile">
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#334155", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {p.name}
                  </div>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 20, fontWeight: 800, color: "#0f172a", marginTop: 4 }}>
                    ₹{Number(p.modalPrice || 0).toLocaleString("en-IN")}
                    <span style={{ fontSize: 11, fontWeight: 500, color: "#64748b" }}>/q</span>
                  </div>
                  <div style={{ fontSize: 11, color: "#15803d", fontWeight: 600, marginTop: 4, display: "flex", alignItems: "center", gap: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <MapPin size={10} /> {p.market}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Harvests & Profile Completion */}
        <div className="fd-card">
          <div className="fd-sec-head">
            <div>
              <div className="fd-sec-title">
                <Sprout size={17} color="#16a34a" /> Upcoming Harvests
              </div>
              <div className="fd-sec-sub">Scheduled crop harvest timeline</div>
            </div>
            <Link to="/farmer/crops" className="fd-link-pill">
              My Crops <ArrowRight size={13} />
            </Link>
          </div>

          {loadingCrops ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Skel h={42} /><Skel h={42} />
            </div>
          ) : upcomingHarvests.length === 0 ? (
            <div style={{ padding: "18px 0", color: "#64748b", fontSize: 13 }}>
              No upcoming harvest dates set.{" "}
              <Link to="/farmer/crops" style={{ color: "#15803d", fontWeight: 700, textDecoration: "none" }}>
                Update crops →
              </Link>
            </div>
          ) : (
            <div>
              {upcomingHarvests.map((c) => {
                const d = daysUntilDate(c.harvestDate);
                const color = d <= 7 ? "#d97706" : "#15803d";
                return (
                  <Link key={c._id} to={`/farmer/crops/${c._id}`} className="fd-harvest-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}>{c.name}</div>
                      <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                        {c.location} · {c.quantity} {c.unit}
                      </div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, color, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 20 }}>
                      {d === 0 ? "Today" : `${d}d left`}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          {profileSummary.percent < 100 && (
            <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#475569", fontWeight: 600 }}>
                <User size={14} color="#0284c7" />
                <span>Profile Strength: <strong style={{ color: "#0f172a" }}>{profileSummary.percent}%</strong></span>
              </div>
              <Link to="/farmer/profile" className="fd-link-pill" style={{ color: "#0284c7" }}>
                Complete Profile <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 5. ACTIVITY TIMELINE + EXPORT HUB */}
      <div className="fd-two">
        {/* Recent Activity */}
        <div className="fd-card">
          <div className="fd-sec-head">
            <div>
              <div className="fd-sec-title">
                <Clock size={17} color="#64748b" /> Recent Activity
              </div>
              <div className="fd-sec-sub">Latest orders and crop updates</div>
            </div>
            <Link to="/farmer/orders" className="fd-link-pill" style={{ color: "#475569" }}>
              All Orders <ArrowRight size={13} />
            </Link>
          </div>

          {loadingStats || loadingCrops ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Skel h={38} /><Skel h={38} /><Skel h={38} />
            </div>
          ) : activity.length === 0 ? (
            <div style={{ padding: "20px 0", color: "#64748b", fontSize: 13 }}>No recent activity yet.</div>
          ) : (
            <div>
              {activity.map((ev, idx) => {
                const EvIcon = ev.Icon;
                return (
                  <div key={idx} className="fd-act-row">
                    <div className="fd-act-icon" style={{ background: ev.bg, color: ev.color }}>
                      <EvIcon size={14} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 500, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {ev.text}
                    </div>
                    <span style={{ fontSize: 11, color: "#64748b", whiteSpace: "nowrap" }}>
                      {formatRelativeTime(ev.ts)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Export Opportunities & Portfolio Summary */}
        <div className="fd-card" style={{ background: "linear-gradient(135deg,#f8fafc 0%,#f0f9ff 100%)", borderColor: "#dbeafe" }}>
          <div className="fd-sec-head">
            <div>
              <div className="fd-sec-title">
                <Globe2 size={17} color="#0284c7" /> Export Hub
              </div>
              <div className="fd-sec-sub">Global trade & buyer interest</div>
            </div>
            <Link to="/farmer/export" className="fd-link-pill" style={{ color: "#0284c7" }}>
              Open Hub <ArrowRight size={13} />
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 10, marginBottom: 16 }}>
            {[
              [exportStats?.listingCount ?? 0, "Listings", "#0f172a"],
              [pendingInterests, "Pending", "#d97706"],
              [exportStats?.unreadInterests ?? 0, "Unread", "#0284c7"],
            ].map(([val, lbl, color]) => (
              <div key={lbl} style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px 8px", textAlign: "center" }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 22, fontWeight: 800, color }}>{val}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#64748b", marginTop: 2 }}>{lbl}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: "auto", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => navigate("/farmer/export", { state: { tab: "listings" } })}
              className="btn-ghost"
              style={{ flex: 1, justifyContent: "center", fontSize: 12.5, padding: "9px 12px" }}
            >
              <Wheat size={14} color="#0284c7" /> My Export Listings
            </button>
            <button
              type="button"
              onClick={() => navigate("/farmer/export", { state: { tab: "listings", openCreate: true } })}
              className="btn-green"
              style={{ flex: 1, justifyContent: "center", fontSize: 12.5, padding: "9px 12px" }}
            >
              <Plus size={14} /> List Produce
            </button>
          </div>
        </div>
      </div>

      {/* 6. SYMMETRIC QUICK ACTIONS (8 Tools: 4x2 Grid) */}
      <div style={{ marginBottom: 20 }}>
        <div className="fd-sec-head" style={{ marginBottom: 12 }}>
          <div className="fd-sec-title">Quick Actions</div>
        </div>
        <div className="fd-quick-grid">
          {[
            { Icon: Plus,         label: "Add New Crop",      to: "/farmer/crops/add",          color: "#16a34a", bg: "#f0fdf4" },
            { Icon: Sparkles,     label: "Smart Planner",     to: "/farmer/smart-farm-planner", color: "#15803d", bg: "#dcfce7" },
            { Icon: Microscope,   label: "Disease Detection", to: "/farmer/disease-detection",  color: "#7c3aed", bg: "#f5f3ff" },
            { Icon: TrendingUp,   label: "Price Prediction",  to: "/farmer/price-prediction",   color: "#0284c7", bg: "#f0f9ff" },
            { Icon: BarChart3,    label: "Market Trends",     to: "/farmer/market-trends",      color: "#ea580c", bg: "#fff7ed" },
            { Icon: CloudSun,     label: "Weather Advisory",  to: "/farmer/weather",            color: "#d97706", bg: "#fffbeb" },
            { Icon: ShoppingCart, label: "Buy Farm Inputs",   to: "/farmer/inputs",             color: "#0d9488", bg: "#f0fdfa" },
            { Icon: Bot,          label: "AI Assistant",      to: "/farmer/assistant",          color: "#4f46e5", bg: "#eef2ff" },
          ].map(({ Icon, label, to, color, bg }) => (
            <Link key={to} to={to} className="fd-quick-card">
              <div className="fd-quick-icon" style={{ background: bg, color }}>
                <Icon size={18} strokeWidth={2} />
              </div>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* 7. CONTEXT-AWARE FARMER GUIDANCE */}
      <div className="fd-card">
        <div className="fd-sec-head" style={{ marginBottom: 12 }}>
          <div className="fd-sec-title">
            <Sparkles size={16} color="#16a34a" /> Recommended Next Steps
          </div>
        </div>
        <div className="fd-tips-grid">
          {tips.map((tip) => (
            <Link key={tip.key} to={tip.to} className="fd-tip-link">
              <span>{tip.text}</span>
              <ArrowRight size={14} style={{ flexShrink: 0 }} />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
