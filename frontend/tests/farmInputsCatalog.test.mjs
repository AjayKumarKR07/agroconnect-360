import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FARM_INPUT_CATEGORIES,
  getRecommendedCategoryIds,
  getVisibleFarmInputs,
} from "../src/data/farmInputsCatalog.js";

describe("farmInputsCatalog data", () => {
  it("contains expanded categories and unique valid products", () => {
    assert.equal(FARM_INPUT_CATEGORIES.length, 14);
    const allItems = FARM_INPUT_CATEGORIES.flatMap((c) => c.items);
    assert.equal(allItems.length, 162);

    const ids = new Set();
    for (const item of allItems) {
      assert.ok(item.id && !ids.has(item.id), `Duplicate or empty item id: ${item.id}`);
      ids.add(item.id);
      assert.ok(item.name?.trim().length > 2, `Invalid name for ${item.id}`);
      assert.ok(item.brand?.trim().length > 1, `Invalid brand for ${item.id}`);
      assert.ok(Number.isFinite(item.price) && item.price > 0, `Invalid price for ${item.id}`);
      assert.ok(["in", "low", "out"].includes(item.stock), `Invalid stock for ${item.id}`);
      assert.ok(item.rating >= 4 && item.rating <= 5, `Unexpected rating for ${item.id}`);
      assert.ok(item.desc?.trim().length > 10, `Missing description for ${item.id}`);
    }
  });

  it("provides crop recommendations including mango and new categories", () => {
    const mangoRecs = getRecommendedCategoryIds("Mango orchard");
    assert.ok(mangoRecs.includes("foliar"));
    assert.ok(mangoRecs.includes("protection"));
    assert.deepEqual(getRecommendedCategoryIds(""), []);
  });

  it("filters across all categories, searches descriptions/brands, and sorts accurately", () => {
    const all = getVisibleFarmInputs({ activeCategory: "all" });
    assert.equal(all.length, 162);

    const foliar = getVisibleFarmInputs({ activeCategory: "foliar" });
    assert.equal(foliar.length, 10);

    const asc = getVisibleFarmInputs({ activeCategory: "all", sort: "price_asc" });
    assert.ok(asc[0].price <= asc[1].price && asc[asc.length - 2].price <= asc[asc.length - 1].price);

    const mangoMatches = getVisibleFarmInputs({ search: "mango" });
    assert.ok(mangoMatches.some((m) => m.id === "s11"));
    assert.ok(mangoMatches.some((m) => m.id === "cp8"));
  });
});
