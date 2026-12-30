import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildMonthlyIncomeBreakdown,
  buildIncomeByCrop,
  buildIncomeByPayment,
  formatRupeeCompact,
} from "../src/utils/incomeCharts.js";

const SAMPLE_TRANSACTIONS = [
  {
    orderId: "ord-1",
    date: "2026-10-14T10:00:00.000Z",
    cropName: "Tomato",
    quantity: 20,
    amount: 20000,
    paymentMethod: "razorpay",
  },
  {
    orderId: "ord-2",
    date: "2026-10-21T10:00:00.000Z",
    cropName: "Onion",
    quantity: 12,
    amount: 12060,
    paymentMethod: "cod",
  },
  {
    orderId: "ord-3",
    date: "2026-11-05T10:00:00.000Z",
    cropName: "Mango",
    quantity: 6,
    amount: 120,
    paymentMethod: "razorpay",
  },
  {
    orderId: "ord-old",
    date: "2025-05-01T10:00:00.000Z",
    cropName: "Wheat",
    quantity: 50,
    amount: 5000,
    paymentMethod: "upi",
  },
];

describe("incomeCharts utility", () => {
  it("formats rupee ticks cleanly and builds 12-month series for target year", () => {
    assert.equal(formatRupeeCompact(32060), "₹32.1k");
    const result = buildMonthlyIncomeBreakdown(SAMPLE_TRANSACTIONS, 2026, 11);
    assert.equal(result.series.length, 12);
    assert.equal(result.yearlyTotal, 32180);
    assert.equal(result.activeMonths, 2);
    assert.deepEqual(result.peakMonth, { month: "Oct", revenue: 32060 });

    const oct = result.series.find((m) => m.month === "Oct");
    assert.equal(oct.orders, 2);
    assert.equal(oct.quantity, 32);
    assert.equal(oct.isPeak, true);

    const dec = result.series.find((m) => m.month === "Dec");
    assert.equal(dec.isCurrentMonth, true);
    assert.equal(dec.revenue, 0);
  });

  it("groups transactions by crop revenue descending with percentage shares", () => {
    const cropSummary = buildIncomeByCrop(SAMPLE_TRANSACTIONS);
    assert.equal(cropSummary.totalRevenue, 37180);
    assert.equal(cropSummary.series[0].crop, "Tomato");
    assert.equal(cropSummary.series[0].revenue, 20000);
    assert.equal(cropSummary.series[1].crop, "Onion");
  });

  it("builds payment method breakdown with percentage shares for donut charts", () => {
    const paySummary = buildIncomeByPayment(SAMPLE_TRANSACTIONS, {
      cod: "Cash on Delivery",
      upi: "UPI",
    });
    assert.equal(paySummary.total, 37180);
    assert.equal(paySummary.activeSlices.length, 3);
    assert.equal(paySummary.rows[0].label, "Online (Razorpay)");
    assert.equal(paySummary.rows[0].value, 20120);
  });
});
