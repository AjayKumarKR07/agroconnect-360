export const LOW_STOCK_KG = 50;

export function getTimeGreeting(hour = new Date().getHours()) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function daysUntilDate(d, nowMs = Date.now()) {
  if (!d) return null;
  const ts = new Date(d).getTime();
  if (Number.isNaN(ts)) return null;
  return Math.ceil((ts - nowMs) / 86400000);
}

export function formatRelativeTime(ts, nowMs = Date.now()) {
  const diff = nowMs - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d === 1) return "Yesterday";
  return `${d} days ago`;
}

export function normalizeToKg(quantity, unit) {
  const q = Number(quantity);
  if (!Number.isFinite(q) || q <= 0) return null;
  switch (unit) {
    case "kg":
      return q;
    case "quintal":
      return q * 100;
    case "ton":
      return q * 1000;
    default:
      return null;
  }
}

export function isLowStockCrop(crop) {
  if (!crop || !["listed", "ready"].includes(crop.status)) return false;
  const kg = normalizeToKg(crop.quantity, crop.unit);
  return kg !== null && kg <= LOW_STOCK_KG;
}

export function buildPriorityActions({
  stats,
  recentOrders = [],
  exportStats,
  upcomingHarvests = [],
  overdueHarvests = [],
  loadingStats = false,
  loadingExport = false,
  loadingCrops = false,
}) {
  const actions = [];
  const pendingCount = stats?.pendingOrders ?? 0;
  const acceptedCount = stats?.acceptedOrders ?? 0;
  const pendingInterests = exportStats?.pendingInterests ?? 0;

  if (!loadingStats && stats && pendingCount > 0) {
    const latestPending = recentOrders.find((o) => o.status === "pending");
    actions.push({
      key: "pending-orders",
      priority: "urgent",
      label: "Urgent",
      msg: `${pendingCount} order${pendingCount > 1 ? "s" : ""} awaiting your response`,
      sub: latestPending?.cropName ? `Latest: ${latestPending.cropName}` : undefined,
      to: "/farmer/orders",
      cta: "Review",
    });
  }

  if (!loadingCrops && overdueHarvests.length > 0) {
    actions.push({
      key: "overdue-harvests",
      priority: "urgent",
      label: "Urgent",
      msg: `${overdueHarvests.length} crop${overdueHarvests.length > 1 ? "s" : ""} past harvest date — update status`,
      sub: overdueHarvests[0]?.name ? `e.g. ${overdueHarvests[0].name}` : undefined,
      to: "/farmer/crops",
      cta: "Update",
    });
  }

  if (!loadingStats && stats && acceptedCount > 0) {
    actions.push({
      key: "accepted-orders",
      priority: "attention",
      label: "Attention",
      msg: `${acceptedCount} accepted order${acceptedCount > 1 ? "s" : ""} ready to pack`,
      to: "/farmer/orders",
      cta: "Pack",
    });
  }

  if (!loadingExport && exportStats && pendingInterests > 0) {
    actions.push({
      key: "export-interests",
      priority: "attention",
      label: "Attention",
      msg: `${pendingInterests} export interest${pendingInterests > 1 ? "s" : ""} awaiting your reply`,
      sub: exportStats.unreadInterests > 0 ? `${exportStats.unreadInterests} unread` : undefined,
      to: "/farmer/export",
      cta: "Reply",
      navState: { tab: "interests" },
    });
  }

  const nearHarvests = upcomingHarvests.filter((c) => {
    const d = daysUntilDate(c.harvestDate);
    return d !== null && d <= 7;
  });

  if (!loadingCrops && nearHarvests.length > 0) {
    const firstDays = daysUntilDate(nearHarvests[0].harvestDate);
    actions.push({
      key: "near-harvests",
      priority: "upcoming",
      label: "Upcoming",
      msg:
        nearHarvests.length === 1
          ? `${nearHarvests[0].name} harvest in ${firstDays} day${firstDays !== 1 ? "s" : ""}`
          : `${nearHarvests.length} crops harvesting within 7 days`,
      to: "/farmer/crops",
      cta: "View",
    });
  }

  return actions;
}

export function buildContextualTips({ totalCrops = 0, pendingOrders = 0, hasFarmProfile = false }) {
  const tips = [];
  if (pendingOrders > 0) {
    tips.push({ key: "orders", text: `Review ${pendingOrders} pending buyer order${pendingOrders > 1 ? "s" : ""}`, to: "/farmer/orders" });
  }
  if (totalCrops === 0) {
    tips.push({ key: "first-crop", text: "Add your first crop listing to reach buyers", to: "/farmer/crops/add" });
  } else {
    tips.push({ key: "add-crop", text: "Keep stock quantities & photos updated for higher trust", to: "/farmer/crops" });
  }
  if (!hasFarmProfile) {
    tips.push({ key: "my-farm", text: "Complete My Farm details for tailored smart plans", to: "/farmer/my-farm" });
  }
  tips.push({ key: "disease", text: "Scan any leaf photo for instant AI disease diagnosis", to: "/farmer/disease-detection" });
  tips.push({ key: "predict", text: "Check 7-day mandi price forecasts before harvesting", to: "/farmer/price-prediction" });
  return tips.slice(0, 4);
}
