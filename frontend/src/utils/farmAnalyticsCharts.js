export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const CROP_REVENUE_COLORS = ["#16a34a", "#0284c7", "#7c3aed", "#d97706", "#ea580c", "#0d9488"];

/**
 * Formats Rupee ticks compactly for chart axes (e.g. ₹0, ₹500, ₹12.5k, ₹1.2L).
 */
export function formatRupeeCompact(value) {
  const n = Number(value || 0);
  if (!Number.isFinite(n) || n === 0) return "₹0";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs < 1000) return `${sign}₹${Math.round(abs)}`;
  if (abs < 100000) {
    const k = Number((abs / 1000).toFixed(1));
    return `${sign}₹${k}k`;
  }
  const l = Number((abs / 100000).toFixed(2));
  return `${sign}₹${l}L`;
}

/**
 * Builds the 12-month Jan..Dec bar series and identifies the peak earning month.
 */
export function buildMonthlyIncomeSeries(monthly = [], currentMonthIdx = new Date().getMonth()) {
  const safeMonthly = Array.from({ length: 12 }, (_, idx) => {
    const val = Number(monthly?.[idx] ?? 0);
    return Number.isFinite(val) && val > 0 ? val : 0;
  });

  const maxIncome = Math.max(...safeMonthly, 0);
  const peakIdx = maxIncome > 0 ? safeMonthly.indexOf(maxIncome) : -1;

  const series = MONTHS_SHORT.map((month, idx) => ({
    month,
    income: safeMonthly[idx],
    isCurrentMonth: idx === currentMonthIdx,
    isPeak: idx === peakIdx,
  }));

  const yearlyTotal = safeMonthly.reduce((sum, v) => sum + v, 0);

  return {
    series,
    yearlyTotal,
    maxIncome,
    peakMonth: peakIdx >= 0 ? { month: MONTHS_SHORT[peakIdx], income: safeMonthly[peakIdx] } : null,
  };
}

/**
 * Enriches status items with percentage shares and filters zero slices for Pie/Donut rendering.
 */
export function buildStatusBreakdown(items = []) {
  const normalized = (Array.isArray(items) ? items : []).map((item) => {
    const value = Number(item?.value || 0);
    return {
      label: String(item?.label || ""),
      value: Number.isFinite(value) && value > 0 ? value : 0,
      color: item?.color || "#16a34a",
    };
  });

  const total = normalized.reduce((sum, item) => sum + item.value, 0);
  const rows = normalized.map((item) => ({
    ...item,
    pct: total > 0 ? Number(((item.value / total) * 100).toFixed(1)) : 0,
  }));

  return {
    total,
    rows,
    activeSlices: rows.filter((r) => r.value > 0),
  };
}

/**
 * Formats delivered crop sales for horizontal bar charts with revenue share % and distinct colors.
 */
export function buildCropRevenueSeries(cropSales = []) {
  const normalized = (Array.isArray(cropSales) ? cropSales : [])
    .map((entry) => ({
      crop: String(entry?.crop || "Unknown"),
      revenue: Number(entry?.revenue || 0),
    }))
    .filter((entry) => Number.isFinite(entry.revenue) && entry.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue);

  const totalRevenue = normalized.reduce((sum, item) => sum + item.revenue, 0);
  const series = normalized.map((item, idx) => ({
    ...item,
    sharePct: totalRevenue > 0 ? Number(((item.revenue / totalRevenue) * 100).toFixed(1)) : 0,
    color: CROP_REVENUE_COLORS[idx % CROP_REVENUE_COLORS.length],
  }));

  return { series, totalRevenue };
}

/**
 * Formats 6-month revenue trend records for AreaChart rendering.
 */
export function buildRevenueTrendSeries(revenueTrend = []) {
  return (Array.isArray(revenueTrend) ? revenueTrend : []).map((item) => {
    const income = Number(item?.income || 0);
    return {
      label: String(item?.label || ""),
      income: Number.isFinite(income) && income > 0 ? income : 0,
    };
  });
}
