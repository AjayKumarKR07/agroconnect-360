import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { prepareForecastChart } from "../src/utils/forecastChart.js";

describe("prepareForecastChart utility", () => {
  const sample = [
    { date: "2015-06-09", predictedPrice: 1489 },
    { date: "2015-06-10", predictedPrice: 1420 },
    { date: "2015-06-11", predictedPrice: 1380 },
    { date: "2015-06-12", predictedPrice: 1343.33 },
    { date: "2015-06-13", predictedPrice: 1343.33 },
  ];

  it("sorts low-to-high by default while keeping tie-break chronological", () => {
    const res = prepareForecastChart(sample);
    assert.deepEqual(
      res.data.map((d) => d.date),
      ["2015-06-12", "2015-06-13", "2015-06-11", "2015-06-10", "2015-06-09"]
    );
    assert.deepEqual(
      res.data.map((d) => d.predictedPrice),
      [1343.33, 1343.33, 1380, 1420, 1489]
    );
    assert.equal(res.minPrice, 1343.33);
    assert.equal(res.maxPrice, 1489);
    assert.ok(res.domain[0] > 1200 && res.domain[0] < 1343.33);
    assert.ok(res.domain[1] > 1489 && res.domain[1] < 1550);
  });

  it("supports high-to-low and chronological date sorting", () => {
    const highToLow = prepareForecastChart(sample, "high-to-low");
    assert.deepEqual(
      highToLow.data.map((d) => d.predictedPrice),
      [1489, 1420, 1380, 1343.33, 1343.33]
    );

    const byDate = prepareForecastChart(sample, "date");
    assert.deepEqual(
      byDate.data.map((d) => d.date),
      sample.map((d) => d.date)
    );
  });

  it("handles flat forecasts and empty inputs safely", () => {
    const flat = prepareForecastChart([
      { date: "2026-01-01", predictedPrice: 2000 },
      { date: "2026-01-02", predictedPrice: 2000 },
    ]);
    assert.equal(flat.domain[0], 1900);
    assert.equal(flat.domain[1], 2100);

    const empty = prepareForecastChart([]);
    assert.deepEqual(empty, { data: [], domain: [0, 100], minPrice: null, maxPrice: null });
  });
});
