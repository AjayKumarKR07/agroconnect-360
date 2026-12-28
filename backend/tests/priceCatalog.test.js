/**
 * tests/priceCatalog.test.js
 *
 * Tests clean deduplication, excluded region filtering, & alias resolution for:
 *  - States (Chattisgarh/Chhattisgarh, Orissa/Odisha, Tamilnadu/Tamil Nadu; and excluded regions removed)
 *  - Districts (Bangalore/Bengaluru Urban, Mysuru/Mysore, Belagavi/Belgaum, etc.)
 *  - Markets / APMCs (formatting & punctuation/whitespace deduplication)
 *  - Commodities (case/whitespace deduplication)
 *  - End-to-end /api/prices/catalog/* and /api/prices/options/* responses
 */

"use strict";

jest.mock("../config/db", () => jest.fn().mockResolvedValue(undefined));
jest.mock("mongoose", () => {
  const m = jest.requireActual("mongoose");
  m.connect = jest.fn().mockResolvedValue(true);
  m.connection = { readyState: 1, host: "mock-atlas" };
  return m;
});
jest.mock("../models/User");
jest.mock("../models/MandiCatalog");
jest.mock("../models/MandiCatalogSyncStatus");
jest.mock("../models/MarketPrice");
jest.mock("jsonwebtoken");

const request = require("supertest");
const app = require("../app");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const MandiCatalog = require("../models/MandiCatalog");
const MandiCatalogSyncStatus = require("../models/MandiCatalogSyncStatus");
const MarketPrice = require("../models/MarketPrice");
const {
  isExcludedState,
  canonicalizeState,
  dedupeStates,
  dedupeDistricts,
  dedupeMarkets,
  dedupeCleanList,
  kaggleStatesClean,
  kaggleDistrictsClean,
  kaggleMarketsClean,
  kaggleCommoditiesClean,
} = require("../utils/catalogNormalizer");
const { ALL_INDIA_STATES } = require("../utils/indiaData");
const KAGGLE_CATALOG = require("../utils/kaggleCatalog.json");

const REMOVED_REGIONS = [
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Dadra and Nagar Haveli",
  "Jammu and Kashmir",
  "Jammu & Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
  "Pondicherry",
];

beforeEach(() => {
  jest.clearAllMocks();
  jwt.verify = jest.fn().mockReturnValue({ userId: "farmer_id_1", role: "farmer" });
  User.findById = jest.fn().mockResolvedValue({
    _id: "farmer_id_1",
    role: "farmer",
    isActive: true,
  });
  MandiCatalogSyncStatus.findOne = jest.fn().mockReturnValue({
    lean: jest.fn().mockResolvedValue({ synced: true }),
  });
});

describe("Catalog normalization & region removal helpers", () => {
  test("deduplicates legacy variants and removes all 7 excluded states/UTs", () => {
    const cleaned = dedupeStates([
      "Chattisgarh",
      "Chhattisgarh",
      "Jammu & Kashmir",
      "Jammu and Kashmir",
      "Andaman and Nicobar Islands",
      "Chandigarh",
      "Dadra and Nagar Haveli and Daman and Diu",
      "Ladakh",
      "Lakshadweep",
      "Orissa",
      "Odisha",
      "Tamilnadu",
      "Tamil Nadu",
      "Pondicherry",
      "Puducherry",
      "Uttrakhand",
      "Uttarakhand",
      "Delhi",
    ]);

    expect(cleaned).toEqual([
      "Chhattisgarh",
      "Delhi",
      "Odisha",
      "Tamil Nadu",
      "Uttarakhand",
    ]);
    expect(canonicalizeState("Chattisgarh")).toBe("Chhattisgarh");
    expect(isExcludedState("Jammu & Kashmir")).toBe(true);
    expect(isExcludedState("Chandigarh")).toBe(true);
    expect(isExcludedState("Ladakh")).toBe(true);
    expect(isExcludedState("Lakshadweep")).toBe(true);
    expect(isExcludedState("Puducherry")).toBe(true);
    expect(isExcludedState("Dadra and Nagar Haveli")).toBe(true);
    expect(isExcludedState("Andaman and Nicobar Islands")).toBe(true);
    expect(isExcludedState("Delhi")).toBe(false);

    for (const removed of REMOVED_REGIONS) {
      expect(ALL_INDIA_STATES).not.toContain(removed);
      expect(kaggleStatesClean(KAGGLE_CATALOG)).not.toContain(removed);
    }
    expect(Object.keys(KAGGLE_CATALOG)).not.toContain("Chandigarh");
    expect(Object.keys(KAGGLE_CATALOG)).not.toContain("Jammu & Kashmir");
  });

  test("deduplicates legacy district spellings cleanly & keeps Telangana districts out of Andhra Pradesh", () => {
    const kaDistricts = dedupeDistricts("Karnataka", [
      "Bangalore",
      "Bengaluru Urban",
      "Mysore",
      "Mysuru",
      "Belgaum",
      "Belagavi",
      "Bellary",
      "Ballari",
    ]);
    expect(kaDistricts).toEqual(["Ballari", "Belagavi", "Bengaluru Urban", "Mysuru"]);

    const apFromKaggle = kaggleDistrictsClean(KAGGLE_CATALOG, "Andhra Pradesh");
    expect(apFromKaggle).not.toContain("Hyderabad");
    expect(apFromKaggle).not.toContain("Warangal");

    const tsFromKaggle = kaggleDistrictsClean(KAGGLE_CATALOG, "Telangana");
    expect(tsFromKaggle).toContain("Hyderabad");
    expect(tsFromKaggle).toContain("Warangal");
  });

  test("cleans spacing & deduplicates market and commodity names", () => {
    const markets = dedupeCleanList([
      "Kurichi(Uzhavar Sandhai )",
      "Kurichi (Uzhavar Sandhai)",
      "Bilga (Talwan )",
      "  bangarpet  ",
      "Bangarpet",
    ]);
    expect(markets).toEqual([
      "Bangarpet",
      "Bilga (Talwan)",
      "Kurichi (Uzhavar Sandhai)",
    ]);

    const bangaloreMarkets = kaggleMarketsClean(KAGGLE_CATALOG, "Karnataka", "Bengaluru Urban");
    expect(bangaloreMarkets).toContain("Binny Mill (F&V), Bangalore");
    expect(bangaloreMarkets).toContain("Doddaballapur");
    expect(bangaloreMarkets).not.toContain("Doddaballa Pur");

    expect(
      dedupeMarkets("Himachal Pradesh", "Una", ["Santoshgarah", "Santoshgarh"])
    ).toEqual(["Santoshgarh"]);
    expect(
      dedupeMarkets("Madhya Pradesh", "Chhindwara", ["Chindwara (F&V)", "Chhindwara (F&V)"])
    ).toEqual(["Chhindwara (F&V)"]);
    expect(
      dedupeMarkets("Madhya Pradesh", "Jabalpur", ["Sehora", "Sihora"])
    ).toEqual(["Sihora"]);
    expect(
      dedupeMarkets("Madhya Pradesh", "Sheopur", ["Syopurkalan (F&V)", "Sheopurkalan (F&V)"])
    ).toEqual(["Sheopurkalan (F&V)"]);
    expect(
      dedupeMarkets("Tamil Nadu", "Tiruvarur", ["Mannarkudi", "Mannargudi", "Mannargudi Ii (Uzhavar Sandhai)"])
    ).toEqual(["Mannargudi", "Mannargudi II (Uzhavar Sandhai)"]);
    expect(
      dedupeMarkets("Tamil Nadu", "Vellore", ["Katpadi(Uzhavar Santhai)", "Katpadi (Uzhavar Sandhai)"])
    ).toEqual(["Katpadi (Uzhavar Sandhai)"]);

    const katpadiCmds = kaggleCommoditiesClean(KAGGLE_CATALOG, "Tamil Nadu", "Vellore", "Katpadi (Uzhavar Sandhai)");
    expect(katpadiCmds.length).toBeGreaterThan(0);
  });
});

describe("Price Catalog & Options HTTP endpoints", () => {
  test("GET /api/prices/catalog/states deduplicates variants and excludes all 7 removed UTs", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Chattisgarh",
      "Chhattisgarh",
      "Jammu & Kashmir",
      "Chandigarh",
      "Ladakh",
      "Lakshadweep",
      "Puducherry",
      "Andaman and Nicobar Islands",
      "Dadra and Nagar Haveli and Daman and Diu",
      "Orissa",
      "Tamilnadu",
      "Karnataka",
    ]);

    const res = await request(app)
      .get("/api/prices/catalog/states")
      .set("Authorization", "Bearer token");

    expect(res.status).toBe(200);
    expect(res.body.states).toContain("Chhattisgarh");
    expect(res.body.states).not.toContain("Chattisgarh");
    expect(res.body.states).toContain("Delhi");
    expect(res.body.states).not.toContain("Orissa");
    expect(res.body.states).not.toContain("Tamilnadu");
    for (const removed of REMOVED_REGIONS) {
      expect(res.body.states).not.toContain(removed);
    }
    expect(res.body.states.filter((s) => s === "Chhattisgarh")).toHaveLength(1);
    expect(res.body.states.filter((s) => s === "Karnataka")).toHaveLength(1);
  });

  test("GET /api/prices/catalog/districts deduplicates districts and blocks excluded regions", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue(["Bangalore", "Mysore", "Kolar"]);

    const kaRes = await request(app)
      .get("/api/prices/catalog/districts?state=Karnataka")
      .set("Authorization", "Bearer token");

    expect(kaRes.status).toBe(200);
    expect(kaRes.body.districts).not.toContain("Bangalore");
    expect(kaRes.body.districts).not.toContain("Mysore");
    expect(kaRes.body.districts.filter((d) => d === "Bengaluru Urban")).toHaveLength(1);
    expect(kaRes.body.districts.filter((d) => d === "Kolar")).toHaveLength(1);

    const jkRes = await request(app)
      .get("/api/prices/catalog/districts?state=Jammu%20and%20Kashmir")
      .set("Authorization", "Bearer token");

    expect(jkRes.status).toBe(200);
    expect(jkRes.body.districts).toEqual([]);
  });

  test("GET /api/prices/catalog/markets & commodities return normalized unique options", async () => {
    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Kurichi(Uzhavar Sandhai )", "Pollachi (Uzhavar Sandhai )"])
      .mockResolvedValueOnce(["tomato ", "Tomato", "Green  Chilli"]);

    const mktRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tamil%20Nadu&district=Coimbatore")
      .set("Authorization", "Bearer token");

    expect(mktRes.status).toBe(200);
    expect(mktRes.body.markets.filter((m) => m === "Kurichi (Uzhavar Sandhai)")).toHaveLength(1);
    expect(mktRes.body.markets).toContain("Pollachi (Uzhavar Sandhai)");

    const cmdRes = await request(app)
      .get("/api/prices/catalog/commodities?state=Tamil%20Nadu&district=Coimbatore&market=Pollachi%20(Uzhavar%20Sandhai)")
      .set("Authorization", "Bearer token");

    expect(cmdRes.status).toBe(200);
    expect(cmdRes.body.commodities.filter((c) => c === "Tomato")).toHaveLength(1);
    expect(cmdRes.body.commodities).toContain("Green Chilli");
  });

  test("GET /api/prices/options/states removes excluded UTs & deduplicates raw MarketPrice variants", async () => {
    MarketPrice.distinct = jest.fn().mockResolvedValue([
      "Chattisgarh",
      "Chhattisgarh",
      "Jammu & Kashmir",
      "Chandigarh",
      "Karnataka",
    ]);

    const res = await request(app)
      .get("/api/prices/options/states")
      .set("Authorization", "Bearer token");

    expect(res.status).toBe(200);
    expect(res.body.states).toEqual(["Chhattisgarh", "Karnataka"]);
  });
});
