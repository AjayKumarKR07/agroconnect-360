import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatRupeeCompact,
  buildMonthlyIncomeSeries,
  buildStatusBreakdown,
  buildCropRevenueSeries,
  buildRevenueTrendSeries,
} from "../src/utils/farmAnalyticsCharts.js";

describe("farmAnalyticsCharts utility", () => {
  it("formats rupee axis ticks compactly", () => {
    assert.equal(formatRupeeCompact(0), "₹0");
    assert.equal(formatRupeeCompact(450), "₹450");
    assert.equal(formatRupeeCompact(12000), "₹12k");
    assert.equal(formatRupeeCompact(12500), "₹12.5k");
    assert.equal(formatRupeeCompact(150000), "₹1.5L");
  });

  it("builds 12-month income series and identifies peak month accurately", () => {
    const monthly = Array(12).fill(0);
    monthly[10] = 12000;
    monthly[11] = 20180;
    const res = buildMonthlyIncomeSeries(monthly, 11);

    assert.equal(res.series.length, 12);
    assert.equal(res.yearlyTotal, 32180);
    assert.deepEqual(res.peakMonth, { month: "Dec", income: 20180 });
    assert.equal(res.series[11].isPeak, true);
    assert.equal(res.series[11].isCurrentMonth, true);
    assert.equal(res.series[10].income, 12000);
  });

  it("computes status breakdown percentages and omits zero slices from active donut slices", () => {
    const status = buildStatusBreakdown([
      { label: "Pending", value: 1, color: "#d97706" },
      { label: "Accepted", value: 0, color: "#16a34a" },
      { label: "Delivered", value: 3, color: "#0284c7" },
      { label: "Cancelled", value: 0, color: "#dc2626" },
    ]);

    assert.equal(status.total, 4);
    assert.equal(status.rows.length, 4);
    assert.equal(status.rows[0].pct, 25);
    assert.equal(status.rows[2].pct, 75);
    assert.deepEqual(
      status.activeSlices.map((s) => s.label),
      ["Pending", "Delivered"]
    );
  });

  it("sorts crop revenue descending with share percentages and builds 6-month trend", () => {
    const crops = buildCropRevenueSeries([
      { crop: "potato", revenue: 60 },
      { crop: "tamota", revenue: 20000 },
      { crop: "onion", revenue: 12000 },
      { crop: "mnqgo", revenue: 120 },
    ]);

    assert.equal(crops.totalRevenue, 32180);
    assert.deepEqual(
      crops.series.map((c) => c.crop),
      ["tamota", "onion", "mnqgo", "potato"]
    );
    assert.equal(crops.series[0].sharePct, 62.2);
    assert.equal(crops.series[3].sharePct, 0.2);

    const trend = buildRevenueTrendSeries([
      { label: "Jul 26", income: 0 },
      { label: "Dec 26", income: 32180 },
    ]);
    assert.deepEqual(trend, [
      { label: "Jul 26", income: 0 },
      { label: "Dec 26", income: 32180 },
    ]);
  });
});
