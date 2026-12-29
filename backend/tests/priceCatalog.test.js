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
  dedupeCommodities,
  getDataGovCommodityQueries,
  getDataGovDistrictQueries,
  getDataGovMarketQuery,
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

  test("normalizes all 28 Andhra Pradesh districts and removes old/repeated/Telangana entries", () => {
    const apCleaned = dedupeDistricts("Andhra Pradesh", [
      "Anantapur",
      "Ananthapuramu",
      "Chittor",
      "Chittoor",
      "Cuddapah",
      "Kadapa",
      "YSR Kadapa",
      "Nellore",
      "SPSR Nellore",
      "Sri Potti Sriramulu Nellore",
      "Vijayanagaram",
      "Vizianagaram",
      "Dr.B.R.A.Konaseema",
      "Dr. B.R. Ambedkar Konaseema",
      "Tirupathi",
      "Tirupati",
      "Anakapally",
      "Anakapalli",
      "Markapuram",
      "Polavaram",
      "Adilabad",
      "Hyderabad",
      "Karimnagar",
      "Mahbubnagar",
      "Medak",
      "Nalgonda",
      "Warangal",
    ]);

    expect(apCleaned).toEqual([
      "Anakapalli",
      "Ananthapuramu",
      "Chittoor",
      "Dr. B.R. Ambedkar Konaseema",
      "Markapuram",
      "Polavaram",
      "Sri Potti Sriramulu Nellore",
      "Tirupati",
      "Vizianagaram",
      "YSR Kadapa",
    ]);

    // Ananthapuramu removes Sri Sathya Sai markets, RBZ counters, and merges RAYADURG APMC
    expect(
      dedupeMarkets("Andhra Pradesh", "Ananthapuramu", [
        "Anantapur",
        "Anantapur APMC",
        "Gooti",
        "RAYADURG APMC",
        "Rayadurg",
        "Dharmavaram",
        "Hindupur",
        "Kadiri",
        "P. Ramacharyulu Park,RBZ",
      ])
    ).toEqual(["Anantapur", "Gooty", "Rayadurg"]);

    // Annamayya merges Vayalapadu/Valmikipuram APMC, Madanapalli/Madanapalli APMC, B.Kothakota H/Q
    expect(
      dedupeMarkets("Andhra Pradesh", "Annamayya", [
        "B.Kothakota H/Q Angallu",
        "Madanapalli",
        "Madanapalli APMC",
        "Vayalapadu",
        "Valmikipuram APMC",
      ])
    ).toEqual(["B. Kothakota (Angallu)", "Madanapalle", "Valmikipuram"]);

    // Kurnool strips APMC duplicates, RBZ rows, and Nandyal's moved markets
    expect(
      dedupeMarkets("Andhra Pradesh", "Kurnool", [
        "Adoni",
        "Adoni APMC",
        "Kurnool",
        "Kurnool APMC",
        "Kurnool(Rythu Bazar)",
        "A.A.Nagar,Kurnool,RBZ",
        "Allagadda",
        "Atmakur",
        "Nandyal",
        "Pattikonda",
        "Pattikonda APMC",
      ])
    ).toEqual(["Adoni", "Kurnool", "Pattikonda"]);

    // Tiruvuru moved to NTR cleanly in Kaggle catalog
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Andhra Pradesh", "NTR")).toContain("Tiruvuru");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Andhra Pradesh", "Krishna")).not.toContain("Tiruvuru");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Andhra Pradesh", "Krishna")).not.toContain("Krishna");
    expect(kaggleCommoditiesClean(KAGGLE_CATALOG, "Andhra Pradesh", "NTR", "Tiruvuru")).toEqual(["Rice"]);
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

  test("normalizes Arunachal Pradesh 28 districts, 11 APMCs, and misspelled/repeated commodities", () => {
    const arDists = dedupeDistricts("Arunachal Pradesh", [
      "Papum Pore",
      "Papum Pare",
      "Lepa-Rada",
      "Lepa Rada",
      "Pakke-Kessang",
      "Pakke Kessang",
      "Shi-Yomi",
      "Shi Yomi",
      "Upper Dibang Valley",
      "Dibang Valley",
      "Bichom",
      "Keyi Panyor",
      "Itanagar Capital Complex",
    ]);
    expect(arDists).toEqual([
      "Bichom",
      "Dibang Valley",
      "Itanagar Capital Complex",
      "Keyi Panyor",
      "Lepa Rada",
      "Pakke Kessang",
      "Papum Pare",
      "Shi Yomi",
    ]);

    expect(
      dedupeMarkets("Arunachal Pradesh", "East Siang", ["Pasighat", "Pasighat APMC"])
    ).toEqual(["Pasighat"]);
    expect(
      dedupeMarkets("Arunachal Pradesh", "Lower Subansiri", ["Ziro", "Ziro APMC"])
    ).toEqual(["Ziro"]);
    expect(
      dedupeMarkets("Arunachal Pradesh", "West Siang", ["Along", "Along APMC", "Aalo"])
    ).toEqual(["Aalo"]);
    expect(
      dedupeMarkets("Arunachal Pradesh", "Papum Pare", ["Naharlagun"])
    ).toEqual([]);
    expect(
      dedupeMarkets("Arunachal Pradesh", "Itanagar Capital Complex", ["Naharlagun"])
    ).toEqual(["Naharlagun"]);

    expect(getDataGovDistrictQueries("Arunachal Pradesh", "Itanagar Capital Complex")[0]).toBe("Papum Pore");
    expect(getDataGovMarketQuery("Arunachal Pradesh", "West Siang", "Aalo")).toBe("Along");

    const arCmds = dedupeCommodities([
      "Cucumbar(Kheera)",
      "Corriander seed",
      "Cummin Seed(Jeera)",
      "Persimon(Japani Fal)",
      "Raddish",
      "Colacasia",
      "Betal Leaves",
      "Ridgeguard(Tori)",
      "Bitter gourd",
      "French Beans(Frasbean)",
      "French Beans (Frasbean)",
      "Cowpea(Lobia/Karamani)",
      "Cowpea (Lobia/Karamani)",
    ]);
    expect(arCmds).toEqual([
      "Betel Leaves",
      "Bitter Gourd",
      "Colocasia",
      "Coriander Seed",
      "Cowpea (Lobia/Karamani)",
      "Cucumber (Kheera)",
      "Cumin Seed (Jeera)",
      "French Beans (Frasbean)",
      "Persimmon (Japani Fal)",
      "Radish",
      "Ridge Gourd (Tori)",
    ]);
    expect(getDataGovCommodityQueries("Cucumber (Kheera)")[0]).toBe("Cucumbar(Kheera)");
  });

  test("normalizes Assam 35 districts, cleaned markets, split districts, and commodities", () => {
    const asDists = dedupeDistricts("Assam", [
      "BONGAIGAON",
      "Bongaigaon",
      "Karimganj",
      "Sribhumi",
      "Sibsagar",
      "Sivasagar",
      "Marigaon",
      "Morigaon",
      "Nowgong",
      "Nagaon",
      "North Cachar Hills",
      "Dima Hasao",
      "Bajali",
      "Tamulpur",
    ]);
    expect(asDists).toEqual([
      "Bajali",
      "Bongaigaon",
      "Dima Hasao",
      "Morigaon",
      "Nagaon",
      "Sivasagar",
      "Sribhumi",
      "Tamulpur",
    ]);

    expect(dedupeMarkets("Assam", "Bongaigaon", ["Bongiagaon", "Bijni APMC"])).toEqual(["Bongaigaon"]);
    expect(dedupeMarkets("Assam", "Chirang", ["Bijni APMC"])).toEqual(["Bijni"]);
    expect(dedupeMarkets("Assam", "Hojai", ["Gandhimaidan APMC", "Gandhimaidan SMY, Hojai", "Lanka"])).toEqual([
      "Gandhimaidan (Hojai)",
      "Lanka",
    ]);
    expect(dedupeMarkets("Assam", "Nagaon", ["Dhing", "Lanka"])).toEqual(["Dhing"]);
    expect(dedupeMarkets("Assam", "Kamrup", ["P.O. Uparhali Guwahati", "Goreswar", "Pamohi(garchuk)", "Kamrup"])).toEqual([
      "Uparhali",
    ]);
    expect(dedupeMarkets("Assam", "Kamrup Metropolitan", ["Pamohi(garchuk)", "Pamohi (Garchuk)"])).toEqual([
      "Pamohi (Garchuk)",
    ]);
    expect(dedupeMarkets("Assam", "Tamulpur", ["Goreswar", "Kumrikata"])).toEqual([
      "Goreswar",
      "Kumarikata",
    ]);
    expect(
      dedupeMarkets("Assam", "Lakhimpur", ["North Lakhimpur", "Golagokarnath", "Paliakala", "Lakhimpur"])
    ).toEqual(["North Lakhimpur"]);
    expect(dedupeMarkets("Assam", "Sivasagar", ["Sibsagar"])).toEqual(["Sivasagar"]);
    expect(dedupeMarkets("Assam", "Sribhumi", ["Karimganj"])).toEqual(["Sribhumi"]);

    expect(getDataGovDistrictQueries("Assam", "Sribhumi")[0]).toBe("Karimganj");
    expect(getDataGovDistrictQueries("Assam", "Sivasagar")[0]).toBe("Sibsagar");
    expect(getDataGovMarketQuery("Assam", "Bongaigaon", "Bongaigaon")).toBe("Bongiagaon");
    expect(getDataGovMarketQuery("Assam", "Kamrup", "Uparhali")).toBe("P.O. Uparhali Guwahati");

    // Kaggle Assam should no longer include mislabeled UP Lakhimpur Kheri
    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Assam")).not.toContain("Lakhimpur");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Assam", "Tamulpur")).toEqual(["Kumarikata"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Kheri (Lakhimpur)")).toEqual([
      "Golagokarnath",
      "Lakhimpur",
      "Paliakala",
    ]);

    expect(
      dedupeCommodities([
        "Snakeguard",
        "Ashgourd",
        "Knool Khol",
        "Moath Dal",
        "Papaya (Raw)",
        "Papaya(Raw)",
        "Sesamum(Sesame,Gingelly,Til)",
      ])
    ).toEqual([
      "Ash Gourd",
      "Knol Khol",
      "Moth Dal",
      "Papaya (Raw)",
      "Sesamum (Sesame, Gingelly, Til)",
      "Snake Gourd",
    ]);
    expect(getDataGovCommodityQueries("Snake Gourd")[0]).toBe("Snakeguard");
  });

  test("normalizes Bihar 38 districts, cleaned markets, Chhapra reassignment, and commodities", () => {
    const bhDists = dedupeDistricts("Bihar", [
      "East Champaran/ Motihari",
      "East Champaran",
      "Kaimur/Bhabhua",
      "Kaimur",
      "West Champaran/ Bettiah",
      "West Champaran",
      "Purnea",
      "Purnia",
      "Chhapra",
      "Saran",
      "Monghyr",
      "Munger",
      "Aurangabad(BH)",
      "Aurangabad",
    ]);
    expect(bhDists).toEqual([
      "Aurangabad",
      "East Champaran",
      "Kaimur",
      "Munger",
      "Purnia",
      "Saran",
      "West Champaran",
    ]);

    expect(dedupeMarkets("Bihar", "Araria", ["Araria", "Araria APMC", "Arreria"])).toEqual(["Araria"]);
    expect(dedupeMarkets("Bihar", "Bhojpur", ["Bhojpur", "Aarah", "Aarah APMC", "Piro APMC"])).toEqual([
      "Arrah",
      "Piro",
    ]);
    expect(dedupeMarkets("Bihar", "Buxar", ["Brahmpur APMC", "Buxur", "Buxar APMC", "Dumarao"])).toEqual([
      "Brahmpur",
      "Buxar",
      "Dumraon",
    ]);
    expect(dedupeMarkets("Bihar", "Saran", ["Chhapra", "Chhapra APMC", "Sonpur"])).toEqual([
      "Chhapra",
      "Sonpur",
    ]);
    expect(dedupeMarkets("Bihar", "Patna", ["Patna", "Bihta APMC", "Patna (Musallahpur)"])).toEqual([
      "Bihta",
      "Patna (Musallahpur)",
    ]);
    expect(
      dedupeMarkets("Bihar", "Vaishali", [
        "Vaishali",
        "Hajipur APMC",
        "Jaitipir Mandi, Lalganj Block",
        "Parsoniya Mandi, Mahua block",
      ])
    ).toEqual(["Hajipur", "Jaitipur Mandi (Lalganj)", "Parsoniya Mandi (Mahua)"]);
    expect(dedupeMarkets("Bihar", "Siwan", ["Maharjganj", "Siwan APMC"])).toEqual(["Maharajganj", "Siwan"]);

    expect(getDataGovDistrictQueries("Bihar", "East Champaran")[0]).toBe("East Champaran/ Motihari");
    expect(getDataGovDistrictQueries("Bihar", "Kaimur")[0]).toBe("Kaimur/Bhabhua");
    expect(getDataGovDistrictQueries("Bihar", "Purnia")[0]).toBe("Purnea");
    expect(getDataGovMarketQuery("Bihar", "Araria", "Araria")).toBe("Arreria");
    expect(getDataGovMarketQuery("Bihar", "Bhojpur", "Arrah")).toBe("Aarah");
    expect(getDataGovMarketQuery("Bihar", "Vaishali", "Jaitipur Mandi (Lalganj)")).toBe(
      "Jaitipir Mandi, Lalganj block"
    );

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Bihar")).toHaveLength(19);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Bihar", "Bhojpur")).toEqual(["Arrah", "Piro"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Bihar", "Madhubani")).toEqual(["Jainagar", "Jhanjharpur"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Bihar", "Vaishali")).toEqual(["Jaitipur Mandi (Lalganj)"]);

    expect(
      dedupeCommodities([
        "Paddy(Common)",
        "Paddy(Dhan)(Common)",
        "Arhar (Tur/Red Gram)(Whole)",
        "Arhar(Tur/Red Gram)(Whole)",
        "Lentil (Masur)(Whole)",
        "Lentil(Masur)(Whole)",
        "Soyabean",
      ])
    ).toEqual([
      "Arhar (Tur/Red Gram) (Whole)",
      "Lentil (Masur) (Whole)",
      "Paddy (Dhan) (Common)",
      "Soybean",
    ]);
    expect(getDataGovCommodityQueries("Paddy (Dhan) (Common)")[0]).toBe("Paddy(Dhan)(Common)");
    expect(getDataGovCommodityQueries("Soybean")[0]).toBe("Soyabean");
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

  test("GET /api/prices/catalog/districts & markets for Andhra Pradesh remove old/repeated entries across all 28 districts", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Anantapur",
      "Chittor",
      "Cuddapah",
      "Nellore",
      "Vijayanagaram",
      "East Godavari",
      "Guntur",
      "Krishna",
      "Kurnool",
      "Prakasam",
      "Srikakulam",
      "Visakhapatnam",
      "West Godavari",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Andhra%20Pradesh")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(28);
    for (const oldName of ["Anantapur", "Chittor", "Cuddapah", "Nellore", "Vijayanagaram", "Hyderabad"]) {
      expect(distRes.body.districts).not.toContain(oldName);
    }
    expect(distRes.body.districts).toContain("Markapuram");
    expect(distRes.body.districts).toContain("Polavaram");

    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Adoni",
      "Adoni APMC",
      "Allagadda",
      "Kurnool",
      "Kurnool APMC",
      "Nandyal",
      "Nandyal APMC",
      "Pattikonda",
      "Pattikonda APMC",
      "Kurnool(Rythu Bazar)",
    ]);

    const mktRes = await request(app)
      .get("/api/prices/catalog/markets?state=Andhra%20Pradesh&district=Kurnool")
      .set("Authorization", "Bearer token");

    expect(mktRes.status).toBe(200);
    expect(mktRes.body.markets).toEqual([
      "Adoni",
      "Alur",
      "Kodumur",
      "Kurnool",
      "Mantralayam",
      "Pattikonda",
      "Yemmiganur",
    ]);

    MandiCatalog.distinct = jest.fn().mockResolvedValue(["Markapur APMC", "Cumbum(AP)", "Ongole"]);

    const markapurRes = await request(app)
      .get("/api/prices/catalog/markets?state=Andhra%20Pradesh&district=Markapuram")
      .set("Authorization", "Bearer token");

    expect(markapurRes.status).toBe(200);
    expect(markapurRes.body.markets).toEqual([
      "Cumbum",
      "Giddalur",
      "Kanigiri",
      "Markapur",
      "Podili",
      "Yerragondapalem",
    ]);
  });

  test("GET /api/prices/catalog/* for Arunachal Pradesh returns 28 clean districts, deduplicated markets, and clean commodities", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Papum Pore",
      "Papum Pare",
      "East Siang",
      "Lower Subansiri",
      "Upper Dibang Valley",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Arunachal%20Pradesh")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(28);
    expect(distRes.body.districts).not.toContain("Papum Pore");
    expect(distRes.body.districts).not.toContain("Upper Dibang Valley");
    expect(distRes.body.districts).toContain("Bichom");
    expect(distRes.body.districts).toContain("Keyi Panyor");
    expect(distRes.body.districts).toContain("Itanagar Capital Complex");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Pasighat", "Pasighat APMC"])
      .mockResolvedValueOnce(["Naharlagun"])
      .mockResolvedValueOnce([
        "French Beans(Frasbean)",
        "French Beans (Frasbean)",
        "Cucumbar(Kheera)",
        "Raddish",
        "Bitter gourd",
      ]);

    const pasighatRes = await request(app)
      .get("/api/prices/catalog/markets?state=Arunachal%20Pradesh&district=East%20Siang")
      .set("Authorization", "Bearer token");
    expect(pasighatRes.status).toBe(200);
    expect(pasighatRes.body.markets).toEqual(["Pasighat"]);

    const papumRes = await request(app)
      .get("/api/prices/catalog/markets?state=Arunachal%20Pradesh&district=Papum%20Pare")
      .set("Authorization", "Bearer token");
    expect(papumRes.status).toBe(200);
    expect(papumRes.body.markets).toEqual([]);

    const cmdRes = await request(app)
      .get("/api/prices/catalog/commodities?state=Arunachal%20Pradesh&district=East%20Siang&market=Pasighat")
      .set("Authorization", "Bearer token");
    expect(cmdRes.status).toBe(200);
    expect(cmdRes.body.commodities).toEqual([
      "Bitter Gourd",
      "Cucumber (Kheera)",
      "French Beans (Frasbean)",
      "Radish",
    ]);
  });

  test("GET /api/prices/catalog/* for Assam returns 35 clean districts and deduplicated/reassigned markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "BONGAIGAON",
      "Karimganj",
      "Sibsagar",
      "Kamrup",
      "Lakhimpur",
      "Nagaon",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Assam")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(35);
    expect(distRes.body.districts).not.toContain("BONGAIGAON");
    expect(distRes.body.districts).not.toContain("Karimganj");
    expect(distRes.body.districts).not.toContain("Sibsagar");
    expect(distRes.body.districts).toContain("Bajali");
    expect(distRes.body.districts).toContain("Sribhumi");
    expect(distRes.body.districts).toContain("Sivasagar");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Gandhimaidan APMC", "Gandhimaidan SMY, Hojai", "Lanka", "Dhing"])
      .mockResolvedValueOnce(["Golagokarnath", "Paliakala", "North Lakhimpur"]);

    const hojaiRes = await request(app)
      .get("/api/prices/catalog/markets?state=Assam&district=Hojai")
      .set("Authorization", "Bearer token");
    expect(hojaiRes.status).toBe(200);
    expect(hojaiRes.body.markets).toEqual(["Gandhimaidan (Hojai)", "Lanka"]);

    const lakhRes = await request(app)
      .get("/api/prices/catalog/markets?state=Assam&district=Lakhimpur")
      .set("Authorization", "Bearer token");
    expect(lakhRes.status).toBe(200);
    expect(lakhRes.body.markets).toEqual(["North Lakhimpur"]);
  });

  test("GET /api/prices/catalog/* for Bihar returns 38 clean districts and deduplicated/reassigned markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "East Champaran/ Motihari",
      "Kaimur/Bhabhua",
      "West Champaran/ Bettiah",
      "Purnea",
      "Chhapra",
      "Monghyr",
      "Aurangabad(BH)",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Bihar")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(38);
    expect(distRes.body.districts).not.toContain("Chhapra");
    expect(distRes.body.districts).not.toContain("Purnea");
    expect(distRes.body.districts).not.toContain("East Champaran/ Motihari");
    expect(distRes.body.districts).toContain("East Champaran");
    expect(distRes.body.districts).toContain("Kaimur");
    expect(distRes.body.districts).toContain("Saran");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Chhapra", "Chhapra APMC", "Sonpur"])
      .mockResolvedValueOnce([
        "Vaishali",
        "Hajipur APMC",
        "Jaitipir Mandi, Lalganj Block",
        "Parsoniya Mandi, Mahua block",
      ]);

    const saranRes = await request(app)
      .get("/api/prices/catalog/markets?state=Bihar&district=Saran")
      .set("Authorization", "Bearer token");
    expect(saranRes.status).toBe(200);
    expect(saranRes.body.markets).toEqual(["Chhapra", "Sonpur"]);

    const vaishaliRes = await request(app)
      .get("/api/prices/catalog/markets?state=Bihar&district=Vaishali")
      .set("Authorization", "Bearer token");
    expect(vaishaliRes.status).toBe(200);
    expect(vaishaliRes.body.markets).toEqual([
      "Hajipur",
      "Jaitipur Mandi (Lalganj)",
      "Parsoniya Mandi (Mahua)",
    ]);
  });
});
