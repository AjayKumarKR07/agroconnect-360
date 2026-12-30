import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  normalizeToKg,
  isLowStockCrop,
  buildPriorityActions,
  buildContextualTips,
} from "../src/utils/farmerDashboardUtils.js";

describe("farmerDashboardUtils utility", () => {
  it("normalizes crop quantities to kg and identifies low stock thresholds accurately", () => {
    assert.equal(normalizeToKg(50, "kg"), 50);
    assert.equal(normalizeToKg(2, "quintal"), 200);
    assert.equal(normalizeToKg(0.4, "ton"), 400);
    assert.equal(normalizeToKg(10, "unknown"), null);

    assert.equal(isLowStockCrop({ status: "listed", quantity: 47, unit: "kg" }), true);
    assert.equal(isLowStockCrop({ status: "ready", quantity: 2, unit: "quintal" }), false);
    assert.equal(isLowStockCrop({ status: "sold", quantity: 5, unit: "kg" }), false);
  });

  it("builds prioritized urgent, attention, and upcoming actions without duplicates", () => {
    const actions = buildPriorityActions({
      stats: { pendingOrders: 1, acceptedOrders: 2 },
      recentOrders: [{ status: "pending", cropName: "mango" }],
      exportStats: { pendingInterests: 1, unreadInterests: 1 },
      upcomingHarvests: [{ name: "Tomato", harvestDate: new Date(Date.now() + 3 * 86400000).toISOString() }],
      overdueHarvests: [],
    });

    assert.equal(actions.length, 4);
    assert.equal(actions[0].priority, "urgent");
    assert.equal(actions[0].sub, "Latest: mango");
    assert.equal(actions[1].priority, "attention");
    assert.equal(actions[3].priority, "upcoming");
  });

  it("tailors onboarding tips to farmer state instead of suggesting first crop when crops exist", () => {
    const existingFarmerTips = buildContextualTips({ totalCrops: 4, pendingOrders: 1, hasFarmProfile: true });
    assert.ok(!existingFarmerTips.some((t) => /first crop/i.test(t.text)));
    assert.ok(existingFarmerTips.some((t) => t.to === "/farmer/orders"));

    const newFarmerTips = buildContextualTips({ totalCrops: 0, pendingOrders: 0, hasFarmProfile: false });
    assert.ok(newFarmerTips.some((t) => /first crop/i.test(t.text)));
  });
});
