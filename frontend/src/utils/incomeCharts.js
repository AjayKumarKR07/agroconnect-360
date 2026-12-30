import {
  MONTHS_SHORT,
  CROP_REVENUE_COLORS,
  formatRupeeCompact,
  buildStatusBreakdown,
} from "./farmAnalyticsCharts.js";

export { formatRupeeCompact };

const PAYMENT_COLORS = {
  razorpay: "#0284c7",
  upi: "#16a34a",
  cod: "#d97706",
  card: "#7c3aed",
  netbanking: "#0d9488",
};

const FALLBACK_PAYMENT_COLORS = ["#0284c7", "#16a34a", "#7c3aed", "#d97706", "#ea580c", "#0d9488"];

function parseTransactionDate(tx) {
  const raw = tx?.date || tx?.deliveredAt || tx?.createdAt;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function getTransactionAmount(tx) {
  const val = Number(tx?.amount ?? tx?.totalAmount ?? 0);
  return Number.isFinite(val) && val > 0 ? val : 0;
}

/**
 * Aggregates transactions across Jan..Dec for a given year, tracking revenue, order count, and quantity.
 */
export function buildMonthlyIncomeBreakdown(
  transactions = [],
  targetYear = new Date().getFullYear(),
  currentMonthIdx = new Date().getMonth()
) {
  const buckets = MONTHS_SHORT.map((month, idx) => ({
    month,
    monthIdx: idx,
    revenue: 0,
    orders: 0,
    quantity: 0,
    isCurrentMonth: idx === currentMonthIdx,
    isPeak: false,
  }));

  for (const tx of Array.isArray(transactions) ? transactions : []) {
    const d = parseTransactionDate(tx);
    if (!d || d.getFullYear() !== targetYear) continue;
    const m = d.getMonth();
    const bucket = buckets[m];
    if (!bucket) continue;
    bucket.revenue += getTransactionAmount(tx);
    bucket.orders += 1;
    const qty = Number(tx?.quantity || 0);
    if (Number.isFinite(qty) && qty > 0) bucket.quantity += qty;
  }

  const maxRevenue = Math.max(...buckets.map((b) => b.revenue), 0);
  const peakIdx = maxRevenue > 0 ? buckets.findIndex((b) => b.revenue === maxRevenue) : -1;
  if (peakIdx >= 0) buckets[peakIdx].isPeak = true;

  const yearlyTotal = buckets.reduce((sum, b) => sum + b.revenue, 0);
  const activeMonths = buckets.filter((b) => b.revenue > 0).length;

  return {
    series: buckets,
    yearlyTotal,
    maxRevenue,
    activeMonths,
    peakMonth: peakIdx >= 0 ? { month: buckets[peakIdx].month, revenue: buckets[peakIdx].revenue } : null,
  };
}

/**
 * Groups transaction earnings by crop name sorted highest-revenue first.
 */
export function buildIncomeByCrop(transactions = []) {
  const byCrop = new Map();

  for (const tx of Array.isArray(transactions) ? transactions : []) {
    const rev = getTransactionAmount(tx);
    const crop = String(tx?.cropName || tx?.crop?.name || "Other Produce").trim() || "Other Produce";
    const entry = byCrop.get(crop) || { crop, revenue: 0, orders: 0, quantity: 0 };
    entry.revenue += rev;
    entry.orders += 1;
    const qty = Number(tx?.quantity || 0);
    if (Number.isFinite(qty) && qty > 0) entry.quantity += qty;
    byCrop.set(crop, entry);
  }

  const sorted = [...byCrop.values()]
    .filter((item) => item.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue);

  const totalRevenue = sorted.reduce((sum, item) => sum + item.revenue, 0);
  const series = sorted.map((item, idx) => ({
    ...item,
    sharePct: totalRevenue > 0 ? Number(((item.revenue / totalRevenue) * 100).toFixed(1)) : 0,
    color: CROP_REVENUE_COLORS[idx % CROP_REVENUE_COLORS.length],
  }));

  return { series, totalRevenue };
}

/**
 * Groups transaction revenue by payment method for Donut/Pie chart visualization.
 */
export function buildIncomeByPayment(transactions = [], labelMap = {}) {
  const byMethod = new Map();

  for (const tx of Array.isArray(transactions) ? transactions : []) {
    const rev = getTransactionAmount(tx);
    if (rev <= 0) continue;
    const rawKey = String(tx?.paymentMethod || "other").trim().toLowerCase() || "other";
    const label =
      labelMap[rawKey] ||
      (rawKey === "razorpay" ? "Online (Razorpay)" : rawKey.toUpperCase());
    const entry = byMethod.get(rawKey) || { key: rawKey, label, value: 0, orders: 0 };
    entry.value += rev;
    entry.orders += 1;
    byMethod.set(rawKey, entry);
  }

  const items = [...byMethod.values()]
    .sort((a, b) => b.value - a.value)
    .map((item, idx) => ({
      label: item.label,
      value: item.value,
      color: PAYMENT_COLORS[item.key] || FALLBACK_PAYMENT_COLORS[idx % FALLBACK_PAYMENT_COLORS.length],
    }));

  return buildStatusBreakdown(items);
}
