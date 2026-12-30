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
  getDataGovStateQueries,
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
    expect(bangaloreMarkets).toContain("Binny Mill (F&V), Bengaluru");
    expect(bangaloreMarkets).not.toContain("Doddaballapur");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Karnataka", "Bengaluru Rural")).toContain("Doddaballapur");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Karnataka", "Bengaluru South")).toEqual([
      "Channapatna",
      "Kanakapura",
      "Ramanagara",
    ]);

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

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Bihar")).toHaveLength(20);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Bihar", "Aurangabad")).toEqual(["Amba"]);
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

  test("normalizes Chhattisgarh 33 districts, split markets, Data.gov.in Chattisgarh queries, and UP Balrampur separation", () => {
    const cgDists = dedupeDistricts("Chattisgarh", [
      "Balodabazar",
      "Balodabazar-Bhatapara",
      "Balrampur-Ramanujganj",
      "Dakshin Bastar Dantewada",
      "Gariyaband",
      "Gourela-Pendra-Marwahi",
      "Janjgir",
      "Jaspur",
      "Kawardha",
      "Uttar Bastar Kanker",
      "Kondagoan",
      "Koria",
      "Korea",
      "Munguli",
      "Sarguja",
      "Sarangarh-Bilaigarh",
      "Sakti",
    ]);
    expect(cgDists).toEqual([
      "Baloda Bazar",
      "Balrampur",
      "Dantewada",
      "Gariaband",
      "Gaurela-Pendra-Marwahi",
      "Janjgir-Champa",
      "Jashpur",
      "Kabirdham",
      "Kanker",
      "Kondagaon",
      "Koriya",
      "Mungeli",
      "Sakti",
      "Sarangarh-Bilaigarh",
      "Surguja",
    ]);

    expect(dedupeMarkets("Chattisgarh", "Baloda Bazar", ["Balodabazar", "Bhatapara", "Bhatgaon", "Kasdol"])).toEqual([
      "Baloda Bazar",
      "Bhatapara",
      "Kasdol",
    ]);
    expect(dedupeMarkets("Chhattisgarh", "Sarangarh-Bilaigarh", ["Bhatgaon", "Baramkela", "Kedar", "Sarangarh"])).toEqual([
      "Baramkela",
      "Bhatgaon",
      "Kedar",
      "Sarangarh",
    ]);
    expect(dedupeMarkets("Chhattisgarh", "Gaurela-Pendra-Marwahi", ["Gaurella", "Pendraroad", "Bilaspur"])).toEqual([
      "Gaurela",
      "Pendra Road",
    ]);
    expect(dedupeMarkets("Chhattisgarh", "Sakti", ["Amadula", "Amandula APMC", "Hasoad APMC", "Shakti", "Sakti APMC", "Champa"])).toEqual([
      "Amandula",
      "Hasaud",
      "Sakti",
    ]);
    expect(
      dedupeMarkets("Chhattisgarh", "Khairagarh-Chhuikhadan-Gandai", [
        "Bazar Atriya ",
        "Gandai",
        "Kheragarh",
        "Rajnandgaon",
      ])
    ).toEqual(["Bazar Atriya", "Gandai", "Khairagarh"]);
    expect(
      dedupeMarkets("Chhattisgarh", "Mohla-Manpur-Ambagarh Chowki", ["Ambagarh Chowki", "Bandhabazar", "Dongargarh"])
    ).toEqual(["Ambagarh Chowki", "Bandhabazar"]);
    expect(dedupeMarkets("Chhattisgarh", "Kondagaon", ["Bededonger APMC", "Kondagoan", "Kondagoan APMC"])).toEqual([
      "Bade Dongar",
      "Kondagaon",
    ]);
    expect(dedupeMarkets("Chhattisgarh", "Balrampur", ["Bariya APMC", "Kusmee", "Rajpur APMC", "Ramanujganj"])).toEqual([
      "Bariya",
      "Kusmi",
      "Rajpur",
      "Ramanujganj",
    ]);
    expect(
      dedupeMarkets("Uttar Pradesh", "Balrampur", ["Balrampur", "Bariya", "Kusmee", "Panchpedwa", "Rajpur", "Ramanujganj", "Tulsipur"])
    ).toEqual(["Balrampur", "Panchpedwa", "Tulsipur"]);

    expect(getDataGovStateQueries("Chhattisgarh")[0]).toBe("Chattisgarh");
    expect(getDataGovDistrictQueries("Chhattisgarh", "Baloda Bazar")[0]).toBe("Balodabazar");
    expect(getDataGovDistrictQueries("Chhattisgarh", "Sarangarh-Bilaigarh", "Bhatgaon")[0]).toBe("Balodabazar");
    expect(getDataGovDistrictQueries("Chhattisgarh", "Sarangarh-Bilaigarh", "Sarangarh")[0]).toBe("Raigarh");
    expect(getDataGovMarketQuery("Chhattisgarh", "Gaurela-Pendra-Marwahi", "Pendra Road")).toBe("Pendraroad");
    expect(getDataGovMarketQuery("Chhattisgarh", "Kondagaon", "Bade Dongar")).toBe("Bededonger");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Chhattisgarh")).toHaveLength(15);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Chhattisgarh", "Balrampur")).toEqual([
      "Bariya",
      "Kusmi",
      "Rajpur",
      "Ramanujganj",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Balrampur")).toEqual([
      "Balrampur",
      "Panchpedwa",
      "Tulsipur",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Chhattisgarh", "Khairagarh-Chhuikhadan-Gandai")).toEqual([
      "Bazar Atriya",
      "Gandai",
      "Khairagarh",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Chhattisgarh", "Sakti")).toEqual(["Amandula", "Sakti"]);
  });

  test("normalizes Delhi 13 districts, Data.gov.in NCT of Delhi queries, DAMB markets, and commodities", () => {
    const dlDists = dedupeDistricts("NCT of Delhi", [
      "Central",
      "Central North",
      "Shahdara",
      "New Delhi",
      "Delhi",
      "Old Delhi",
      "Outer North",
    ]);
    expect(dlDists).toEqual([
      "Central Delhi",
      "Central North Delhi",
      "New Delhi",
      "North East Delhi",
      "Old Delhi",
      "Outer North Delhi",
    ]);

    expect(dedupeMarkets("Delhi", "North Delhi", ["Azadpur", "Azadpur APMC", "Delhi", "Keshopur"])).toEqual(["Azadpur"]);
    expect(
      dedupeMarkets("Delhi", "East Delhi", [
        "Fish,Poultry & Egg Market, Gazipur",
        "Flower Market,Gazipur",
        "Shahdara",
        "Shahdara APMC",
      ])
    ).toEqual([
      "Fish, Poultry & Egg Market (Gazipur)",
      "Flower Market (Gazipur)",
      "Shahdara",
    ]);
    expect(
      dedupeMarkets("Delhi", "Old Delhi", [
        "Flower Market, Fatehpuri(Principal Yard, Mehrauli)",
        "Khoya Market, Kashmiri Gate",
      ])
    ).toEqual([
      "Flower Market (Fatehpuri, Mehrauli)",
      "Khoya Market (Kashmere Gate)",
    ]);
    expect(
      dedupeMarkets("Delhi", "New Delhi", [
        "Flower Market, Canaught Place(Pr. Yard,Mehrauli)",
        "Azadpur",
        "Delhi",
      ])
    ).toEqual(["Flower Market (Connaught Place, Mehrauli)"]);

    expect(getDataGovStateQueries("Delhi")[0]).toBe("NCT of Delhi");
    expect(getDataGovDistrictQueries("Delhi", "North Delhi", "Azadpur")[0]).toBe("Delhi");
    expect(getDataGovMarketQuery("Delhi", "East Delhi", "Fish, Poultry & Egg Market (Gazipur)")).toBe(
      "Fish,Poultry & Egg Market, Gazipur"
    );
    expect(getDataGovMarketQuery("Delhi", "New Delhi", "Flower Market (Connaught Place, Mehrauli)")).toBe(
      "Flower Market, Canaught Place(Pr. Yard,Mehrauli)"
    );

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Delhi")).toEqual([
      "East Delhi",
      "North Delhi",
      "Outer North Delhi",
      "South West Delhi",
      "West Delhi",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Delhi", "North Delhi")).toEqual(["Azadpur"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Delhi", "East Delhi")).toEqual(["Shahdara"]);

    expect(
      dedupeCommodities(["Anthorium", "Jarbara", "Lilly", "Mashrooms", "Rose(Loose))", "Seetapal"])
    ).toEqual(["Anthurium", "Gerbera", "Lily", "Mushrooms", "Rose (Loose)", "Sitaphal"]);
    expect(getDataGovCommodityQueries("Rose (Loose)")[0]).toBe("Rose(Loose))");
    expect(getDataGovCommodityQueries("Mushrooms")[0]).toBe("Mashrooms");
  });

  test("normalizes Goa 3 districts (including Kushavati), GAPLMB/Data.gov.in markets, and T.V. Cumbu", () => {
    const goaDists = dedupeDistricts("Goa", ["North", "North Goa", "South", "South Goa", "Kushavati"]);
    expect(goaDists).toEqual(["Kushavati", "North Goa", "South Goa"]);

    expect(
      dedupeMarkets("Goa", "North Goa", [
        "North Goa",
        "Horticulture Corp,Caranzalem, Panaji",
        "Mapusa APMC",
        "Registrar Co Op,Panaji",
        "Valpol",
      ])
    ).toEqual([
      "Horticulture Corp (Caranzalem, Panaji)",
      "Mapusa",
      "Registrar Co Op (Panaji)",
      "Valpoi",
    ]);
    expect(dedupeMarkets("Goa", "South Goa", ["South Goa", "Canacona", "Margao APMC", "Ponda"])).toEqual([
      "Margao",
      "Ponda",
    ]);
    expect(dedupeMarkets("Goa", "Kushavati", ["Canacona APMC", "Curchorem", "Margao"])).toEqual([
      "Canacona",
      "Curchorem",
    ]);

    expect(getDataGovDistrictQueries("Goa", "Kushavati")[0]).toBe("South Goa");
    expect(getDataGovMarketQuery("Goa", "North Goa", "Valpoi")).toBe("Valpol");
    expect(getDataGovMarketQuery("Goa", "North Goa", "Horticulture Corp (Caranzalem, Panaji)")).toBe(
      "Horticulture Corp,Caranzalem, Panaji"
    );
    expect(getDataGovMarketQuery("Goa", "North Goa", "Registrar Co Op (Panaji)")).toBe(
      "Registrar Co Op,Panaji"
    );

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Goa")).toEqual(["North Goa"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Goa", "North Goa")).toEqual(["Mapusa"]);
    expect(dedupeCommodities(["T.V. Cumbu", "T. V. Cumbu"])).toEqual(["T.V. Cumbu"]);
    expect(getDataGovCommodityQueries("T.V. Cumbu")[0]).toBe("T.V. Cumbu");
  });

  test("normalizes Gujarat 34 districts (including Vav-Tharad), split/typo markets, and Pigeon Pea", () => {
    const gjDists = dedupeDistricts("Gujarat", [
      "Banaskanth",
      "Chhota Udaipur",
      "Chhotaudepur",
      "Devbhoomi Dwarka",
      "Junagarh",
      "Kachchh",
      "Mahesana",
      "Panchmahals",
      "The Dangs",
      "Vadodara(Baroda)",
      "Vav Tharad",
    ]);
    expect(gjDists).toEqual([
      "Banaskantha",
      "Chhota Udepur",
      "Dang",
      "Devbhumi Dwarka",
      "Junagadh",
      "Kutch",
      "Mehsana",
      "Panchmahal",
      "Vadodara",
      "Vav-Tharad",
    ]);

    expect(
      dedupeMarkets("Gujarat", "Vav-Tharad", [
        "Bhabhar",
        "Diyodar",
        "Lakhani",
        "Tharad",
        "Tharad(Rah)",
        "Vav",
        "Deesa",
        "Ahmedabad(Flower Market Jamalpur)",
      ])
    ).toEqual(["Bhabhar", "Diyodar", "Lakhani", "Tharad", "Tharad (Rah)", "Vav"]);

    expect(
      dedupeMarkets("Gujarat", "Ahmedabad", [
        "Ahmedabad(Chimanbhai Patal Market Vasana)",
        "Ahmedabad(Flower Market Jamalpur)",
        "Sanad",
      ])
    ).toEqual([
      "Ahmedabad (Chimanbhai Patel Market, Vasna)",
      "Ahmedabad (Flower Market Jamalpur)",
      "Sanand",
    ]);

    expect(
      dedupeMarkets("Gujarat", "Chhota Udepur", [
        "Bodeliu APMC",
        "Hadad     APMC",
        "Jetpur-Pavi     APMC",
        "Modasar        ",
        "Nasvadi",
      ])
    ).toEqual(["Bodeli", "Hadad", "Jetpur-Pavi", "Modasar", "Nasvadi"]);

    expect(dedupeMarkets("Gujarat", "Mahisagar", ["Balasinor", "Lunavada", "Santrampur", "Godhra"])).toEqual([
      "Balasinor",
      "Lunavada",
      "Santrampur",
    ]);
    expect(dedupeMarkets("Gujarat", "Gir Somnath", ["Kodinar(Dollasa)", "Talala", "Talalagir", "Una"])).toEqual([
      "Kodinar (Dollasa)",
      "Talala",
      "Una",
    ]);
    expect(dedupeMarkets("Gujarat", "Sabarkantha", ["Sabarkantha", "Himatnagar", "Bhiloda", "Dhansura"])).toEqual([
      "Himatnagar",
    ]);

    expect(getDataGovDistrictQueries("Gujarat", "Vav-Tharad")[0]).toBe("Banaskanth");
    expect(getDataGovDistrictQueries("Gujarat", "Navsari", "Chikhli (Khergam)")[0]).toBe("Valsad");
    expect(getDataGovDistrictQueries("Gujarat", "Ahmedabad", "Ahmedabad (Flower Market Jamalpur)")[0]).toBe(
      "Banaskanth"
    );
    expect(getDataGovDistrictQueries("Gujarat", "Chhota Udepur", "Nasvadi")[0]).toBe("Vadodara(Baroda)");
    expect(getDataGovMarketQuery("Gujarat", "Chhota Udepur", "Bodeli")).toBe("Bodeliu");
    expect(getDataGovMarketQuery("Gujarat", "Surendranagar", "Wadhwan")).toBe("Vadhvan");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Gujarat")).toHaveLength(17);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Gujarat", "Aravalli")).toEqual(["Bhiloda", "Dhansura"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Gujarat", "Rajkot")).toEqual([
      "Dhoraji",
      "Gondal",
      "Gondal (Veg. Market)",
      "Jasdan",
      "Jetpur",
      "Rajkot",
      "Rajkot (Veg. Sub Yard)",
    ]);

    expect(dedupeCommodities(["Pegeon Pea (Arhar Fali)", "Pegeon Pea(Arhar Fali)"])).toEqual([
      "Pigeon Pea (Arhar Fali)",
    ]);
    expect(getDataGovCommodityQueries("Pigeon Pea (Arhar Fali)")[0]).toBe("Pegeon Pea (Arhar Fali)");
  });

  test("normalizes Haryana 23 districts (including Hansi), disambiguates Barwala, and cleans typos", () => {
    const hrDists = dedupeDistricts("Haryana", [
      "Ch. Dadri",
      "Charki Dadri",
      "Gurgaon",
      "Hansi",
      "Hissar",
      "Jhajar",
      "Mahendragarh-Narnaul",
      "Mohindergarh",
      "Mewat",
      "Sonepat",
      "Yamuna Nagar",
    ]);
    expect(hrDists).toEqual([
      "Charkhi Dadri",
      "Gurugram",
      "Hansi",
      "Hisar",
      "Jhajjar",
      "Mahendragarh",
      "Nuh",
      "Sonipat",
      "Yamunanagar",
    ]);

    expect(
      dedupeMarkets("Haryana", "Ambala", ["Ambala", "Ambala Cantt.", "Ambala City(Subji Mandi)", "Naneola"])
    ).toEqual(["Ambala Cantt.", "Ambala City (Sabzi Mandi)", "Naneola"]);
    expect(dedupeMarkets("Haryana", "Hansi", ["Adampur", "Barwala(Hisar)", "Hansi", "Hansi APMC", "Narnaund"])).toEqual([
      "Hansi",
      "Narnaund",
    ]);
    expect(dedupeMarkets("Haryana", "Hisar", ["Adampur", "Barwala(Hisar)", "Hissar", "Hansi", "Uklana"])).toEqual([
      "Adampur",
      "Barwala (Hisar)",
      "Hisar",
      "Uklana",
    ]);
    expect(
      dedupeMarkets("Haryana", "Panchkula", [
        "Panchkula",
        "Barwala",
        "New Grain Market , Panchkula",
        "Panchkul(Kalka)",
        "Raipur Rai",
      ])
    ).toEqual(["Barwala (Panchkula)", "Panchkula (Kalka)", "Panchkula (New Grain Market)", "Raipur Rani"]);
    expect(
      dedupeMarkets("Haryana", "Mahendragarh", ["Ateli APMC", "Khanina APMC", "Mohindergarh", "Narnaul"])
    ).toEqual(["Ateli", "Kanina", "Mahendragarh", "Narnaul"]);
    expect(dedupeMarkets("Haryana", "Nuh", ["Mewat", "FerozpurZirkha(Nagina)", "Nuh", "Punhana", "Tauru"])).toEqual([
      "Ferozepur Jhirka (Nagina)",
      "Nuh",
      "Punhana",
      "Tauru",
    ]);
    expect(dedupeMarkets("Haryana", "Kurukshetra", ["Kurukshetra", "Babain", "Iamailabad", "Thanesar"])).toEqual([
      "Babain",
      "Ismailabad",
      "Thanesar",
    ]);

    expect(getDataGovDistrictQueries("Haryana", "Mahendragarh")[0]).toBe("Mahendragarh-Narnaul");
    expect(getDataGovDistrictQueries("Haryana", "Jhajjar")[0]).toBe("Jhajar");
    expect(getDataGovDistrictQueries("Haryana", "Hansi")[0]).toBe("Hissar");
    expect(getDataGovDistrictQueries("Haryana", "Charkhi Dadri")[0]).toBe("Bhiwani");
    expect(getDataGovMarketQuery("Haryana", "Mahendragarh", "Kanina")).toBe("Khanina");
    expect(getDataGovMarketQuery("Haryana", "Kurukshetra", "Ismailabad")).toBe("Iamailabad");
    expect(getDataGovMarketQuery("Haryana", "Panchkula", "Raipur Rani")).toBe("Raipur Rai");
    expect(getDataGovMarketQuery("Haryana", "Panchkula", "Barwala (Panchkula)")).toBe("Barwala");
    expect(getDataGovMarketQuery("Haryana", "Hisar", "Barwala (Hisar)")).toBe("Barwala(Hisar)");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Haryana")).toHaveLength(19);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Haryana", "Charkhi Dadri")).toEqual(["Charkhi Dadri"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Haryana", "Panchkula")).toEqual([
      "Barwala (Panchkula)",
      "Panchkula (Kalka)",
      "Panchkula (New Grain Market)",
      "Raipur Rani",
    ]);
  });

  test("normalizes Himachal Pradesh 12 districts, e-NAM/Data.gov.in markets, Rajgarh -> Sirmaur, strips UP Hamirpur, and commodities", () => {
    const hpDists = dedupeDistricts("Himachal Pradesh", [
      "Bilaspur",
      "Chamba",
      "Hamirpur",
      "Kangra",
      "Kinnaur",
      "Kulu",
      "Kullu",
      "Lahaul & Spiti",
      "Lahul & Spiti",
      "Mandi",
      "Simla",
      "Shimla",
      "Sirmore",
      "Sirmour",
      "Sirmaur",
      "Solan",
      "Una",
    ]);
    expect(hpDists).toEqual([
      "Bilaspur",
      "Chamba",
      "Hamirpur",
      "Kangra",
      "Kinnaur",
      "Kullu",
      "Lahaul and Spiti",
      "Mandi",
      "Shimla",
      "Sirmaur",
      "Solan",
      "Una",
    ]);

    expect(
      dedupeMarkets("Himachal Pradesh", "Hamirpur", [
        "Bharuasumerpur",
        "Hamirpur",
        "Hamirpur(Nadaun)",
        "Kurara",
        "Maudaha",
        "Muskara",
        "Raath",
      ])
    ).toEqual(["Hamirpur", "Nadaun"]);

    expect(
      dedupeMarkets("Himachal Pradesh", "Kangra", [
        "PMY Kangra",
        "SMY Baijnath",
        "SMY Dharamshala",
        "SMY Jaisinghpur",
        "Kangra(Jassour)",
        "Kangra(Nagrota Bagwan)",
        "SMY Palampur",
      ])
    ).toEqual([
      "Baijnath",
      "Dharamshala",
      "Jaisinghpur",
      "Jassur",
      "Kangra",
      "Nagrota Bagwan",
      "Palampur",
    ]);

    expect(
      dedupeMarkets("Himachal Pradesh", "Mandi", [
        "Chail Chowk ",
        "Dhanotu (Mandi)",
        "PMY Kangni Mandi",
        "Mandi(Mandi)",
        "Mandi(Takoli)",
      ])
    ).toEqual(["Chail Chowk", "Dhanotu", "Mandi", "Takoli"]);

    expect(
      dedupeMarkets("Himachal Pradesh", "Shimla", [
        "Rohroo",
        "Shimla",
        "Shimla and Kinnaur(Nerwa)",
        "Shimla and Kinnaur(Rampur)",
        "Shimla and Kinnaur(Theog)",
      ])
    ).toEqual(["Nerwa", "Rampur", "Rohru", "Shimla", "Theog"]);

    expect(
      dedupeMarkets("Himachal Pradesh", "Sirmaur", [
        "Nahan",
        "Paonta Sahib",
        "Solan(Rajgarh)",
        "Sirmour(Bagthan)",
        "Sirmour(sarahan)",
      ])
    ).toEqual(["Bagthan", "Nahan", "Paonta Sahib", "Rajgarh", "Sarahan"]);

    expect(
      dedupeMarkets("Himachal Pradesh", "Solan", [
        "Dharampur",
        "Solan",
        "Solan(Banalgi)",
        "Solan(ChakkikaMor)",
        "Solan(Nalagarh)",
        "Solan(Parwanoo)",
        "Solan(Rajgarh)",
      ])
    ).toEqual(["Banalgi", "Chakki Ka Mor", "Dharampur", "Nalagarh", "Parwanoo", "Solan"]);

    expect(
      dedupeMarkets("Himachal Pradesh", "Una", ["Santoshgarah", "Santoshgarh", "SMY Takarla", "Una"])
    ).toEqual(["Santoshgarh", "Takarla", "Una"]);

    expect(getDataGovDistrictQueries("Himachal Pradesh", "Sirmaur", "Nahan")[0]).toBe("Sirmore");
    expect(getDataGovDistrictQueries("Himachal Pradesh", "Sirmaur", "Rajgarh")[0]).toBe("Solan");
    expect(getDataGovMarketQuery("Himachal Pradesh", "Sirmaur", "Rajgarh")).toBe("Solan(Rajgarh)");
    expect(getDataGovMarketQuery("Himachal Pradesh", "Kangra", "Jassur")).toBe("Kangra(Jassour)");
    expect(getDataGovMarketQuery("Himachal Pradesh", "Mandi", "Mandi")).toBe("Mandi(Mandi)");
    expect(getDataGovMarketQuery("Himachal Pradesh", "Shimla", "Rohru")).toBe("Rohroo");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Himachal Pradesh")).toHaveLength(8);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Himachal Pradesh", "Hamirpur")).toEqual([
      "Hamirpur",
      "Nadaun",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Hamirpur")).toEqual([
      "Bharuasumerpur",
      "Kurara",
      "Maudaha",
      "Muskara",
      "Raath",
    ]);

    expect(dedupeCommodities(["Mushroom", "Mashrooms", "Pea Pod/Pea Cod/हरी मटर", "Peas cod"])).toEqual([
      "Mushrooms",
      "Peas Cod",
    ]);
  });

  test("normalizes Jharkhand 24 districts, Data.gov.in severe spellings, splits Khunti/Ramgarh, and maps JSAMB APMCs", () => {
    const jhDists = dedupeDistricts("Jharkhand", [
      "Bokaro",
      "Deogarh",
      "Deoghar",
      "East Singhbhum",
      "Purbi Singhbhum",
      "Hazaribag",
      "Hazaribagh",
      "Khunti",
      "Kodarma",
      "Koderma",
      "Lohardagga",
      "Palamau",
      "Ramgarh",
      "Ranchi",
      "Sahebgang",
      "Sahebganj",
      "Sahibganj",
      "Saraikela(Kharsanwa)",
      "Saraikela-Kharsawan",
      "Seraikela Kharsawan",
      "West Singbhum",
      "West Singhbhum",
    ]);
    expect(jhDists).toEqual([
      "Bokaro",
      "Deoghar",
      "East Singhbhum",
      "Hazaribagh",
      "Khunti",
      "Koderma",
      "Lohardaga",
      "Palamu",
      "Ramgarh",
      "Ranchi",
      "Sahibganj",
      "Seraikela Kharsawan",
      "West Singhbhum",
    ]);

    expect(dedupeMarkets("Jharkhand", "Bokaro", ["Bermo", "Bokaro (Chas)"])).toEqual([
      "Bermo",
      "Bokaro (Chas)",
    ]);
    expect(dedupeMarkets("Jharkhand", "Garhwa", ["Gadhwah", "Garhwa", "Garhwa APMC"])).toEqual(["Garhwa"]);
    expect(dedupeMarkets("Jharkhand", "Palamu", ["Daltenganj", "Daltonganj", "Daltonganj APMC"])).toEqual([
      "Daltonganj",
    ]);
    expect(dedupeMarkets("Jharkhand", "Hazaribagh", ["Hazaribagh", "Ramgarh"])).toEqual(["Hazaribagh"]);
    expect(dedupeMarkets("Jharkhand", "Ramgarh", ["Hazaribagh", "Ramgarh"])).toEqual(["Ramgarh"]);
    expect(dedupeMarkets("Jharkhand", "Ranchi", ["Khunti", "Pandara", "Ranchi"])).toEqual([
      "Pandara",
      "Ranchi",
    ]);
    expect(dedupeMarkets("Jharkhand", "Khunti", ["Khunti", "Pandara", "Ranchi"])).toEqual(["Khunti"]);
    expect(dedupeMarkets("Jharkhand", "Sahibganj", ["Barharwa", "Sahebganj", "Sahibganj"])).toEqual([
      "Barharwa",
      "Sahibganj",
    ]);

    expect(getDataGovDistrictQueries("Jharkhand", "Deoghar")[0]).toBe("Deogarh");
    expect(getDataGovDistrictQueries("Jharkhand", "Sahibganj")[0]).toBe("Sahebgang");
    expect(getDataGovDistrictQueries("Jharkhand", "Seraikela Kharsawan")[0]).toBe("Saraikela(Kharsanwa)");
    expect(getDataGovDistrictQueries("Jharkhand", "West Singhbhum")[0]).toBe("West Singbhum");
    expect(getDataGovDistrictQueries("Jharkhand", "Khunti")[0]).toBe("Ranchi");
    expect(getDataGovDistrictQueries("Jharkhand", "Ramgarh")[0]).toBe("Hazaribagh");
    expect(getDataGovMarketQuery("Jharkhand", "Garhwa", "Garhwa")).toBe("Gadhwah");
    expect(getDataGovMarketQuery("Jharkhand", "Palamu", "Daltonganj")).toBe("Daltenganj");
    expect(getDataGovMarketQuery("Jharkhand", "Sahibganj", "Sahibganj")).toBe("Sahebganj");
  });

  test("normalizes Karnataka 31 districts (including Vijayanagara & Bengaluru South), splits Bagepalli/Chikkaballapur/Vijayanagara, and cleans typos", () => {
    const kaDists = dedupeDistricts("Karnataka", [
      "Bagalkote",
      "Bellary",
      "Belgaum",
      "Bangalore Rural",
      "Ramanagara",
      "Ramnagara",
      "Bangalore",
      "Chamrajnagar",
      "Chikballapur",
      "Chikmagalur",
      "Mangalore(Dakshin Kannad)",
      "Gulbarga",
      "Kalburgi",
      "Madikeri(Kodagu)",
      "Mysore",
      "Shimoga",
      "Tumkur",
      "Karwar(Uttar Kannad)",
      "Vijayanagara",
      "Bijapur",
      "Yadgiri",
    ]);
    expect(kaDists).toEqual([
      "Bagalkot",
      "Ballari",
      "Belagavi",
      "Bengaluru Rural",
      "Bengaluru South",
      "Bengaluru Urban",
      "Chamarajanagar",
      "Chikkaballapur",
      "Chikkamagaluru",
      "Dakshina Kannada",
      "Kalaburagi",
      "Kodagu",
      "Mysuru",
      "Shivamogga",
      "Tumakuru",
      "Uttara Kannada",
      "Vijayanagara",
      "Vijayapura",
      "Yadgir",
    ]);

    expect(dedupeMarkets("Karnataka", "Ballari", ["Bellary", "Hospet", "Sandur APMC", "Sirguppa"])).toEqual([
      "Ballari",
      "Sandur",
      "Siruguppa",
    ]);
    expect(
      dedupeMarkets("Karnataka", "Vijayanagara", [
        "Bellary",
        "H.B. Halli",
        "Harappana Halli",
        "Hoovinahadagali",
        "Hospet",
        "Kottur",
        "Kudligi",
        "Sandur APMC",
      ])
    ).toEqual(["H.B. Halli", "Harapanahalli", "Hoovina Hadagali", "Hosapete", "Kottur", "Kudligi"]);
    expect(
      dedupeMarkets("Karnataka", "Bengaluru Urban", [
        "Bangalore",
        "Binny Mill (FF&V) Bengaluru APMC",
        "Channapatana",
        "Doddaballa Pur",
        "Ramanagara",
      ])
    ).toEqual(["Bengaluru", "Binny Mill (F&V), Bengaluru"]);
    expect(dedupeMarkets("Karnataka", "Bengaluru Rural", ["Bangalore", "Doddaballa Pur", "Hoskote"])).toEqual([
      "Doddaballapur",
      "Hoskote",
    ]);
    expect(dedupeMarkets("Karnataka", "Bengaluru South", ["Channapatana", "Kanakapura", "Ramanagara APMC"])).toEqual([
      "Channapatna",
      "Kanakapura",
      "Ramanagara",
    ]);
    expect(
      dedupeMarkets("Karnataka", "Chikkaballapur", ["Bagepalli", "Chickkaballapura", "Chintamani", "Gowribidanoor", "Kolar"])
    ).toEqual(["Bagepalli", "Chikkaballapur", "Chintamani", "Gauribidanur"]);
    expect(dedupeMarkets("Karnataka", "Chikkamagaluru", ["Bagepalli", "Chikkamagalore", "Moodigere", "Tarikere"])).toEqual([
      "Chikkamagaluru",
      "Mudigere",
      "Tarikere",
    ]);
    expect(
      dedupeMarkets("Karnataka", "Shivamogga", ["APMC THIRTHAHALLI", "Shimogga(Theertahalli)", "Shimoga", "Sorabha"])
    ).toEqual(["Shivamogga", "Soraba", "Thirthahalli"]);
    expect(dedupeMarkets("Karnataka", "Kodagu", ["APMC Somavarpet Head Quarter Kushalnagar", "Gonikappal", "Somvarpet"])).toEqual([
      "Gonikoppal",
      "Kushalnagar",
      "Somwarpet",
    ]);

    expect(getDataGovDistrictQueries("Karnataka", "Ballari", "Sandur")[0]).toBe("Vijayanagara");
    expect(getDataGovDistrictQueries("Karnataka", "Vijayanagara", "Harapanahalli")[0]).toBe("Davangere");
    expect(getDataGovDistrictQueries("Karnataka", "Chikkaballapur", "Bagepalli")).toEqual([
      "Chikkaballapur",
      "Chikmagalur",
    ]);
    expect(getDataGovMarketQuery("Karnataka", "Shivamogga", "Thirthahalli")).toBe("Shimogga(Theertahalli)");
    expect(getDataGovMarketQuery("Karnataka", "Kodagu", "Kushalnagar")).toBe(
      "APMC Somavarpet Head Quarter Kushalnagar"
    );

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Karnataka")).toHaveLength(24);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Karnataka", "Chikkaballapur")).toEqual([
      "Bagepalli",
      "Chikkaballapur",
      "Chintamani",
      "Gauribidanur",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Karnataka", "Vijayanagara")).toEqual(["Hosapete"]);
    expect(dedupeCommodities(["Cluster beans", "Duster Beans", "Elephant Yam(Suran)/Amorphophallus", "Green Avare(W)"])).toEqual([
      "Cluster Beans",
      "Elephant Yam (Suran)",
      "Green Avare (W)",
    ]);
  });

  test("normalizes Kerala 14 districts, Data.gov.in severe spellings, VFPCK markets, and commodities", () => {
    const klDists = dedupeDistricts("Kerala", [
      "Alleppey",
      "Cannanore",
      "Kasargod",
      "Quilon",
      "Kozhikode(Calicut)",
      "Palakad",
      "Thirssur",
      "Trivandrum",
    ]);
    expect(klDists).toEqual([
      "Alappuzha",
      "Kannur",
      "Kasaragod",
      "Kollam",
      "Kozhikode",
      "Palakkad",
      "Thiruvananthapuram",
      "Thrissur",
    ]);

    expect(
      dedupeMarkets("Kerala", "Kannur", ["Irityy", "Koodali  VFPCK", "MANGATTIDOM VFPCK", "Thalasserry"])
    ).toEqual(["Iritty", "Koodali VFPCK", "Mangattidom VFPCK", "Thalassery"]);
    expect(
      dedupeMarkets("Kerala", "Kasaragod", ["Kanjangadu", "Kasargod", "Madikai  VFPCK", "Neeleswaram"])
    ).toEqual(["Kanhangad", "Kasaragod", "Madikai VFPCK", "Nileshwar"]);
    expect(dedupeMarkets("Kerala", "Kozhikode", ["Quilandy", "Vengeri(Kozhikode)"])).toEqual([
      "Koyilandy",
      "Vengeri (Kozhikode)",
    ]);
    expect(dedupeMarkets("Kerala", "Palakkad", ["Koduvayoor", "vadakarapathy", "Vithinasserri VFPCK"])).toEqual([
      "Koduvayur",
      "Vadakarapathy",
      "Vithanassery VFPCK",
    ]);
    expect(
      dedupeMarkets("Kerala", "Thiruvananthapuram", [
        "Thiruvananthapuram",
        "Anyara(EEC)",
        "Aralamoodu",
        "Balarampuram",
        "Chala",
        "Neyyatinkara",
      ])
    ).toEqual(["Anayara (EEC)", "Aralummoodu", "Balaramapuram", "Chalai", "Neyyattinkara"]);
    expect(dedupeMarkets("Kerala", "Thrissur", ["Irinjalakkuda", "Kodumgalloor"])).toEqual([
      "Irinjalakuda",
      "Kodungallur",
    ]);
    expect(
      dedupeMarkets("Kerala", "Wayanad", ["Manathavady", "Sultan bathery", "Sulthanbathery  VFPCK"])
    ).toEqual(["Mananthavady", "Sulthan Bathery", "Sulthan Bathery VFPCK"]);

    expect(getDataGovDistrictQueries("Kerala", "Kasaragod")[0]).toBe("Kasargod");
    expect(getDataGovDistrictQueries("Kerala", "Kozhikode")[0]).toBe("Kozhikode(Calicut)");
    expect(getDataGovDistrictQueries("Kerala", "Palakkad")[0]).toBe("Palakad");
    expect(getDataGovDistrictQueries("Kerala", "Thrissur")[0]).toBe("Thirssur");
    expect(getDataGovMarketQuery("Kerala", "Kozhikode", "Koyilandy")).toBe("Quilandy");
    expect(getDataGovMarketQuery("Kerala", "Kozhikode", "Vengeri (Kozhikode)")).toBe("Vengeri(Kozhikode)");
    expect(getDataGovMarketQuery("Kerala", "Thiruvananthapuram", "Anayara (EEC)")).toBe("Anyara(EEC)");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Kerala")).toHaveLength(9);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Kerala", "Malappuram")).toEqual([
      "Kondotty",
      "Kottakkal",
      "Manjeri",
      "Parappanangadi",
      "Perinthalmanna",
      "Tirurangadi",
    ]);

    expect(dedupeCommodities(["Amphophalus", "Amranthas Red"])).toEqual(["Amaranthus Red", "Amorphophallus"]);
    expect(getDataGovCommodityQueries("Amorphophallus")[0]).toBe("Amphophalus");
  });

  test("normalizes Madhya Pradesh 55 districts (drops Nagda, standardizes Narmadapuram), splits new districts, and cleans typos", () => {
    const mpDists = dedupeDistricts("Madhya Pradesh", [
      "Agar Malwa",
      "Anupur",
      "Badwani",
      "Hoshangabad",
      "Hoshangabad (Narmadapuram)",
      "East Nimar",
      "West Nimar",
      "Maihar",
      "Mauganj",
      "Narsimhapur",
      "Niwadi",
      "Pandhurna",
      "Singroli",
      "Umariya",
    ]);
    expect(mpDists).toEqual([
      "Agar Malwa",
      "Anuppur",
      "Barwani",
      "Khandwa",
      "Khargone",
      "Maihar",
      "Mauganj",
      "Narmadapuram",
      "Narsinghpur",
      "Niwari",
      "Pandhurna",
      "Singrauli",
      "Umaria",
    ]);

    expect(
      dedupeMarkets("Madhya Pradesh", "Agar Malwa", ["Agar", "Badod", "Nalkehda", "Soyatkalan", "Susner", "Shajapur"])
    ).toEqual(["Agar", "Badod", "Nalkheda", "Soyatkalan", "Susner"]);
    expect(
      dedupeMarkets("Madhya Pradesh", "Maihar", ["Amarpatan", "Mehar", "Maihar(F&V) APMC", "Ramnagar", "Satna"])
    ).toEqual(["Amarpatan", "Maihar", "Maihar (F&V)", "Ramnagar"]);
    expect(
      dedupeMarkets("Madhya Pradesh", "Pandhurna", ["Pandhurna APMC", "Saunsar", "Saunsar (F&V) APMC", "Chhindwara"])
    ).toEqual(["Pandhurna", "Sausar", "Sausar (F&V)"]);
    expect(
      dedupeMarkets("Madhya Pradesh", "Khargone", ["Badwaha", "Badwah (F&V)", "Sanawad", "Sanawad (F&V)", "Khandwa"])
    ).toEqual(["Barwaha", "Barwaha (F&V)", "Sanawad", "Sanawad (F&V)"]);
    expect(dedupeMarkets("Madhya Pradesh", "Ujjain", ["Badnagar", "Nagda", "Ujjain"])).toEqual([
      "Barnagar",
      "Nagda",
      "Ujjain",
    ]);
    expect(dedupeMarkets("Madhya Pradesh", "Rajgarh", ["Rajgarh", "Biaora", "Jeerapur", "Pachaur"])).toEqual([
      "Biaora",
      "Jirapur",
      "Pachore",
    ]);
    expect(dedupeMarkets("Madhya Pradesh", "Dhar", ["Dhar", "Rajgarh"])).toEqual(["Dhar", "Rajgarh"]);
    expect(dedupeMarkets("Madhya Pradesh", "Singrauli", ["Singroli", "Singroli(F&V)"])).toEqual([
      "Singrauli",
      "Singrauli (F&V)",
    ]);

    expect(getDataGovDistrictQueries("Madhya Pradesh", "Barwani")[0]).toBe("Badwani");
    expect(getDataGovDistrictQueries("Madhya Pradesh", "Anuppur")[0]).toBe("Anupur");
    expect(getDataGovDistrictQueries("Madhya Pradesh", "Singrauli")[0]).toBe("Singroli");
    expect(getDataGovDistrictQueries("Madhya Pradesh", "Khargone", "Sanawad (F&V)")[0]).toBe("Khandwa");
    expect(getDataGovMarketQuery("Madhya Pradesh", "Maihar", "Maihar")).toBe("Mehar");
    expect(getDataGovMarketQuery("Madhya Pradesh", "Ratlam", "Alot")).toBe("A lot");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Madhya Pradesh")).toHaveLength(49);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Madhya Pradesh", "Agar Malwa")).toEqual([
      "Agar",
      "Badod",
      "Nalkheda",
      "Soyatkalan",
      "Susner",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Madhya Pradesh", "Niwari")).toEqual(["Niwari", "Prithvipur"]);
  });

  test("normalizes Maharashtra 36 districts (Ahilyanagar, Chhatrapati Sambhajinagar, Dharashiv), resolves Palghar/Washim splits & Murum/Amba misfilings, and cleans typos", () => {
    const mhDists = dedupeDistricts("Maharashtra", [
      "Ahilyanagar",
      "Ahmednagar",
      "Amarawati",
      "Buldana",
      "Chhatrapati Sambhajinagar (Aurangabad)",
      "Chattrapati Sambhajinagar",
      "Aurangabad",
      "Dharashiv (Osmanabad)",
      "Dharashiv(Usmanabad)",
      "Osmanabad",
      "Murum",
      "Gondiya",
      "Jalana",
      "Mumbai",
      "Nasik",
      "Palghar",
      "Sholapur",
      "Thane",
      "Vashim",
      "Yeotmal",
    ]);
    expect(mhDists).toEqual([
      "Ahilyanagar",
      "Amravati",
      "Buldhana",
      "Chhatrapati Sambhajinagar",
      "Dharashiv",
      "Gondia",
      "Jalna",
      "Mumbai City",
      "Nashik",
      "Palghar",
      "Solapur",
      "Thane",
      "Washim",
      "Yavatmal",
    ]);

    expect(
      dedupeMarkets("Maharashtra", "Ahilyanagar", [
        "Ahmednagar",
        "APMC Ahilyanagar ",
        "Karjat(Rashin)",
        "APMC Karjat ",
        "Omchatinya Multi State Agro Purpose Co-Op Society, Dist Ahilyanagar",
        "Om Chaitanya Multistate Agro Purpose Coop Society",
      ])
    ).toEqual([
      "Ahilyanagar",
      "Karjat",
      "Om Chaitanya Multistate Agro Purpose Co-op Society",
    ]);
    expect(
      dedupeMarkets("Maharashtra", "Amravati", [
        "Amarawati",
        "Amrawati(Frui & Veg. Market)",
        "Anajngaon",
        "Shetkari Khushi Bazar",
        "Shetkari Krushi Utapanna Bazar Roshankheda Tal Varud Dist Amravati",
        "Varud",
      ])
    ).toEqual([
      "Amravati",
      "Amravati (Fruit & Veg. Market)",
      "Anjangaon Surji",
      "Shetkari Krushi Utpanna Bazar (Roshankheda)",
      "Warud",
    ]);
    expect(
      dedupeMarkets("Maharashtra", "Chhatrapati Sambhajinagar", [
        "Amba",
        "APMC Chattrapati Sambhajinagar ",
        "Fulmbri",
        "Vaijpur",
      ])
    ).toEqual(["Chhatrapati Sambhajinagar", "Phulambri", "Vaijapur"]);
    expect(
      dedupeMarkets("Maharashtra", "Palghar", [
        "APMC Palghar ",
        "APMC  VASAI",
        "Kalyan APMC",
        "Murbad APMC",
        "Shahapur APMC",
        "Ulhasnagar APMC",
      ])
    ).toEqual(["Palghar", "Vasai"]);
    expect(
      dedupeMarkets("Maharashtra", "Thane", ["Thane", "Bhivandi", "Kalyan APMC", "Palghar", "Vasai"])
    ).toEqual(["Bhiwandi", "Kalyan"]);
    expect(
      dedupeMarkets("Maharashtra", "Washim", [
        "AGRICALTUR PRODUCE MARKET COMMITEE SUB YARD ANSING",
        "Malegaon(Vashim) APMC",
        "Mangrulpeer",
        "Washim(Ansing)",
      ])
    ).toEqual(["Malegaon (Washim)", "Mangrulpir", "Washim (Ansing)"]);
    expect(
      dedupeMarkets("Maharashtra", "Yavatmal", [
        "APMC APMC Bori Arab",
        "Aarni",
        "Maregoan",
        "Pandhakawada",
        "Ramdev Krushi Bazaar",
        "Yeotmal",
        "ZariZamini",
      ])
    ).toEqual([
      "Arni",
      "Bori Arab",
      "Maregaon",
      "Pandharkawada",
      "Yavatmal",
      "Zari Jamni",
    ]);

    expect(getDataGovDistrictQueries("Maharashtra", "Ahilyanagar")[0]).toBe("Ahilyanagar");
    expect(getDataGovDistrictQueries("Maharashtra", "Amravati")[0]).toBe("Amarawati");
    expect(getDataGovDistrictQueries("Maharashtra", "Chhatrapati Sambhajinagar")[0]).toBe(
      "Chattrapati Sambhajinagar"
    );
    expect(getDataGovDistrictQueries("Maharashtra", "Dharashiv")[0]).toBe("Dharashiv(Usmanabad)");
    expect(getDataGovDistrictQueries("Maharashtra", "Washim", "Ramdev Krushi Bazaar")[0]).toBe("Yavatmal");
    expect(getDataGovDistrictQueries("Maharashtra", "Washim", "Vitthal Krushi Utpanna Bazar")[0]).toBe("Hingoli");
    expect(getDataGovMarketQuery("Maharashtra", "Sangli", "Sangli (Phale, Bhajipala Market)")).toBe(
      "Sangli(Phale, Bhajipura Market)"
    );
    expect(getDataGovMarketQuery("Maharashtra", "Pune", "Junnar (Bhalhe)")).toBe("Junnar(Bhlhe)");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Maharashtra")).toHaveLength(26);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Maharashtra", "Palghar")).toEqual(["Palghar", "Vasai"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Maharashtra", "Thane")).toEqual([
      "Kalyan",
      "Murbad",
      "Ulhasnagar",
    ]);

    expect(
      dedupeCommodities([
        "Red gram/Arhar/Tur(whole)",
        "Arhar (Tur/Red Gram)(Whole)",
        "Red Gram",
        "Red gram split/Arhar dal/Tur dal",
        "Arhar Dal(Tur Dal)",
        "Cardamoms",
        "Cardamom",
        "Cinamon(Dalchini)",
        "Sunflower/Sunflower Seed",
      ])
    ).toEqual([
      "Arhar (Tur/Red Gram) (Whole)",
      "Arhar Dal (Tur Dal)",
      "Cardamom",
      "Cinnamon (Dalchini)",
      "Sunflower",
    ]);
  });

  test("normalizes Manipur 16 districts, modernizes Bishenpur to Bishnupur, and strips APMC suffixes", () => {
    const mnDists = dedupeDistricts("Manipur", [
      "Bishnupur",
      "Bishenpur",
      "Chandel",
      "Churachandpur",
      "Lamka",
      "Imphal East",
      "Porompat",
      "Imphal West",
      "Lamphelpat",
      "Jiribam",
      "Kakching",
      "Kamjong",
      "Kangpokpi",
      "Sadar Hills",
      "Noney",
      "Longmei",
      "Pherzawl",
      "Senapati",
      "Tamenglong",
      "Tengnoupal",
      "Thoubal",
      "Ukhrul",
    ]);
    expect(mnDists).toHaveLength(16);

    expect(dedupeMarkets("Manipur", "Bishnupur", ["Bishenpur", "Bishenpur APMC", "Bishnupur"])).toEqual([
      "Bishnupur",
    ]);
    expect(dedupeMarkets("Manipur", "Imphal East", ["Lamlong Bazaar", "Lamlong Bazaar APMC"])).toEqual([
      "Lamlong Bazaar",
    ]);
    expect(dedupeMarkets("Manipur", "Imphal West", ["Imphal", "Imphal APMC"])).toEqual(["Imphal"]);
    expect(dedupeMarkets("Manipur", "Kakching", ["Kakching Market", "Kakching Market APMC"])).toEqual([
      "Kakching Market",
    ]);
    expect(dedupeMarkets("Manipur", "Thoubal", ["Thoubal", "Thoubal APMC"])).toEqual(["Thoubal"]);

    expect(getDataGovMarketQuery("Manipur", "Bishnupur", "Bishnupur")).toBe("Bishenpur");
    expect(getDataGovDistrictQueries("Manipur", "Kakching")[1]).toBe("Thoubal");
    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Manipur")).toEqual(["Bishnupur", "Thoubal"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Manipur", "Bishnupur")).toEqual(["Bishnupur"]);
  });

  test("normalizes Meghalaya 12 districts, maps Ri Bhoi Nongpoh (R-Bhoi) queries, and strips APMC suffixes & blank placeholders", () => {
    const mlDists = dedupeDistricts("Meghalaya", [
      "East Garo Hills",
      "East Jaintia Hills",
      "East Khasi Hills",
      "Eastern West Khasi Hills",
      "North Garo Hills",
      "Ri Bhoi",
      "Nongpoh (R-Bhoi)",
      "Ri-Bhoi",
      "South Garo Hills",
      "South West Garo Hills",
      "South West Khasi Hills",
      "West Garo Hills",
      "West Jaintia Hills",
      "West Khasi Hills",
    ]);
    expect(mlDists).toHaveLength(12);
    expect(mlDists).not.toContain("Nongpoh (R-Bhoi)");
    expect(mlDists).toContain("Ri Bhoi");

    expect(
      dedupeMarkets("Meghalaya", "Ri Bhoi", ["Nongpoh (R-Bhoi)", "Nongpoh (R-Bhoi) APMC"])
    ).toEqual(["Nongpoh"]);
    expect(
      dedupeMarkets("Meghalaya", "East Khasi Hills", [
        "East Khasi Hills",
        "Mawiong Regulated Market",
        "Mawiong Regulated Market APMC",
        "Shillong",
        "Shillong APMC",
        "Sohra",
        "Sohra APMC",
      ])
    ).toEqual(["Mawiong Regulated Market", "Shillong", "Sohra"]);
    expect(
      dedupeMarkets("Meghalaya", "West Garo Hills", [
        "West Garo Hills",
        "Dadengiri",
        "Dadengiri APMC",
        "Rongram APMC",
        "Tura APMC",
      ])
    ).toEqual(["Dadengiri", "Rongram", "Tura"]);
    expect(
      dedupeMarkets("Meghalaya", "West Jaintia Hills", [
        "Dawki APMC",
        "Jowai APMC",
        "Laskein",
        "Wahiajer APMC",
      ])
    ).toEqual(["Dawki", "Jowai", "Laskein", "Wahiajer"]);

    expect(getDataGovDistrictQueries("Meghalaya", "Ri Bhoi")[0]).toBe("Nongpoh (R-Bhoi)");
    expect(getDataGovMarketQuery("Meghalaya", "Ri Bhoi", "Nongpoh")).toBe("Nongpoh (R-Bhoi)");
    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Meghalaya")).toEqual([
      "East Khasi Hills",
      "South Garo Hills",
      "West Garo Hills",
      "West Khasi Hills",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Meghalaya", "East Khasi Hills")).toEqual([
      "Mawiong Regulated Market",
      "Shillong",
      "Sohra",
    ]);
  });

  test("normalizes Mizoram 11 districts, splits Champhai from Aizawl, normalizes Lungli to Lunglei, and merges Bara Bazar", () => {
    const mzDists = dedupeDistricts("Mizoram", [
      "Aizawl",
      "Champhai",
      "Hnahthial",
      "Khawzawl",
      "Kolasib",
      "Lawngtlai",
      "Lungli",
      "Lunglei",
      "Mamit",
      "Saitual",
      "Serchhip",
      "Siaha",
      "Saiha",
    ]);
    expect(mzDists).toHaveLength(11);
    expect(mzDists).not.toContain("Lungli");
    expect(mzDists).not.toContain("Saiha");
    expect(mzDists).toContain("Lunglei");
    expect(mzDists).toContain("Siaha");

    expect(
      dedupeMarkets("Mizoram", "Aizawl", ["New Market Aizawl", "Champai APMC", "Champhai"])
    ).toEqual(["New Market Aizawl"]);
    expect(dedupeMarkets("Mizoram", "Champhai", ["Champai APMC", "Champhai"])).toEqual(["Champhai"]);
    expect(
      dedupeMarkets("Mizoram", "Lunglei", [
        "Lungli",
        "Super Market Lungli (Bara Bazar)",
        "Lunglei Bara Bazar",
      ])
    ).toEqual(["Lunglei", "Lunglei Bara Bazar"]);

    expect(getDataGovDistrictQueries("Mizoram", "Champhai")[0]).toBe("Aizawl");
    expect(getDataGovDistrictQueries("Mizoram", "Lunglei")[0]).toBe("Lungli");
    expect(getDataGovMarketQuery("Mizoram", "Champhai", "Champhai")).toBe("Champai APMC");
    expect(getDataGovMarketQuery("Mizoram", "Lunglei", "Lunglei")).toBe("Lungli");
    expect(getDataGovMarketQuery("Mizoram", "Lunglei", "Lunglei Bara Bazar")).toBe(
      "Super Market Lungli (Bara Bazar)"
    );
  });

  test("normalizes Nagaland 17 districts (including Meluri), resolves Niuland/Peren splits & Tsemenyu/Kipheri/Tenning/Pfatsero typos, and strips blank placeholders", () => {
    const nlDists = dedupeDistricts("Nagaland", [
      "Chumoukedima",
      "Chümoukedima",
      "Dimapur",
      "Kiphire",
      "Kohima",
      "Longleng",
      "Meluri",
      "Mokokchung",
      "Mon",
      "Niuland",
      "Nuiland",
      "Noklak",
      "Peren",
      "Phek",
      "Shamator",
      "Tseminyu",
      "Tsemenyu",
      "Tuensang",
      "Wokha",
      "Zunheboto",
      "Zünheboto",
    ]);
    expect(nlDists).toHaveLength(17);
    expect(nlDists).toContain("Meluri");
    expect(nlDists).not.toContain("Tsemenyu");
    expect(nlDists).not.toContain("Nuiland");

    expect(dedupeMarkets("Nagaland", "Dimapur", ["Dimapur", "Dimapur APMC", "Nuiland"])).toEqual(["Dimapur"]);
    expect(dedupeMarkets("Nagaland", "Niuland", ["Nuiland", "Nuiland APMC"])).toEqual(["Niuland"]);
    expect(dedupeMarkets("Nagaland", "Kohima", ["Kohima", "Kohima APMC", "Khuzama", "Jalukie"])).toEqual([
      "Khuzama",
      "Kohima",
    ]);
    expect(dedupeMarkets("Nagaland", "Peren", ["Peren", "Jalukie", "Tenning", "Tenning APMC"])).toEqual([
      "Jalukie",
      "Tening",
    ]);
    expect(dedupeMarkets("Nagaland", "Kiphire", ["Kipheri", "Kipheri APMC"])).toEqual(["Kiphire"]);
    expect(dedupeMarkets("Nagaland", "Phek", ["Pfatsero", "Pfatsero APMC", "Phek APMC"])).toEqual([
      "Pfutsero",
      "Phek",
    ]);
    expect(dedupeMarkets("Nagaland", "Tseminyu", ["Tsemenyu", "Tsemenyu APMC"])).toEqual(["Tseminyu"]);
    expect(
      dedupeMarkets("Nagaland", "Mokokchung", ["Mokokchung", "Mangkolemba", "Mokokchung Town", "Tuli"])
    ).toEqual(["Mangkolemba", "Mokokchung Town", "Tuli"]);

    expect(getDataGovDistrictQueries("Nagaland", "Niuland")[0]).toBe("Dimapur");
    expect(getDataGovDistrictQueries("Nagaland", "Peren", "Jalukie")[0]).toBe("Kohima");
    expect(getDataGovDistrictQueries("Nagaland", "Tseminyu")[0]).toBe("Tsemenyu");
    expect(getDataGovMarketQuery("Nagaland", "Kiphire", "Kiphire")).toBe("Kipheri");
    expect(getDataGovMarketQuery("Nagaland", "Phek", "Pfutsero")).toBe("Pfatsero");
    expect(getDataGovMarketQuery("Nagaland", "Peren", "Tening")).toBe("Tenning");
    expect(getDataGovMarketQuery("Nagaland", "Tseminyu", "Tseminyu")).toBe("Tsemenyu");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Nagaland")).toHaveLength(11);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Nagaland", "Niuland")).toEqual(["Niuland"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Nagaland", "Peren")).toEqual(["Jalukie", "Tening"]);
  });

  test("normalizes Odisha 30 districts, resolves Barikpur/Jhumpura/Rairangpur cross-district misfilings, Data.gov.in queries, typos, and blank placeholders", () => {
    const odDists = dedupeDistricts("Orissa", [
      "Angul",
      "Anugul",
      "Balangir",
      "Bolangir",
      "Balasore",
      "Baleswar",
      "Bargarh",
      "Bhadrak",
      "Boudh",
      "Baudh",
      "Cuttack",
      "Deogarh",
      "Debagarh",
      "Dhenkanal",
      "Gajapati",
      "Ganjam",
      "Jagatsinghpur",
      "Jajpur",
      "Jharsuguda",
      "Kalahandi",
      "Kandhamal",
      "Phulbani",
      "Kendrapara",
      "Kendujhar",
      "Keonjhar",
      "Khordha",
      "Khurda",
      "Koraput",
      "Malkangiri",
      "Malkanagiri",
      "Mayurbhanj",
      "Mayurbhanja",
      "Nabarangpur",
      "Nowarangpur",
      "Nawarangpur",
      "Nayagarh",
      "Nuapada",
      "Puri",
      "Rayagada",
      "Sambalpur",
      "Subarnapur",
      "Sonepur",
      "Sundargarh",
      "Sundergarh",
    ]);
    expect(odDists).toHaveLength(30);
    expect(odDists).not.toContain("Bolangir");
    expect(odDists).not.toContain("Mayurbhanja");
    expect(odDists).not.toContain("Nowarangpur");
    expect(odDists).not.toContain("Sonepur");
    expect(odDists).not.toContain("Sundergarh");

    expect(
      dedupeMarkets("Odisha", "Balasore", ["Balasore APMC", "Bampada", "Barikpur", "Barikpur APMC", "Jaleswar", "Nilagiri"])
    ).toEqual(["Balasore", "Bampada", "Jaleswar", "Nilagiri"]);
    expect(
      dedupeMarkets("Odisha", "Bhadrak", ["Barikpur", "Barikpur APMC", "Bhadrak", "Chandabali", "Sahidngar", "Sahidngar APMC"])
    ).toEqual(["Barikpur", "Bhadrak", "Chandabali", "Sahidnagar"]);
    expect(
      dedupeMarkets("Odisha", "Bargarh", ["Godabhaga", "Godbhaga APMC", "Attabira APMC", "Bargarh(Barapalli) APMC"])
    ).toEqual(["Attabira", "Bargarh (Barapalli)", "Godabhaga"]);
    expect(
      dedupeMarkets("Odisha", "Cuttack", ["Athagarh", "Banki APMC", "Kendupatna(Niali) APMC", "Narasinghpur APMC", "Rairangpur APMC"])
    ).toEqual(["Athagarh", "Banki", "Kendupatna (Niali)", "Narasinghpur"]);
    expect(
      dedupeMarkets("Odisha", "Mayurbhanj", ["Baripada APMC", "Narasinghpur APMC", "Rairangpur APMC", "Chuliaposi"])
    ).toEqual(["Baripada", "Chuliaposi", "Narasinghpur", "Rairangpur"]);
    expect(dedupeMarkets("Odisha", "Jajpur", ["Jajpur", "Jajpur APMC", "Jhumpura"])).toEqual(["Jajpur"]);
    expect(
      dedupeMarkets("Odisha", "Kendujhar", [
        "Anandapur APMC",
        "Champua",
        "Champua(Jhumpura) APMC",
        "Keonjhar",
        "Keonjhar(Dhekikote) APMC",
        "Keonjhar(Jhumpura)",
      ])
    ).toEqual(["Anandapur", "Champua", "Jhumpura", "Keonjhar", "Keonjhar (Dhekikote)"]);
    expect(
      dedupeMarkets("Odisha", "Kalahandi", ["Kalahandi", "Bhawanipatna", "Kalahandi(Dharamagarh) APMC"])
    ).toEqual(["Bhawanipatna", "Kalahandi (Dharmagarh)"]);
    expect(dedupeMarkets("Odisha", "Koraput", ["Koraput", "Koraput(semilguda)", "Jeypore(Kotpad)"])).toEqual([
      "Jeypore (Kotpad)",
      "Koraput",
      "Koraput (Semiliguda)",
    ]);
    expect(dedupeMarkets("Odisha", "Rayagada", ["Gunpur", "Gunpur APMC", "Rayagada(Muniguda) APMC"])).toEqual([
      "Gunupur",
      "Rayagada (Muniguda)",
    ]);

    expect(getDataGovDistrictQueries("Odisha", "Balangir")[0]).toBe("Bolangir");
    expect(getDataGovDistrictQueries("Odisha", "Kendujhar")[0]).toBe("Keonjhar");
    expect(getDataGovDistrictQueries("Odisha", "Khordha")[0]).toBe("Khurda");
    expect(getDataGovDistrictQueries("Odisha", "Mayurbhanj")[0]).toBe("Mayurbhanja");
    expect(getDataGovDistrictQueries("Odisha", "Nabarangpur")[0]).toBe("Nowarangpur");
    expect(getDataGovDistrictQueries("Odisha", "Subarnapur")[0]).toBe("Sonepur");
    expect(getDataGovDistrictQueries("Odisha", "Sundargarh")[0]).toBe("Sundergarh");
    expect(getDataGovDistrictQueries("Odisha", "Bhadrak", "Barikpur")[0]).toBe("Balasore");
    expect(getDataGovDistrictQueries("Odisha", "Kendujhar", "Jhumpura")[0]).toBe("Keonjhar");
    expect(getDataGovDistrictQueries("Odisha", "Mayurbhanj", "Rairangpur")[0]).toBe("Cuttack");
    expect(getDataGovMarketQuery("Odisha", "Balasore", "Balasore")).toBe("Balasore APMC");
    expect(getDataGovMarketQuery("Odisha", "Bhadrak", "Sahidnagar")).toBe("Sahidngar");
    expect(getDataGovMarketQuery("Odisha", "Rayagada", "Gunupur")).toBe("Gunpur");
    expect(getDataGovMarketQuery("Odisha", "Koraput", "Koraput (Semiliguda)")).toBe("Koraput(Semilguda)");
    expect(getDataGovMarketQuery("Odisha", "Malkangiri", "Malkangiri")).toBe("Malkanagiri");
    expect(getDataGovMarketQuery("Odisha", "Nabarangpur", "Nabarangpur")).toBe("Nawarangpur");

    expect(dedupeCommodities(["Cashew Kernnel", "Spiny Gourd / Kartali(Kantola)\n"])).toEqual([
      "Cashew Kernel",
      "Spiny Gourd / Kartali (Kantola)",
    ]);
    expect(getDataGovCommodityQueries("Cashew Kernel")[0]).toBe("Cashew Kernnel");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Odisha")).toHaveLength(19);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Odisha", "Malkangiri")).toEqual(["Malkangiri"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Odisha", "Bhadrak")).toEqual([
      "Bhadrak",
      "Chandabali",
      "Sahidnagar",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Odisha", "Koraput")).toEqual([
      "Koraput",
      "Koraput (Semiliguda)",
    ]);
  });

  test("normalizes Punjab 23 districts (including Malerkotla split), Data.gov.in kapurthala/Bhatinda/Mohali/Ropar/Tarntaran routes, typos, and blank placeholders", () => {
    const pbDists = dedupeDistricts("Punjab", [
      "Amritsar",
      "Barnala",
      "Bathinda",
      "Bhatinda",
      "Faridkot",
      "Fatehgarh Sahib",
      "Fatehgarh",
      "Fazilka",
      "Firozpur",
      "Ferozpur",
      "Ferozepur",
      "Gurdaspur",
      "Hoshiarpur",
      "Jalandhar",
      "Kapurthala",
      "kapurthala",
      "Ludhiana",
      "Malerkotla",
      "Mansa",
      "Moga",
      "Muktsar",
      "Sri Muktsar Sahib",
      "Pathankot",
      "Patiala",
      "Rupnagar",
      "Ropar",
      "Ropar (Rupnagar)",
      "Sangrur",
      "SAS Nagar (Mohali)",
      "Mohali",
      "SBS Nagar (Nawanshahr)",
      "Nawanshahr",
      "Tarn Taran",
      "Tarntaran",
    ]);
    expect(pbDists).toHaveLength(23);
    expect(pbDists).toContain("Malerkotla");
    expect(pbDists).not.toContain("Bhatinda");
    expect(pbDists).not.toContain("Fatehgarh");
    expect(pbDists).not.toContain("Ferozpur");
    expect(pbDists).not.toContain("Ropar (Rupnagar)");
    expect(pbDists).not.toContain("Tarntaran");

    expect(
      dedupeMarkets("Punjab", "Malerkotla", ["Ahmedgarh APMC", "Amargarh APMC", "Malerkotla APMC", "Sandaur"])
    ).toEqual(["Ahmedgarh", "Amargarh", "Malerkotla", "Sandaur"]);
    expect(
      dedupeMarkets("Punjab", "Sangrur", [
        "Ahmedgarh",
        "Amargarh",
        "Malerkotla",
        "Sandaur",
        "Bhawanigarh",
        "Cheema (Lonogal) APMC",
        "Sherpur",
        "Sulargharat APMC",
      ])
    ).toEqual(["Bhawanigarh", "Cheema (Longowal)", "Sherpur", "Sular Gharat"]);
    expect(
      dedupeMarkets("Punjab", "Kapurthala", [
        "Bhulath (Ibrahimaaaaval)",
        "Bhulath (Nadala) APMC",
        "Phagwara APMC",
        "Sultanpur",
      ])
    ).toEqual(["Bhulath (Ibrahimwal)", "Bhulath (Nadala)", "Phagwara", "Sultanpur Lodhi"]);
    expect(
      dedupeMarkets("Punjab", "Gurdaspur", [
        "F.G.Churian APMC",
        "Quadian APMC",
        "Sri Har Gobindpur",
        "Sri Har Gobindpur(Harechowal) APMC",
      ])
    ).toEqual(["Fatehgarh Churian", "Qadian", "Sri Hargobindpur", "Sri Hargobindpur (Harechowal)"]);
    expect(
      dedupeMarkets("Punjab", "Jalandhar", [
        "Jalandhar",
        "Jalandhar City(Jalandhar) APMC",
        "Bilga (Talwan )",
        "Shakot (Malsian) APMC",
      ])
    ).toEqual(["Bilga (Talwan)", "Jalandhar City (Jalandhar)", "Shahkot (Malsian)"]);
    expect(
      dedupeMarkets("Punjab", "Tarn Taran", [
        "Khadur Sahib(Fetehabad) APMC",
        "Khem karan APMC",
        "Naushera Pannua (Dhotian)",
        "Tarantaran APMC",
      ])
    ).toEqual([
      "Khadur Sahib (Fatehabad)",
      "Khem Karan",
      "Naushera Pannuan (Dhotian)",
      "Tarn Taran",
    ]);

    expect(getDataGovDistrictQueries("Punjab", "Bathinda")[0]).toBe("Bhatinda");
    expect(getDataGovDistrictQueries("Punjab", "Fatehgarh Sahib")[0]).toBe("Fatehgarh");
    expect(getDataGovDistrictQueries("Punjab", "Firozpur")[0]).toBe("Ferozpur");
    expect(getDataGovDistrictQueries("Punjab", "Kapurthala")[0]).toBe("kapurthala");
    expect(getDataGovDistrictQueries("Punjab", "Malerkotla")[0]).toBe("Sangrur");
    expect(getDataGovDistrictQueries("Punjab", "Rupnagar")[0]).toBe("Ropar (Rupnagar)");
    expect(getDataGovDistrictQueries("Punjab", "SAS Nagar (Mohali)")[0]).toBe("Mohali");
    expect(getDataGovDistrictQueries("Punjab", "SBS Nagar (Nawanshahr)")[0]).toBe("Nawanshahr");
    expect(getDataGovDistrictQueries("Punjab", "Tarn Taran")[0]).toBe("Tarntaran");

    expect(getDataGovMarketQuery("Punjab", "Kapurthala", "Bhulath (Ibrahimwal)")).toBe("Bhulath (Ibrahimaaaaval)");
    expect(getDataGovMarketQuery("Punjab", "Kapurthala", "Sultanpur Lodhi")).toBe("Sultanpur");
    expect(getDataGovMarketQuery("Punjab", "Tarn Taran", "Tarn Taran")).toBe("Tarantaran");
    expect(getDataGovMarketQuery("Punjab", "Gurdaspur", "Fatehgarh Churian")).toBe("F.G.Churian");
    expect(getDataGovMarketQuery("Punjab", "Gurdaspur", "Qadian")).toBe("Quadian");

    expect(dedupeCommodities(["Paddy(Basmati)", "Paddy(Dhan)(Basmati)"])).toEqual(["Paddy (Dhan) (Basmati)"]);
    expect(getDataGovCommodityQueries("Paddy (Dhan) (Basmati)")[0]).toBe("Paddy(Dhan)(Basmati)");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Punjab")).toHaveLength(15);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Punjab", "Malerkotla")).toEqual(["Ahmedgarh", "Malerkotla"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Punjab", "Sangrur")).not.toContain("Ahmedgarh");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Punjab", "Sangrur")).not.toContain("Malerkotla");
  });

  test("normalizes Rajasthan 41 post-Dec-2024 districts, Data.gov.in quirks, cross-district moves, and blank placeholders", () => {
    const rjDists = dedupeDistricts("Rajasthan", [
      "Ajmer",
      "Alwar",
      "Anupgarh",
      "Balotra",
      "Banswara",
      "Baran",
      "Barmer",
      "Beawar",
      "Bharatpur",
      "Bhilwara",
      "Bikaner",
      "Bundi",
      "Chittorgarh",
      "Chittaurgarh",
      "Churu",
      "Dausa",
      "Deeg",
      "Dholpur",
      "Dhaulpur",
      "Deedwana Kuchaman",
      "Didwana-Kuchaman",
      "Dudu",
      "Dungarpur",
      "Ganganagar",
      "Gangapur City",
      "Hanumangarh",
      "Jaipur",
      "Jaipur Rural",
      "Jaisalmer",
      "Jalore",
      "Jalor",
      "Jhalawar",
      "Jhunjhunu",
      "Jhunjunu",
      " Jhunjhunu",
      "Jodhpur",
      "Jodhpur Rural",
      "Karauli",
      "Kekri",
      "Khairthal Tijara",
      "Kota",
      "Kotputli- Behror",
      "Nagaur",
      "Nagour",
      "Neem Ka Thana",
      "Pali",
      "Phalodi",
      "Pratapgarh",
      "Rajasamand",
      "Rajsamand",
      "Salumber",
      "Salumbar",
      "Sanchore",
      "Swai Madhopur",
      "Sawai Madhopur",
      "Shahpura",
      "Sikar",
      "Sirohi",
      "Sri Ganganagar",
      "Tonk",
      "Udaipur",
    ]);

    expect(rjDists).toHaveLength(41);
    expect(rjDists).toContain("Balotra");
    expect(rjDists).toContain("Didwana-Kuchaman");
    expect(rjDists).toContain("Khairthal-Tijara");
    expect(rjDists).toContain("Kotputli-Behror");
    expect(rjDists).toContain("Phalodi");
    expect(rjDists).toContain("Salumbar");
    expect(rjDists).not.toContain("Anupgarh");
    expect(rjDists).not.toContain("Dudu");
    expect(rjDists).not.toContain("Gangapur City");
    expect(rjDists).not.toContain("Jaipur Rural");
    expect(rjDists).not.toContain("Jodhpur Rural");
    expect(rjDists).not.toContain("Kekri");
    expect(rjDists).not.toContain("Neem Ka Thana");
    expect(rjDists).not.toContain("Sanchore");
    expect(rjDists).not.toContain("Shahpura");
    expect(rjDists).not.toContain("Jhunjunu");
    expect(rjDists).not.toContain("Rajasamand");
    expect(rjDists).not.toContain("Swai Madhopur");

    expect(
      dedupeMarkets("Rajasthan", "Ajmer", [
        "Ajmer",
        "Ajmer(F&V) APMC",
        "Ajmer(Grain)",
        "Beawar APMC",
        "Gulabpura APMC",
        "Kekri APMC",
        "Madanganj Kishangarh APMC",
        "Vijaynagar",
      ])
    ).toEqual(["Ajmer (F&V)", "Ajmer (Grain)", "Kekri", "Madanganj Kishangarh"]);

    expect(
      dedupeMarkets("Rajasthan", "Beawar", ["Beawar APMC", "Bijaynagar APMC", "Vijaynagar", "Jaitaran APMC"])
    ).toEqual(["Beawar", "Bijainagar", "Jaitaran"]);

    expect(
      dedupeMarkets("Rajasthan", "Jhunjhunu", ["Chirawa", "Gudhagorji", "Jhunjhunu", "Nawalgarh", "Surajgarh APMC"])
    ).toEqual(["Chirawa", "Gudhagorji", "Jhunjhunu", "Nawalgarh", "Surajgarh"]);

    expect(
      dedupeMarkets("Rajasthan", "Sikar", ["Fatehpur", "Neem Ka Thana", "Palsana", "Sikar", "Sri Madhopur", "Surajgarh APMC"])
    ).toEqual(["Fatehpur", "Neem Ka Thana", "Palsana", "Sikar", "Sri Madhopur"]);

    expect(
      dedupeMarkets("Rajasthan", "Jaipur", ["Jaipur", "Jaipur Rural", "Dudu", "Chomu FV APMC", "Kishan Renwal (Fulera)"])
    ).toEqual(["Chomu (F&V)", "Dudu", "Kishangarh Renwal"]);

    expect(
      dedupeMarkets("Rajasthan", "Sri Ganganagar", [
        "Sri Ganganagar",
        "Ganganagar",
        "Anupgarh",
        "Lalgarh Jatan - Sri Ganganagar Grain APMC",
        "Sriganganagar (F&V)",
        "Sriganganagar (Grain)",
        "Suratgarh",
      ])
    ).toEqual(["Anupgarh", "Lalgarh Jatan", "Sri Ganganagar (F&V)", "Sri Ganganagar (Grain)", "Suratgarh"]);

    expect(getDataGovDistrictQueries("Rajasthan", "Jhunjhunu")).toEqual([
      "Jhunjunu",
      "Jhunjhunu",
      " Jhunjhunu",
      "Sikar",
    ]);
    expect(getDataGovDistrictQueries("Rajasthan", "Rajsamand")[0]).toBe("Rajasamand");
    expect(getDataGovDistrictQueries("Rajasthan", "Didwana-Kuchaman")).toEqual(["Nagaur", "Deedwana Kuchaman"]);
    expect(getDataGovDistrictQueries("Rajasthan", "Khairthal-Tijara")).toEqual(["Khairthal Tijara", "Alwar"]);
    expect(getDataGovDistrictQueries("Rajasthan", "Kotputli-Behror")).toEqual(["Kotputli- Behror", "Alwar", "Jaipur"]);
    expect(getDataGovDistrictQueries("Rajasthan", "Sawai Madhopur")).toEqual(["Swai Madhopur", "Gangapur City", "Kota"]);
    expect(getDataGovDistrictQueries("Rajasthan", "Jhunjhunu", "Surajgarh")).toEqual([" Jhunjhunu", "Jhunjhunu", "Sikar"]);
    expect(getDataGovDistrictQueries("Rajasthan", "Sri Ganganagar", "Suratgarh")).toEqual(["Hanumangarh", "Ganganagar"]);

    expect(getDataGovMarketQuery("Rajasthan", "Beawar", "Bijainagar")).toBe("Vijaynagar");
    expect(getDataGovMarketQuery("Rajasthan", "Sawai Madhopur", "Bonli")).toBe("Boli APMC");
    expect(getDataGovMarketQuery("Rajasthan", "Jhalawar", "Manohar Thana")).toBe("Manohararthana APMC");
    expect(getDataGovMarketQuery("Rajasthan", "Nagaur", "Nagaur (F&V)")).toBe("Nagour(FV)");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Rajasthan")).toHaveLength(28);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Rajasthan", "Bhilwara")).toEqual(["Bhilwara", "Gulabpura"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Rajasthan", "Udaipur")).toEqual([
      "Fatehnagar",
      "Udaipur (F&V)",
      "Udaipur (Grain)",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Rajasthan", "Hanumangarh")).not.toContain("Suratgarh");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Rajasthan", "Sri Ganganagar")).toContain("Suratgarh");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Pratapgarh")).toContain("Pratapgarh");
  });

  test("normalizes Sikkim 6 sorted districts, Data.gov.in East/Rangpo->Pakyong split, Gyalshing/Namchi aliases, and commodities", () => {
    const skDists = dedupeDistricts("Sikkim", [
      "Gangtok",
      "East",
      "East Sikkim",
      "Gyalshing",
      "Gyalsing",
      "Geyzing",
      "West Sikkim",
      "West Sikkim (Gyalsing)",
      "Mangan",
      "North Sikkim",
      "Namchi",
      "South Sikkim",
      "South Sikkim (Namchi)",
      "Pakyong",
      "Soreng",
    ]);

    expect(skDists).toEqual(["Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"]);

    expect(dedupeMarkets("Sikkim", "Gangtok", ["East", "East Sikkim", "Gangtok", "Rangpo"])).toEqual(["Gangtok"]);
    expect(dedupeMarkets("Sikkim", "Pakyong", ["Pakyong", "Rangpo", "Rangpo APMC"])).toEqual(["Rangpo"]);
    expect(
      dedupeMarkets("Sikkim", "Gyalshing", ["West Sikkim (Gyalsing)", "Gyalsing", "Geyzing", "Gyalshing APMC"])
    ).toEqual(["Gyalshing"]);
    expect(dedupeMarkets("Sikkim", "Namchi", ["South Sikkim (Namchi)", "Melli", "Namchi"])).toEqual([
      "Melli",
      "Namchi",
    ]);
    expect(dedupeMarkets("Sikkim", "Mangan", ["Mangan", "North Sikkim"])).toEqual([]);
    expect(dedupeMarkets("Sikkim", "Soreng", ["Soreng"])).toEqual([]);

    expect(getDataGovDistrictQueries("Sikkim", "Gangtok")).toEqual(["East", "Gangtok", "East Sikkim"]);
    expect(getDataGovDistrictQueries("Sikkim", "Gyalshing")).toEqual([
      "West Sikkim (Gyalsing)",
      "Gyalshing",
      "West Sikkim",
    ]);
    expect(getDataGovDistrictQueries("Sikkim", "Mangan")).toEqual(["North Sikkim", "Mangan"]);
    expect(getDataGovDistrictQueries("Sikkim", "Namchi")).toEqual(["South Sikkim (Namchi)", "Namchi", "South Sikkim"]);
    expect(getDataGovDistrictQueries("Sikkim", "Pakyong")).toEqual(["East", "Pakyong", "East Sikkim"]);
    expect(getDataGovDistrictQueries("Sikkim", "Pakyong", "Rangpo")).toEqual(["East", "Pakyong", "East Sikkim"]);
    expect(getDataGovMarketQuery("Sikkim", "Gyalshing", "Gyalshing")).toBe("Gyalsing");
    expect(getDataGovMarketQuery("Sikkim", "Pakyong", "Rangpo")).toBe("Rangpo");

    expect(
      dedupeCommodities([
        "Bitter gourd",
        "Bottle gourd",
        "Broomstick(Flower Broom)",
        "Cardamoms",
        "Cucumbar(Kheera)",
        "Flower Broom",
        "Ginger(Dry)",
        "Pear(Marasebu)",
        "Raddish",
        "Squash(Chappal Kadoo)",
      ])
    ).toEqual([
      "Bitter Gourd",
      "Bottle Gourd",
      "Broomstick (Flower Broom)",
      "Cardamom",
      "Cucumber (Kheera)",
      "Flower Broom",
      "Ginger (Dry)",
      "Pear (Marasebu)",
      "Radish",
      "Squash (Chappal Kadoo)",
    ]);
    expect(getDataGovCommodityQueries("Bitter Gourd")).toEqual(["Bitter Gourd", "Bitter gourd"]);
    expect(getDataGovCommodityQueries("Bottle Gourd")).toEqual(["Bottle Gourd", "Bottle gourd"]);
    expect(getDataGovCommodityQueries("Cardamom")).toEqual(["Cardamom", "Cardamoms"]);
    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Sikkim")).toEqual([]);
  });

  test("normalizes Tamil Nadu 38 districts, reorganizations (Tiruppur/Chengalpattu/Mayiladuthurai/Kallakurichi/Ranipet/Tenkasi/Tirupathur), and Uzhavar Sandhai/RM markets", () => {
    const tnDists = dedupeDistricts("Tamil Nadu", [
      "Ariyalur",
      "Chengalpattu",
      "Chengalpet",
      "Chennai",
      "Coimbatore",
      "Cuddalore",
      "Dharmapuri",
      "Dindigul",
      "Erode",
      "Kallakurichi",
      "Kallakuruchi",
      "Kanchipuram",
      "Kancheepuram",
      "Kanyakumari",
      "Kanniyakumari",
      "Nagercoil (Kannyiakumari)",
      "Karur",
      "Krishnagiri",
      "Madurai",
      "Mayiladuthurai",
      "Nagapattinam",
      "Namakkal",
      "Nilgiris",
      "The Nilgiris",
      "Perambalur",
      "Pudukkottai",
      "Pudukottai",
      "Ramanathapuram",
      "Ranipet",
      "Salem",
      "Sivaganga",
      "Sivagangai",
      "Tenkasi",
      "Thenkasi",
      "Thanjavur",
      "Theni",
      "Thoothukudi",
      "Tuticorin",
      "Tiruchirappalli",
      "Thiruchirappalli",
      "Trichy",
      "Tirunelveli",
      "Thirunelveli",
      "Tirupathur",
      "Thirupathur",
      "Tirupattur",
      "Tiruppur",
      "Thiruppur",
      "Thirupur",
      "Tiruvallur",
      "Thiruvallur",
      "Thiruvellore",
      "Tiruvannamalai",
      "Thiruvannamalai",
      "Tiruvarur",
      "Thiruvarur",
      "Vellore",
      "Viluppuram",
      "Villupuram",
      "Virudhunagar",
    ]);

    expect(tnDists).toHaveLength(38);
    expect(tnDists).not.toContain("Chengalpet");
    expect(tnDists).not.toContain("Nagercoil (Kannyiakumari)");
    expect(tnDists).not.toContain("The Nilgiris");
    expect(tnDists).not.toContain("Tuticorin");
    expect(tnDists).not.toContain("Thiruchirappalli");
    expect(tnDists).not.toContain("Villupuram");

    expect(
      dedupeMarkets("Tamil Nadu", "Coimbatore", [
        "Kurichi(Uzhavar Sandhai )",
        "Palladam",
        "Pollachi",
        "Pollachi (Uzhavar Sandhai)",
        "RSPuram(Uzhavar Sandhai ) APMC",
        "Sulur RM",
        "Udumalpet",
      ])
    ).toEqual([
      "Kurichi (Uzhavar Sandhai)",
      "Pollachi",
      "Pollachi (Uzhavar Sandhai)",
      "R.S. Puram (Uzhavar Sandhai)",
      "Sulur",
    ]);

    expect(
      dedupeMarkets("Tamil Nadu", "Tiruppur", [
        "Alangeyam APMC",
        "Dharapuram",
        "Kangeyam",
        "Palladam",
        "Thiruppur APMC",
        "Udumalpet",
        "Vellakkoil",
      ])
    ).toEqual([
      "Alangiyam",
      "Dharapuram",
      "Kangeyam",
      "Palladam",
      "Tiruppur",
      "Udumalpet",
      "Vellakovil",
    ]);

    expect(
      dedupeMarkets("Tamil Nadu", "Nilgiris", [
        "Nilgiris",
        "The Nilgiris",
        "Coonoor(Uzhavar Sandhai )",
        "Kothagiri RM",
        "Kothagiri(Uzhavar Sandhai )",
      ])
    ).toEqual(["Coonoor (Uzhavar Sandhai)", "Kotagiri", "Kotagiri (Uzhavar Sandhai)"]);

    expect(
      dedupeMarkets("Tamil Nadu", "Ranipet", ["Ranipet", "Ammoor RM", "Arcot", "Arkonam", "Ranipettai(Uzhavar Sandhai )"])
    ).toEqual(["Ammoor", "Arakkonam", "Arcot", "Ranipet (Uzhavar Sandhai)"]);

    expect(
      dedupeMarkets("Tamil Nadu", "Sivaganga", [
        "Sivagangai",
        "Devakottai RM",
        "Singampuneri",
        "Sivagangai (Uzhavar Sandhai )",
        "Tirupatthur(Uzhavar Sandhai ) APMC",
      ])
    ).toEqual([
      "Devakottai",
      "Singampunari",
      "Sivaganga",
      "Sivaganga (Uzhavar Sandhai)",
      "Tiruppathur (Uzhavar Sandhai)",
    ]);

    expect(
      dedupeMarkets("Tamil Nadu", "Tirupathur", ["Ambur RM", "Thirupathur RM", "Tirupatthur(Uzhavar Sandhai )", "Vaniyambadi"])
    ).toEqual(["Ambur", "Tirupathur", "Vaniyambadi"]);

    expect(getDataGovDistrictQueries("Tamil Nadu", "Kanyakumari")[0]).toBe("Nagercoil (Kannyiakumari)");
    expect(getDataGovDistrictQueries("Tamil Nadu", "Nilgiris")[0]).toBe("The Nilgiris");
    expect(getDataGovDistrictQueries("Tamil Nadu", "Thoothukudi")[0]).toBe("Tuticorin");
    expect(getDataGovDistrictQueries("Tamil Nadu", "Tiruchirappalli")[0]).toBe("Thiruchirappalli");
    expect(getDataGovDistrictQueries("Tamil Nadu", "Sivaganga", "Sivaganga")[0]).toBe("Ramanathapuram");
    expect(getDataGovMarketQuery("Tamil Nadu", "Coimbatore", "R.S. Puram (Uzhavar Sandhai)")).toBe(
      "RSPuram(Uzhavar Sandhai )"
    );
    expect(getDataGovMarketQuery("Tamil Nadu", "Tiruchirappalli", "Tiruchirappalli")).toBe("Trichy");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Tamil Nadu")).toHaveLength(31);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Tamil Nadu", "Tiruppur")).toEqual([
      "Dharapuram",
      "Kangeyam",
      "Palladam",
      "Udumalpet",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Tamil Nadu", "Coimbatore")).not.toContain("Palladam");
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Tamil Nadu", "Sivaganga")).toContain("Tiruppathur (Uzhavar Sandhai)");
  });

  test("normalizes Telangana 33 districts, composite-district splits, dual Ibrahimpatnam, RBZ aliases, and placeholders", () => {
    const tgDists = dedupeDistricts("Telangana", [
      "Adilabad",
      "Asifabad",
      "Bhadradri Kothagudem",
      "Bhupalapally",
      "Hanamkonda",
      "Hanumakonda",
      "Hyderabad",
      "Jagtial",
      "Jagityal",
      "Jangaon",
      "Jayashankar Bhupalpally",
      "Jogulamba Gadwal",
      "Kamareddy",
      "Karimnagar",
      "Khammam",
      "Kumuram Bheem Asifabad",
      "Komaram Bheem Asifabad",
      "Mahabubabad",
      "Mahabubnagar",
      "Mahbubnagar",
      "Mancherial",
      "Medak",
      "Medchal",
      "Medchal Malkajgiri",
      "Mulugu",
      "Nagarkurnool",
      "Nalgonda",
      "Narayanpet",
      "Nirmal",
      "Nizamabad",
      "Peddapalli",
      "Rajanna Sircilla",
      "Rajanna Siricilla",
      "Ranga Reddy",
      "Rangareddy",
      "Sangareddy",
      "Siddipet",
      "Suryapet",
      "Vikarabad",
      "Wanaparthy",
      "Warangal",
      "Warangal Urban",
      "Yadadri Bhuvanagiri",
    ]);

    expect(tgDists).toHaveLength(33);
    expect(tgDists).toContain("Hanamkonda");
    expect(tgDists).toContain("Kumuram Bheem Asifabad");
    expect(tgDists).not.toContain("Hanumakonda");
    expect(tgDists).not.toContain("Mahbubnagar");
    expect(tgDists).not.toContain("Rangareddy");
    expect(tgDists).not.toContain("Jagityal");
    expect(tgDists).not.toContain("Rajanna Siricilla");

    expect(
      dedupeMarkets("Telangana", "Hyderabad", [
        "Hyderabad",
        "Bowenpally",
        "Erragadda(Rythu Bazar)",
        "RYTHU BAZAR ERRAGADDA",
        "Gudimalkapur",
        "Hyderabad (F&V)",
        "L B Nagar",
        "Mahboob Manison",
        "RYTHU BAZAR MEHDIPATNAM",
        "Mehdipatnam,RBZ",
      ])
    ).toEqual([
      "Bowenpally",
      "Erragadda (Rythu Bazar)",
      "Gudimalkapur",
      "Hyderabad (F&V)",
      "Mahboob Mansion",
      "Mehdipatnam (Rythu Bazar)",
    ]);

    expect(
      dedupeMarkets("Telangana", "Medchal Malkajgiri", [
        "Medchal Malkajgiri",
        "Alwal,RBZ",
        "Kukatpally,RBZ ",
        "Medchal",
        "Qutubullahpur,RBZ",
      ])
    ).toEqual([
      "Alwal (Rythu Bazar)",
      "Kukatpally (Rythu Bazar)",
      "Medchal",
      "Qutubullahpur (Rythu Bazar)",
    ]);

    expect(
      dedupeMarkets("Telangana", "Ranga Reddy", [
        "Ranga Reddy",
        "Rangareddy",
        "Chevella",
        "Gaddiannaram",
        "Ibrahimputnam APMC",
        "L B Nagar",
        "Shadnagar",
        "Tanduru",
      ])
    ).toEqual(["Chevella", "Gaddiannaram", "Ibrahimpatnam", "L.B. Nagar", "Shadnagar"]);

    expect(
      dedupeMarkets("Telangana", "Karimnagar", ["Karimnagar", "Husnabad", "Ibrahimpatnam", "Jammikunta", "Metpally", "Sircilla"])
    ).toEqual(["Jammikunta", "Karimnagar"]);

    expect(dedupeMarkets("Telangana", "Jagtial", ["Jagtial", "Ibrahimpatnam APMC", "Medipally AMC", "Metpally", "APMC Pegadapally"])).toEqual([
      "Ibrahimpatnam",
      "Jagtial",
      "Medipally",
      "Metpally",
      "Pegadapally",
    ]);

    expect(
      dedupeMarkets("Telangana", "Hanamkonda", ["Hanmarkonda(Rythu Bazar)", "Excise Colony,RBZ ", "Railway Over Bridge./Fatima,RBZ", "Parkal"])
    ).toEqual(["Excise Colony (Rythu Bazar)", "Fatima (Rythu Bazar)", "Hanamkonda (Rythu Bazar)", "Parkal"]);

    expect(getDataGovDistrictQueries("Telangana", "Hanamkonda")[0]).toBe("Hanumakonda");
    expect(getDataGovDistrictQueries("Telangana", "Jagtial")[0]).toBe("Jagityal");
    expect(getDataGovDistrictQueries("Telangana", "Jayashankar Bhupalpally")[0]).toBe("Bhupalapally");
    expect(getDataGovDistrictQueries("Telangana", "Kumuram Bheem Asifabad")[0]).toBe("Asifabad");
    expect(getDataGovDistrictQueries("Telangana", "Mahabubnagar")[0]).toBe("Mahbubnagar");
    expect(getDataGovDistrictQueries("Telangana", "Rajanna Sircilla")[0]).toBe("Rajanna Siricilla");
    expect(getDataGovDistrictQueries("Telangana", "Ranga Reddy", "L.B. Nagar")[0]).toBe("Hyderabad");

    expect(getDataGovMarketQuery("Telangana", "Hanamkonda", "Hanamkonda (Rythu Bazar)")).toBe("Hanmarkonda(Rythu Bazar)");
    expect(getDataGovMarketQuery("Telangana", "Hyderabad", "Mahboob Mansion")).toBe("Mahboob Manison");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Telangana")).toHaveLength(13);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Telangana", "Hanamkonda")).toEqual(["Hanamkonda (Rythu Bazar)"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Telangana", "Ranga Reddy")).toEqual(["L.B. Nagar", "Shadnagar"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Telangana", "Siddipet")).toEqual([
      "Gajwel",
      "Siddipet (Rythu Bazar)",
      "Vantamamidi",
    ]);
  });

  test("Tripura catalog cleans 8 districts, Data.gov.in variants, pre-2012 splits, and Kaggle/CSV data", () => {
    const {
      canonicalizeDistrict,
      canonicalizeMarket,
      resolveStateOwnerDistrict,
      belongsToStateDistrict,
    } = require("../utils/catalogNormalizer");

    const trDists = dedupeDistricts("Tripura", [
      "Dhalai",
      "Gomati",
      "Khowai",
      "North Tripura",
      "Sepahijala",
      "South Tripura",
      "Unakoti",
      "West Tripura",
      "Sipahijala",
      "South District",
      "Unokoti",
      "West District",
    ]);
    expect(trDists).toEqual([
      "Dhalai",
      "Gomati",
      "Khowai",
      "North Tripura",
      "Sepahijala",
      "South Tripura",
      "Unakoti",
      "West Tripura",
    ]);

    expect(canonicalizeMarket("Tripura", "Dhalai", "Gandacharra")).toBe("Gondatwisa APMC");
    expect(canonicalizeMarket("Tripura", "Dhalai", "Chowmanu")).toBe("Chowmanu APMC");
    expect(canonicalizeMarket("Tripura", "Gomati", "Natunbazar")).toBe("Nutanbazar APMC");
    expect(resolveStateOwnerDistrict("Tripura", canonicalizeDistrict("Tripura", "South District"), "Silachhari")).toBe(
      "Gomati"
    );
    expect(canonicalizeMarket("Tripura", "Gomati", "Silachhari")).toBe("Silachhari APMC");
    expect(resolveStateOwnerDistrict("Tripura", canonicalizeDistrict("Tripura", "West District"), "Teliamura")).toBe(
      "Khowai"
    );
    expect(canonicalizeMarket("Tripura", "Khowai", "Teliamura")).toBe("Teliamura APMC");
    expect(
      resolveStateOwnerDistrict("Tripura", canonicalizeDistrict("Tripura", "West District"), "Jampuijala APMC")
    ).toBe("Sepahijala");
    expect(canonicalizeMarket("Tripura", "Sepahijala", "Jumpuijala")).toBe("Jampuijala APMC");
    expect(canonicalizeMarket("Tripura", "Sepahijala", "Boxanagar")).toBe("Boxonagar");
    expect(canonicalizeMarket("Tripura", "South Tripura", "Barpathari")).toBe("Barpathari APMC");
    expect(canonicalizeMarket("Tripura", "South Tripura", "Baikhora")).toBe("Biokhora");
    expect(canonicalizeMarket("Tripura", "South Tripura", "Santirbazar")).toBe("Santir Bazar APMC");
    expect(resolveStateOwnerDistrict("Tripura", "North Tripura", "Masmara")).toBe("Unakoti");
    expect(canonicalizeMarket("Tripura", "Unakoti", "Masmara")).toBe("Machmara");
    expect(canonicalizeMarket("Tripura", "Unakoti", "Pabiachharra")).toBe("Pabiacherra APMC");
    expect(
      resolveStateOwnerDistrict("Tripura", canonicalizeDistrict("Tripura", "West District"), "Champaknagar")
    ).toBe("West Tripura");
    expect(canonicalizeMarket("Tripura", "West Tripura", "Champaknagar")).toBe("Champaknagar APMC");

    expect(canonicalizeMarket("Tripura", "North Tripura", "North Tripura")).toBe("");
    expect(canonicalizeMarket("Tripura", "South Tripura", "South District")).toBe("");
    expect(canonicalizeMarket("Tripura", "Unakoti", "Unokoti")).toBe("");
    expect(canonicalizeMarket("Tripura", "West Tripura", "West District")).toBe("");

    expect(belongsToStateDistrict("Tripura", "North Tripura", "Machmara")).toBe(false);
    expect(belongsToStateDistrict("Tripura", "Unakoti", "Machmara")).toBe(true);
    expect(belongsToStateDistrict("Tripura", "South Tripura", "Silachhari APMC")).toBe(false);
    expect(belongsToStateDistrict("Tripura", "Gomati", "Silachhari APMC")).toBe(true);
    expect(belongsToStateDistrict("Tripura", "West Tripura", "Jampuijala APMC")).toBe(false);
    expect(belongsToStateDistrict("Tripura", "Sepahijala", "Jampuijala APMC")).toBe(true);

    expect(getDataGovDistrictQueries("Tripura", "South Tripura")).toEqual(["South Tripura", "South District"]);
    expect(getDataGovDistrictQueries("Tripura", "Unakoti")).toEqual(["Unokoti", "Unakoti"]);
    expect(getDataGovDistrictQueries("Tripura", "West Tripura")).toEqual(["West District", "West Tripura"]);

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Tripura")).toEqual(["North Tripura"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Tripura", "North Tripura")).toEqual(["Kadamtala"]);
  });

  test("Uttar Pradesh catalog cleans 75 districts, Data.gov.in swaps/splits, APMC duplicates, and Kaggle/CSV data", () => {
    const {
      canonicalizeDistrict,
      canonicalizeMarket,
      resolveStateOwnerDistrict,
      belongsToStateDistrict,
      dedupeDistricts,
      dedupeMarkets,
      getDataGovDistrictQueries,
      getDataGovMarketQuery,
      kaggleDistrictsClean,
      kaggleMarketsClean,
    } = require("../utils/catalogNormalizer");

    const { POPULAR_DISTRICTS } = require("../utils/indiaData");

    const upDists = dedupeDistricts("Uttar Pradesh", [
      ...(POPULAR_DISTRICTS["Uttar Pradesh"] || []),
      "Ambedkarnagar",
      "Amethi",
      "Chatrapati Sahuji Mahraj Nagar",
      "C.S.M. Nagar",
      "Amroha",
      "Jyotiba Phule Nagar",
      "J.P. Nagar",
      "Ayodhya",
      "Faizabad",
      "Bagpat",
      "Bara Banki",
      "Bhadohi",
      "Sant Ravidas Nagar",
      "Sant Ravidas Nagar (Bhadohi)",
      "Bhadohi(Sant Ravi Nagar)",
      "Budaun",
      "Badaun",
      "Bulandshahar",
      "Chandoli",
      "Chitrakut",
      "Devariya",
      "Farukhabad",
      "Gautam Budh Nagar",
      "Gazipur",
      "Panchsheel Nagar",
      "Mahamaya Nagar",
      "Jalaun (Orai)",
      "Kannuj",
      "Ramabai Nagar",
      "Kanpur",
      "Kanshiram Nagar",
      "Lakhimpur",
      "Lakhimpur Kheri",
      "Khiri (Lakhimpur)",
      "Padrauna",
      "Mahrajganj",
      "Mau(Maunathbhanjan)",
      "Muradabad",
      "Pillibhit",
      "Allahabad",
      "Raebarelli",
      "Rae Bareli",
      "Bhim Nagar",
      "Prabuddh Nagar",
      "Shrawasti",
      "Srawasti",
      "Siddharth Nagar",
    ]);
    expect(upDists).toHaveLength(75);
    expect(upDists).toContain("Bhadohi");
    expect(upDists).toContain("Gautam Buddha Nagar (Noida)");
    expect(upDists).toContain("Kheri (Lakhimpur)");
    expect(upDists).toContain("Prayagraj (Allahabad)");

    expect(resolveStateOwnerDistrict("Uttar Pradesh", "Amethi", "Sultanpur APMC")).toBe("Sultanpur");
    expect(resolveStateOwnerDistrict("Uttar Pradesh", "Shravasti", "Payagpur APMC")).toBe("Bahraich");
    expect(resolveStateOwnerDistrict("Uttar Pradesh", canonicalizeDistrict("Uttar Pradesh", "Badaun"), "Babrala APMC")).toBe("Sambhal");
    expect(resolveStateOwnerDistrict("Uttar Pradesh", "Sambhal", "Muradabad APMC")).toBe("Moradabad");
    expect(canonicalizeMarket("Uttar Pradesh", "Moradabad", "Muradabad APMC")).toBe("Moradabad");
    expect(resolveStateOwnerDistrict("Uttar Pradesh", "Ghaziabad", "Hapur APMC")).toBe("Hapur");
    expect(resolveStateOwnerDistrict("Uttar Pradesh", "Ghaziabad", "Noida APMC")).toBe("Gautam Buddha Nagar (Noida)");
    expect(resolveStateOwnerDistrict("Uttar Pradesh", "Hapur", "Gazipur")).toBe("Ghazipur");
    expect(canonicalizeMarket("Uttar Pradesh", "Ghazipur", "Jamanian")).toBe("Zamania");
    expect(resolveStateOwnerDistrict("Uttar Pradesh", canonicalizeDistrict("Uttar Pradesh", "Prayagraj"), "Ajuha APMC")).toBe("Kaushambi");

    expect(dedupeMarkets("Uttar Pradesh", "Bareilly", ["Anwala", "Bahedi", "Baheri APMC", "Bareilly"])).toEqual([
      "Aonla",
      "Baheri",
      "Bareilly",
    ]);
    expect(dedupeMarkets("Uttar Pradesh", "Budaun", ["Badayoun APMC", "Visoli", "Bisoli APMC", "Babrala"])).toEqual([
      "Bisauli",
      "Budaun",
    ]);
    expect(dedupeMarkets("Uttar Pradesh", "Gonda", ["Karnailganj", "Colonelganj APMC", "Gonda"])).toEqual([
      "Colonelganj",
      "Gonda",
    ]);
    expect(dedupeMarkets("Uttar Pradesh", "Pilibhit", ["Vishalpur", "Bishalpur APMC", "Billsadda"])).toEqual([
      "Bilsanda",
      "Bisalpur",
    ]);
    expect(dedupeMarkets("Uttar Pradesh", "Kanpur Nagar", ["Varipaal", "Baripaal APMC", "Kanpur(Grain) APMC"])).toEqual([
      "Baripal",
      "Kanpur (Grain)",
    ]);
    expect(dedupeMarkets("Uttar Pradesh", "Hapur", ["Hapur", "Gazipur", "Jamanian", "Jangipura", "Yusufpur"])).toEqual([
      "Hapur",
    ]);
    expect(dedupeMarkets("Uttar Pradesh", "Hamirpur", ["Hamirpur", "Hamirpur (Nadaun)", "Raath"])).toEqual([
      "Hamirpur",
      "Raath",
    ]);
    expect(canonicalizeMarket("Uttar Pradesh", "Amethi", "Amethi")).toBe("");
    expect(canonicalizeMarket("Uttar Pradesh", "Bhadohi", "Bhadohi(Sant Ravi Nagar)")).toBe("");
    expect(belongsToStateDistrict("Uttar Pradesh", "Ghaziabad", "Noida")).toBe(false);
    expect(belongsToStateDistrict("Uttar Pradesh", "Gautam Buddha Nagar (Noida)", "Noida")).toBe(true);

    expect(getDataGovDistrictQueries("Uttar Pradesh", "Hapur")).toEqual(["Ghaziabad", "Hapur"]);
    expect(getDataGovDistrictQueries("Uttar Pradesh", "Ghazipur")).toEqual(["Ghazipur", "Hapur"]);
    expect(getDataGovDistrictQueries("Uttar Pradesh", "Moradabad")).toEqual(["Sambhal", "Moradabad"]);
    expect(getDataGovDistrictQueries("Uttar Pradesh", "Sultanpur")).toEqual(["Amethi", "Sultanpur"]);
    expect(getDataGovMarketQuery("Uttar Pradesh", "Moradabad", "Moradabad")).toBe("Muradabad");
    expect(getDataGovMarketQuery("Uttar Pradesh", "Budaun", "Budaun")).toBe("Badayoun");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Uttar Pradesh")).toHaveLength(59);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Sultanpur")).toEqual(["Sultanpur"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Hapur")).toEqual(["Hapur"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Gautam Buddha Nagar (Noida)")).toEqual(["Noida"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Moradabad")).toEqual(["Moradabad"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttar Pradesh", "Kaushambi")).toEqual(["Ajuha", "Bharwari", "Manjhanpur"]);
  });

  test("Uttarakhand catalog cleans 13 districts, Data.gov.in Uttrakhand variants, APMCs, and Kaggle/CSV data", () => {
    const { POPULAR_DISTRICTS } = require("../utils/indiaData");
    const {
      canonicalizeState,
      canonicalizeMarket,
      belongsToStateDistrict,
      dedupeDistricts,
      dedupeMarkets,
      getDataGovStateQueries,
      getDataGovDistrictQueries,
      getDataGovMarketQuery,
      kaggleDistrictsClean,
      kaggleMarketsClean,
    } = require("../utils/catalogNormalizer");

    expect(canonicalizeState("Uttrakhand")).toBe("Uttarakhand");
    expect(canonicalizeState("Uttaranchal")).toBe("Uttarakhand");
    expect(getDataGovStateQueries("Uttarakhand")).toEqual(["Uttrakhand", "Uttarakhand"]);

    const ukDists = dedupeDistricts("Uttarakhand", [
      ...(POPULAR_DISTRICTS["Uttarakhand"] || []),
      "Chamoli (Gopeshwar)",
      "Dehradoon",
      "Hardwar",
      "Nanital",
      "Garhwal (Pauri)",
      "Pauri",
      "Tehri",
      "UdhamSinghNagar",
      "Udhamsinghnagar",
      "U.S. Nagar",
      "Uttar Kashi",
    ]);
    expect(ukDists).toEqual([
      "Almora",
      "Bageshwar",
      "Chamoli",
      "Champawat",
      "Dehradun",
      "Haridwar",
      "Nainital",
      "Pauri Garhwal",
      "Pithoragarh",
      "Rudraprayag",
      "Tehri Garhwal",
      "Udham Singh Nagar",
      "Uttarkashi",
    ]);

    expect(canonicalizeMarket("Uttarakhand", "Chamoli", "Chamoli APMC")).toBe("Chamoli");
    expect(canonicalizeMarket("Uttarakhand", "Dehradun", "Dehradoon APMC")).toBe("Dehradun");
    expect(canonicalizeMarket("Uttarakhand", "Dehradun", "Vikashnagar")).toBe("Vikasnagar");
    expect(canonicalizeMarket("Uttarakhand", "Haridwar", "Bhagwanpur(Naveen Mandi Sthal) APMC")).toBe(
      "Bhagwanpur (Naveen Mandi Sthal)"
    );
    expect(canonicalizeMarket("Uttarakhand", "Haridwar", "Lakshar APMC")).toBe("Laksar");
    expect(canonicalizeMarket("Uttarakhand", "Haridwar", "Manglore")).toBe("Manglaur");
    expect(canonicalizeMarket("Uttarakhand", "Pauri Garhwal", "Kotadwara APMC")).toBe("Kotdwar");
    expect(canonicalizeMarket("Uttarakhand", "Udham Singh Nagar", "Jaspur(UC) APMC")).toBe("Jaspur");
    expect(canonicalizeMarket("Uttarakhand", "Udham Singh Nagar", "Khateema APMC")).toBe("Khatima");
    expect(canonicalizeMarket("Uttarakhand", "Udham Singh Nagar", "Kicchha APMC")).toBe("Kichha");

    expect(canonicalizeMarket("Uttarakhand", "Almora", "Almora")).toBe("");
    expect(canonicalizeMarket("Uttarakhand", "Nainital", "Nanital")).toBe("");
    expect(canonicalizeMarket("Uttarakhand", "Pauri Garhwal", "Garhwal (Pauri)")).toBe("");
    expect(canonicalizeMarket("Uttarakhand", "Udham Singh Nagar", "Udham Singh Nagar")).toBe("");

    expect(dedupeMarkets("Uttarakhand", "Haridwar", ["Roorkee", "Lakshar", "Manglore", "Haridwar Union"])).toEqual([
      "Haridwar Union",
      "Laksar",
      "Manglaur",
      "Roorkee",
    ]);
    expect(belongsToStateDistrict("Uttarakhand", "Nainital", "Jaspur")).toBe(false);
    expect(belongsToStateDistrict("Uttarakhand", "Udham Singh Nagar", "Jaspur(UC)")).toBe(true);

    expect(getDataGovDistrictQueries("Uttarakhand", "Chamoli")).toEqual(["Chamoli (Gopeshwar)", "Chamoli"]);
    expect(getDataGovDistrictQueries("Uttarakhand", "Dehradun")).toEqual(["Dehradoon", "Dehradun"]);
    expect(getDataGovDistrictQueries("Uttarakhand", "Nainital")).toEqual(["Nanital", "Nainital"]);
    expect(getDataGovDistrictQueries("Uttarakhand", "Pauri Garhwal")).toEqual([
      "Garhwal (Pauri)",
      "Pauri Garhwal",
      "Pauri",
    ]);
    expect(getDataGovDistrictQueries("Uttarakhand", "Udham Singh Nagar")).toEqual([
      "UdhamSinghNagar",
      "Udhamsinghnagar",
      "Udham Singh Nagar",
    ]);
    expect(getDataGovMarketQuery("Uttarakhand", "Pauri Garhwal", "Kotdwar")).toBe("Kotadwara");
    expect(getDataGovMarketQuery("Uttarakhand", "Udham Singh Nagar", "Jaspur")).toBe("Jaspur(UC)");
    expect(getDataGovMarketQuery("Uttarakhand", "Udham Singh Nagar", "Khatima")).toBe("Khateema");

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "Uttarakhand")).toEqual(["Champawat"]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "Uttarakhand", "Champawat")).toEqual(["Tanakpur"]);
  });

  test("West Bengal: 23 official districts, Sounth 24 Parganas & Burdwan/Medinipur aliases, split mandis, and genuine Birbhum/Nadia/Purulia vs Puruliya placeholder", () => {
    const { POPULAR_DISTRICTS } = require("../utils/indiaData");
    const {
      canonicalizeState,
      canonicalizeDistrict,
      resolveStateOwnerDistrict,
      canonicalizeMarket,
      belongsToStateDistrict,
      dedupeDistricts,
      dedupeMarkets,
      getDataGovStateQueries,
      getDataGovDistrictQueries,
      getDataGovMarketQuery,
      kaggleDistrictsClean,
      kaggleMarketsClean,
    } = require("../utils/catalogNormalizer");

    expect(canonicalizeState("West Bangal")).toBe("West Bengal");
    expect(getDataGovStateQueries("West Bengal")).toEqual(["West Bengal"]);

    const wbDists = dedupeDistricts("West Bengal", [
      ...(POPULAR_DISTRICTS["West Bengal"] || []),
      "Coochbehar",
      "Koch Bihar",
      "South Dinajpur",
      "Darjiling",
      "Hugli",
      "Hoogly",
      "Haora",
      "Calcutta",
      "Maldah",
      "North Twenty Four Parganas",
      "24 Parganas North",
      "Medinipur(W)",
      "West Midnapore",
      "Burdwan",
      "Bardhaman",
      "Medinipur(E)",
      "East Midnapore",
      "Puruliya",
      "Sounth 24 Parganas",
      "South Twenty Four Parganas",
      "24 Parganas South",
      "North Dinajpur",
    ]);
    expect(wbDists).toEqual([
      "Alipurduar",
      "Bankura",
      "Birbhum",
      "Cooch Behar",
      "Dakshin Dinajpur",
      "Darjeeling",
      "Hooghly",
      "Howrah",
      "Jalpaiguri",
      "Jhargram",
      "Kalimpong",
      "Kolkata",
      "Malda",
      "Murshidabad",
      "Nadia",
      "North 24 Parganas",
      "Paschim Bardhaman",
      "Paschim Medinipur",
      "Purba Bardhaman",
      "Purba Medinipur",
      "Purulia",
      "South 24 Parganas",
      "Uttar Dinajpur",
    ]);

    expect(canonicalizeDistrict("West Bengal", "Sounth 24 Parganas")).toBe("South 24 Parganas");
    expect(canonicalizeDistrict("West Bengal", "Medinipur(E)")).toBe("Purba Medinipur");
    expect(canonicalizeDistrict("West Bengal", "Medinipur(W)")).toBe("Paschim Medinipur");
    expect(canonicalizeDistrict("West Bengal", "Burdwan")).toBe("Purba Bardhaman");
    expect(canonicalizeDistrict("West Bengal", "Puruliya")).toBe("Purulia");

    // Cross-district ownership & trailing-tab repair
    expect(resolveStateOwnerDistrict("West Bengal", "North 24 Parganas", "Diamond Harbour\t")).toBe(
      "South 24 Parganas"
    );
    expect(canonicalizeMarket("West Bengal", "South 24 Parganas", "Diamond Harbour\t")).toBe(
      "Diamond Harbour (South 24-Pgs)"
    );
    expect(resolveStateOwnerDistrict("West Bengal", "Burdwan", "Guskara")).toBe("Purba Bardhaman");
    expect(canonicalizeMarket("West Bengal", "Purba Bardhaman", "Guskara")).toBe("Guskara");
    expect(canonicalizeMarket("West Bengal", "Cooch Behar", "Toofanganj APMC")).toBe("Tufanganj");
    expect(canonicalizeMarket("West Bengal", "Purba Medinipur", "Egra/contai APMC")).toBe("Egra / Contai");
    expect(canonicalizeMarket("West Bengal", "Paschim Medinipur", "Garbeta(Medinipur) APMC")).toBe(
      "Garbeta (Medinipur)"
    );
    expect(canonicalizeMarket("West Bengal", "South 24 Parganas", "Baruipur(Canning) APMC")).toBe(
      "Baruipur (Canning)"
    );
    expect(canonicalizeMarket("West Bengal", "Bankura", "Indus(Bankura Sadar) APMC")).toBe(
      "Indus (Bankura Sadar)"
    );

    // Genuine same-named reporting APMCs vs synthetic placeholders
    expect(canonicalizeMarket("West Bengal", "Alipurduar", "Alipurduar APMC")).toBe("Alipurduar");
    expect(canonicalizeMarket("West Bengal", "Birbhum", "Birbhum APMC")).toBe("Birbhum");
    expect(canonicalizeMarket("West Bengal", "Cooch Behar", "Coochbehar")).toBe("Cooch Behar");
    expect(canonicalizeMarket("West Bengal", "Darjeeling", "Darjeeling APMC")).toBe("Darjeeling");
    expect(canonicalizeMarket("West Bengal", "Jhargram", "Jhargram APMC")).toBe("Jhargram");
    expect(canonicalizeMarket("West Bengal", "Kalimpong", "Kalimpong APMC")).toBe("Kalimpong");
    expect(canonicalizeMarket("West Bengal", "Nadia", "Nadia APMC")).toBe("Nadia");
    expect(canonicalizeMarket("West Bengal", "Purba Bardhaman", "Burdwan APMC")).toBe("Burdwan");
    expect(canonicalizeMarket("West Bengal", "Purulia", "Purulia APMC")).toBe("Purulia");

    expect(canonicalizeMarket("West Bengal", "Bankura", "Bankura")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Hooghly", "Hooghly")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Howrah", "Howrah")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Jalpaiguri", "Jalpaiguri")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Kolkata", "Kolkata")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Murshidabad", "Murshidabad")).toBe("");
    expect(canonicalizeMarket("West Bengal", "North 24 Parganas", "North 24 Parganas")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Paschim Bardhaman", "Paschim Bardhaman")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Paschim Medinipur", "Medinipur(W)")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Purba Bardhaman", "Purba Bardhaman")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Purba Medinipur", "Medinipur(E)")).toBe("");
    expect(canonicalizeMarket("West Bengal", "Purulia", "Puruliya")).toBe("");
    expect(canonicalizeMarket("West Bengal", "South 24 Parganas", "Sounth 24 Parganas")).toBe("");

    expect(
      dedupeMarkets("West Bengal", "Purba Bardhaman", ["Burdwan APMC", "Guskara", "Katwa APMC", "Purba Bardhaman"])
    ).toEqual(["Burdwan", "Guskara", "Katwa"]);
    expect(belongsToStateDistrict("West Bengal", "North 24 Parganas", "Diamond Harbour\t")).toBe(false);
    expect(belongsToStateDistrict("West Bengal", "South 24 Parganas", "Diamond Harbour\t")).toBe(true);
    expect(belongsToStateDistrict("West Bengal", "Paschim Bardhaman", "Guskara")).toBe(false);
    expect(belongsToStateDistrict("West Bengal", "Purba Bardhaman", "Guskara")).toBe(true);

    expect(getDataGovDistrictQueries("West Bengal", "Cooch Behar")).toEqual(["Coochbehar", "Cooch Behar"]);
    expect(getDataGovDistrictQueries("West Bengal", "Paschim Medinipur")).toEqual([
      "Medinipur(W)",
      "Paschim Medinipur",
      "Medinipur",
    ]);
    expect(getDataGovDistrictQueries("West Bengal", "Purba Medinipur")).toEqual([
      "Medinipur(E)",
      "Purba Medinipur",
      "Medinipur",
    ]);
    expect(getDataGovDistrictQueries("West Bengal", "Purba Bardhaman")).toEqual(["Purba Bardhaman", "Burdwan"]);
    expect(getDataGovDistrictQueries("West Bengal", "Purulia")).toEqual(["Puruliya", "Purulia"]);
    expect(getDataGovDistrictQueries("West Bengal", "South 24 Parganas")).toEqual([
      "Sounth 24 Parganas",
      "South 24 Parganas",
    ]);
    expect(getDataGovMarketQuery("West Bengal", "Cooch Behar", "Cooch Behar")).toBe("Coochbehar");
    expect(getDataGovMarketQuery("West Bengal", "Cooch Behar", "Tufanganj")).toBe("Toofanganj");
    expect(getDataGovMarketQuery("West Bengal", "South 24 Parganas", "Diamond Harbour (South 24-Pgs)")).toBe(
      "Diamond Harbour(South 24-pgs)"
    );

    expect(kaggleDistrictsClean(KAGGLE_CATALOG, "West Bengal").length).toBe(13);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "West Bengal", "Bankura")).toEqual([
      "Bankura Sadar",
      "Bishnupur (Bankura)",
      "Indus (Bankura Sadar)",
      "Khatra",
    ]);
    expect(kaggleMarketsClean(KAGGLE_CATALOG, "West Bengal", "Howrah")).toEqual([
      "Ramkrishanpur (Howrah)",
      "Uluberia",
    ]);
  });

  test("All 29 active states, 753 districts, 3592 catalog markets, and Kaggle catalog entries satisfy global canonical invariants", () => {
    const { POPULAR_DISTRICTS } = require("../utils/indiaData");
    const {
      normalizeKey,
      canonicalizeState,
      canonicalizeDistrict,
      resolveStateOwnerDistrict,
      canonicalizeMarket,
      canonicalizeCommodity,
    } = require("../utils/catalogNormalizer");

    expect(ALL_INDIA_STATES).toHaveLength(29);
    expect(ALL_INDIA_STATES).toEqual([...ALL_INDIA_STATES].sort((a, b) => a.localeCompare(b)));
    for (const removed of REMOVED_REGIONS) {
      expect(ALL_INDIA_STATES).not.toContain(removed);
    }

    let distCount = 0;
    for (const state of ALL_INDIA_STATES) {
      expect(canonicalizeState(state)).toBe(state);
      const dists = POPULAR_DISTRICTS[state] || [];
      expect(dists.length).toBeGreaterThan(0);
      expect(dists).toEqual([...dists].sort((a, b) => a.localeCompare(b)));
      const seen = new Set();
      for (const dist of dists) {
        expect(canonicalizeDistrict(state, dist)).toBe(dist);
        const k = normalizeKey(dist);
        expect(seen.has(k)).toBe(false);
        seen.add(k);
        distCount++;
      }
    }
    expect(distCount).toBe(753);

    const kStates = Object.keys(KAGGLE_CATALOG);
    expect(kStates).toHaveLength(25);
    let kMarkets = 0;
    for (const st of kStates) {
      expect(isExcludedState(st)).toBe(false);
      expect(canonicalizeState(st)).toBe(st);
      expect(ALL_INDIA_STATES).toContain(st);
      for (const [dt, mktsObj] of Object.entries(KAGGLE_CATALOG[st] || {})) {
        expect(POPULAR_DISTRICTS[st]).toContain(dt);
        expect(canonicalizeDistrict(st, dt)).toBe(dt);
        for (const [mk, cmds] of Object.entries(mktsObj || {})) {
          kMarkets++;
          expect(resolveStateOwnerDistrict(st, dt, mk)).toBe(dt);
          expect(canonicalizeMarket(st, dt, mk)).toBe(mk);
          for (const cmd of cmds || []) {
            expect(canonicalizeCommodity(cmd)).toBe(cmd);
          }
        }
      }
    }
    expect(kMarkets).toBe(1513);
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

  test("GET /api/prices/catalog/* for Chhattisgarh returns 33 clean districts and deduplicated/split markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Balodabazar",
      "Gariyaband",
      "Janjgir",
      "Koria",
      "Kondagoan",
      "Munguli",
      "Jaspur",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Chhattisgarh")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(33);
    expect(distRes.body.districts).not.toContain("Balodabazar");
    expect(distRes.body.districts).not.toContain("Janjgir");
    expect(distRes.body.districts).not.toContain("Koria");
    expect(distRes.body.districts).toContain("Baloda Bazar");
    expect(distRes.body.districts).toContain("Sakti");
    expect(distRes.body.districts).toContain("Sarangarh-Bilaigarh");
    expect(distRes.body.districts).toContain("Gaurela-Pendra-Marwahi");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Amadula", "Amandula APMC", "Hasoad APMC", "Shakti", "Sakti APMC", "Champa"])
      .mockResolvedValueOnce(["Balrampur", "Bariya", "Kusmee", "Panchpedwa", "Rajpur", "Ramanujganj", "Tulsipur"]);

    const saktiRes = await request(app)
      .get("/api/prices/catalog/markets?state=Chhattisgarh&district=Sakti")
      .set("Authorization", "Bearer token");
    expect(saktiRes.status).toBe(200);
    expect(saktiRes.body.markets).toEqual([
      "Amandula",
      "Baradwar",
      "Chandrapur",
      "Hasaud",
      "Jaijaipur",
      "Kotmi",
      "Sakti",
    ]);
    expect(saktiRes.body.markets).not.toContain("Champa");
    expect(saktiRes.body.markets).not.toContain("Shakti");

    const upBalRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttar%20Pradesh&district=Balrampur")
      .set("Authorization", "Bearer token");
    expect(upBalRes.status).toBe(200);
    expect(upBalRes.body.markets).toEqual(["Balrampur", "Panchpedwa", "Tulsipur", "Utraula"]);
  });

  test("GET /api/prices/catalog/* for Delhi returns 13 clean districts and DAMB/Data.gov.in markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Central",
      "Central North",
      "Delhi",
      "Shahdara",
      "Outer North",
      "Old Delhi",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=NCT%20of%20Delhi")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(13);
    expect(distRes.body.districts).not.toContain("Shahdara");
    expect(distRes.body.districts).not.toContain("Delhi");
    expect(distRes.body.districts).toContain("Central North Delhi");
    expect(distRes.body.districts).toContain("Old Delhi");
    expect(distRes.body.districts).toContain("Outer North Delhi");
    expect(distRes.body.districts).toContain("North East Delhi");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce([
        "Azadpur",
        "Delhi",
        "Fish,Poultry & Egg Market, Gazipur",
        "Flower Market,Gazipur",
        "Shahdara",
      ])
      .mockResolvedValueOnce(["Azadpur", "Delhi", "Keshopur", "Najafgarh", "Narela", "Shahdara"]);

    const eastRes = await request(app)
      .get("/api/prices/catalog/markets?state=Delhi&district=East%20Delhi")
      .set("Authorization", "Bearer token");
    expect(eastRes.status).toBe(200);
    expect(eastRes.body.markets).toEqual([
      "Fish, Poultry & Egg Market (Gazipur)",
      "Flower Market (Gazipur)",
      "Shahdara",
    ]);

    const northRes = await request(app)
      .get("/api/prices/catalog/markets?state=Delhi&district=North%20Delhi")
      .set("Authorization", "Bearer token");
    expect(northRes.status).toBe(200);
    expect(northRes.body.markets).toEqual(["Azadpur"]);
  });

  test("GET /api/prices/catalog/* for Goa returns 3 clean districts and GAPLMB/Data.gov.in markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue(["North Goa", "South Goa"]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Goa")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toEqual(["Kushavati", "North Goa", "South Goa"]);

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Canacona", "Curchorem", "Margao", "Ponda"])
      .mockResolvedValueOnce([
        "North Goa",
        "Horticulture Corp,Caranzalem, Panaji",
        "Mapusa",
        "Pernem",
        "Registrar Co Op,Panaji",
        "Sanquelim",
        "Valpol",
      ]);

    const kushavatiRes = await request(app)
      .get("/api/prices/catalog/markets?state=Goa&district=Kushavati")
      .set("Authorization", "Bearer token");
    expect(kushavatiRes.status).toBe(200);
    expect(kushavatiRes.body.markets).toEqual(["Canacona", "Curchorem"]);

    const northGoaRes = await request(app)
      .get("/api/prices/catalog/markets?state=Goa&district=North%20Goa")
      .set("Authorization", "Bearer token");
    expect(northGoaRes.status).toBe(200);
    expect(northGoaRes.body.markets).toEqual([
      "Horticulture Corp (Caranzalem, Panaji)",
      "Mapusa",
      "Pernem",
      "Registrar Co Op (Panaji)",
      "Sanquelim",
      "Valpoi",
    ]);
  });

  test("GET /api/prices/catalog/* for Gujarat returns 34 clean districts and deduplicated/split markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Banaskanth",
      "Chhota Udaipur",
      "Junagarh",
      "Kachchh",
      "Panchmahals",
      "The Dangs",
      "Vadodara(Baroda)",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Gujarat")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(34);
    expect(distRes.body.districts).not.toContain("Banaskanth");
    expect(distRes.body.districts).not.toContain("Chhota Udaipur");
    expect(distRes.body.districts).toContain("Chhota Udepur");
    expect(distRes.body.districts).toContain("Devbhumi Dwarka");
    expect(distRes.body.districts).toContain("Vav-Tharad");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Bhabhar", "Deesa", "Dhanera", "Diyodar", "Lakhani", "Tharad", "Tharad(Rah)", "Vav"])
      .mockResolvedValueOnce(["Bayad", "Bhiloda", "Dhansura", "Himatnagar", "Meghraj", "Modasa", "Modasa(Tintoi)", "Talod"])
      .mockResolvedValueOnce(["Sabarkantha", "Bhiloda", "Dhansura", "Himatnagar", "Idar", "Khedbrahma", "Prantij", "Prantij(Salala)", "Talod", "Vadali"]);

    const vavRes = await request(app)
      .get("/api/prices/catalog/markets?state=Gujarat&district=Vav-Tharad")
      .set("Authorization", "Bearer token");
    expect(vavRes.status).toBe(200);
    expect(vavRes.body.markets).toEqual(["Bhabhar", "Diyodar", "Lakhani", "Tharad", "Tharad (Rah)", "Vav"]);

    const aravalliRes = await request(app)
      .get("/api/prices/catalog/markets?state=Gujarat&district=Aravalli")
      .set("Authorization", "Bearer token");
    expect(aravalliRes.status).toBe(200);
    expect(aravalliRes.body.markets).toEqual(["Bayad", "Bhiloda", "Dhansura", "Meghraj", "Modasa", "Modasa (Tintoi)"]);

    const skRes = await request(app)
      .get("/api/prices/catalog/markets?state=Gujarat&district=Sabarkantha")
      .set("Authorization", "Bearer token");
    expect(skRes.status).toBe(200);
    expect(skRes.body.markets).toEqual(["Himatnagar", "Idar", "Khedbrahma", "Prantij", "Prantij (Salala)", "Talod", "Vadali"]);
  });

  test("GET /api/prices/catalog/* for Haryana returns 23 clean districts and deduplicated/split markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Gurgaon",
      "Hissar",
      "Jhajar",
      "Mahendragarh-Narnaul",
      "Mewat",
      "Sonepat",
      "Yamuna Nagar",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Haryana")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(23);
    expect(distRes.body.districts).not.toContain("Gurgaon");
    expect(distRes.body.districts).not.toContain("Hissar");
    expect(distRes.body.districts).not.toContain("Jhajar");
    expect(distRes.body.districts).not.toContain("Mewat");
    expect(distRes.body.districts).toContain("Charkhi Dadri");
    expect(distRes.body.districts).toContain("Hansi");
    expect(distRes.body.districts).toContain("Hisar");
    expect(distRes.body.districts).toContain("Mahendragarh");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Adampur", "Barwala(Hisar)", "Hansi", "Hissar", "Narnaund", "Uklana"])
      .mockResolvedValueOnce(["Kurukshetra", "Babain", "Iamailabad", "Ladwa", "Pehowa", "Pipli", "Shahabad", "Thanesar"])
      .mockResolvedValueOnce(["Mewat", "FerozpurZirkha(Nagina)", "Nuh", "Punhana", "Tauru"]);

    const hansiRes = await request(app)
      .get("/api/prices/catalog/markets?state=Haryana&district=Hansi")
      .set("Authorization", "Bearer token");
    expect(hansiRes.status).toBe(200);
    expect(hansiRes.body.markets).toEqual(["Hansi", "Narnaund"]);

    const kkrRes = await request(app)
      .get("/api/prices/catalog/markets?state=Haryana&district=Kurukshetra")
      .set("Authorization", "Bearer token");
    expect(kkrRes.status).toBe(200);
    expect(kkrRes.body.markets).toEqual(["Babain", "Ismailabad", "Ladwa", "Pehowa", "Pipli", "Shahabad", "Thanesar"]);

    const nuhRes = await request(app)
      .get("/api/prices/catalog/markets?state=Haryana&district=Nuh")
      .set("Authorization", "Bearer token");
    expect(nuhRes.status).toBe(200);
    expect(nuhRes.body.markets).toEqual(["Ferozepur Jhirka (Nagina)", "Nuh", "Punhana", "Tauru"]);
  });

  test("GET /api/prices/catalog/* for Himachal Pradesh returns 12 clean districts and deduplicated/reassigned markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Sirmore",
      "Simla",
      "Kulu",
      "Lahaul & Spiti",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Himachal%20Pradesh")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(12);
    expect(distRes.body.districts).not.toContain("Sirmore");
    expect(distRes.body.districts).not.toContain("Simla");
    expect(distRes.body.districts).not.toContain("Kulu");
    expect(distRes.body.districts).toContain("Kinnaur");
    expect(distRes.body.districts).toContain("Lahaul and Spiti");
    expect(distRes.body.districts).toContain("Sirmaur");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Bharuasumerpur", "Hamirpur", "Hamirpur(Nadaun)", "Kurara", "Maudaha", "Muskara", "Raath"])
      .mockResolvedValueOnce(["Nahan", "Paonta Sahib", "Sirmour(sarahan)", "Solan(Rajgarh)"])
      .mockResolvedValueOnce(["PMY Kangra", "Kangra(Jassour)", "SMY Baijnath", "SMY Palampur"]);

    const hamRes = await request(app)
      .get("/api/prices/catalog/markets?state=Himachal%20Pradesh&district=Hamirpur")
      .set("Authorization", "Bearer token");
    expect(hamRes.status).toBe(200);
    expect(hamRes.body.markets).toEqual(["Hamirpur", "Nadaun"]);

    const sirmRes = await request(app)
      .get("/api/prices/catalog/markets?state=Himachal%20Pradesh&district=Sirmaur")
      .set("Authorization", "Bearer token");
    expect(sirmRes.status).toBe(200);
    expect(sirmRes.body.markets).toEqual(["Bagthan", "Nahan", "Paonta Sahib", "Rajgarh", "Sarahan"]);

    const kangraRes = await request(app)
      .get("/api/prices/catalog/markets?state=Himachal%20Pradesh&district=Kangra")
      .set("Authorization", "Bearer token");
    expect(kangraRes.status).toBe(200);
    expect(kangraRes.body.markets).toEqual([
      "Baijnath",
      "Dharamshala",
      "Jaisinghpur",
      "Jassur",
      "Kangra",
      "Nagrota Bagwan",
      "Palampur",
    ]);
  });

  test("GET /api/prices/catalog/* for Jharkhand returns 24 clean districts and split/deduplicated markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Deogarh",
      "Sahebgang",
      "Saraikela(Kharsanwa)",
      "West Singbhum",
      "Palamau",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Jharkhand")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(24);
    expect(distRes.body.districts).not.toContain("Deogarh");
    expect(distRes.body.districts).not.toContain("Sahebganj");
    expect(distRes.body.districts).not.toContain("Sahebgang");
    expect(distRes.body.districts).not.toContain("Saraikela(Kharsanwa)");
    expect(distRes.body.districts).not.toContain("West Singbhum");
    expect(distRes.body.districts).toContain("Deoghar");
    expect(distRes.body.districts).toContain("Sahibganj");
    expect(distRes.body.districts).toContain("Seraikela Kharsawan");
    expect(distRes.body.districts).toContain("West Singhbhum");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Gadhwah", "Garhwa"])
      .mockResolvedValueOnce(["Khunti", "Pandara", "Ranchi"])
      .mockResolvedValueOnce(["Khunti", "Pandara", "Ranchi"]);

    const garhwaRes = await request(app)
      .get("/api/prices/catalog/markets?state=Jharkhand&district=Garhwa")
      .set("Authorization", "Bearer token");
    expect(garhwaRes.status).toBe(200);
    expect(garhwaRes.body.markets).toEqual(["Garhwa"]);

    const ranchiRes = await request(app)
      .get("/api/prices/catalog/markets?state=Jharkhand&district=Ranchi")
      .set("Authorization", "Bearer token");
    expect(ranchiRes.status).toBe(200);
    expect(ranchiRes.body.markets).toEqual(["Pandara", "Ranchi"]);

    const khuntiRes = await request(app)
      .get("/api/prices/catalog/markets?state=Jharkhand&district=Khunti")
      .set("Authorization", "Bearer token");
    expect(khuntiRes.status).toBe(200);
    expect(khuntiRes.body.markets).toEqual(["Khunti"]);
  });

  test("GET /api/prices/catalog/* for Karnataka returns 31 clean districts and split/deduplicated markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Bellary",
      "Belgaum",
      "Bangalore",
      "Ramanagara",
      "Kalburgi",
      "Mangalore(Dakshin Kannad)",
      "Karwar(Uttar Kannad)",
      "Madikeri(Kodagu)",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Karnataka")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(31);
    expect(distRes.body.districts).not.toContain("Ramanagara");
    expect(distRes.body.districts).not.toContain("Bellary");
    expect(distRes.body.districts).not.toContain("Kalburgi");
    expect(distRes.body.districts).toContain("Bengaluru South");
    expect(distRes.body.districts).toContain("Vijayanagara");
    expect(distRes.body.districts).toContain("Dakshina Kannada");
    expect(distRes.body.districts).toContain("Uttara Kannada");
    expect(distRes.body.districts).toContain("Kodagu");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Bellary", "Hospet", "Kottur", "Sandur APMC", "Sirguppa"])
      .mockResolvedValueOnce(["Bagepalli", "Chickkaballapura", "Chintamani", "Gowribidanoor", "Kolar", "Malur"])
      .mockResolvedValueOnce(["APMC THIRTHAHALLI", "Shimoga", "Shimogga(Theertahalli)"]);

    const ballariRes = await request(app)
      .get("/api/prices/catalog/markets?state=Karnataka&district=Ballari")
      .set("Authorization", "Bearer token");
    expect(ballariRes.status).toBe(200);
    expect(ballariRes.body.markets).toEqual(["Ballari", "Sandur", "Siruguppa"]);

    const cbRes = await request(app)
      .get("/api/prices/catalog/markets?state=Karnataka&district=Chikkaballapur")
      .set("Authorization", "Bearer token");
    expect(cbRes.status).toBe(200);
    expect(cbRes.body.markets).toEqual(["Bagepalli", "Chikkaballapur", "Chintamani", "Gauribidanur"]);

    const smgRes = await request(app)
      .get("/api/prices/catalog/markets?state=Karnataka&district=Shivamogga")
      .set("Authorization", "Bearer token");
    expect(smgRes.status).toBe(200);
    expect(smgRes.body.markets).toEqual(["Bhadravathi", "Hosanagar", "Sagara", "Shikaripura", "Shivamogga", "Soraba", "Thirthahalli"]);
  });

  test("GET /api/prices/catalog/* for Kerala returns 14 clean districts and deduplicated/cleaned markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Kasargod",
      "Kozhikode(Calicut)",
      "Palakad",
      "Thirssur",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Kerala")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(14);
    expect(distRes.body.districts).not.toContain("Kasargod");
    expect(distRes.body.districts).not.toContain("Kozhikode(Calicut)");
    expect(distRes.body.districts).not.toContain("Palakad");
    expect(distRes.body.districts).not.toContain("Thirssur");
    expect(distRes.body.districts).toContain("Kasaragod");
    expect(distRes.body.districts).toContain("Kozhikode");
    expect(distRes.body.districts).toContain("Palakkad");
    expect(distRes.body.districts).toContain("Thrissur");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Thiruvananthapuram", "Anyara(EEC)", "Balarampuram", "Chala", "Neyyatinkara"])
      .mockResolvedValueOnce(["Kallachi", "Quilandy", "Vengeri(Kozhikode)"])
      .mockResolvedValueOnce(["Irinjalakkuda", "Kodumgalloor", "Wadakkanchery"]);

    const tvmRes = await request(app)
      .get("/api/prices/catalog/markets?state=Kerala&district=Thiruvananthapuram")
      .set("Authorization", "Bearer token");
    expect(tvmRes.status).toBe(200);
    expect(tvmRes.body.markets).toContain("Anayara (EEC)");
    expect(tvmRes.body.markets).toContain("Balaramapuram");
    expect(tvmRes.body.markets).toContain("Chalai");
    expect(tvmRes.body.markets).toContain("Neyyattinkara");
    expect(tvmRes.body.markets).not.toContain("Thiruvananthapuram");

    const kzdRes = await request(app)
      .get("/api/prices/catalog/markets?state=Kerala&district=Kozhikode")
      .set("Authorization", "Bearer token");
    expect(kzdRes.status).toBe(200);
    expect(kzdRes.body.markets).toContain("Koyilandy");
    expect(kzdRes.body.markets).toContain("Vengeri (Kozhikode)");

    const tsrRes = await request(app)
      .get("/api/prices/catalog/markets?state=Kerala&district=Thrissur")
      .set("Authorization", "Bearer token");
    expect(tsrRes.status).toBe(200);
    expect(tsrRes.body.markets).toContain("Irinjalakuda");
    expect(tsrRes.body.markets).toContain("Kodungallur");
  });

  test("GET /api/prices/catalog/* for Madhya Pradesh returns 55 clean districts and split/deduplicated markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Anupur",
      "Badwani",
      "Hoshangabad",
      "Hoshangabad (Narmadapuram)",
      "Nagda",
      "Singroli",
      "Umariya",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Madhya%20Pradesh")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(55);
    expect(distRes.body.districts).not.toContain("Nagda");
    expect(distRes.body.districts).not.toContain("Anupur");
    expect(distRes.body.districts).not.toContain("Badwani");
    expect(distRes.body.districts).not.toContain("Hoshangabad");
    expect(distRes.body.districts).not.toContain("Singroli");
    expect(distRes.body.districts).toContain("Agar Malwa");
    expect(distRes.body.districts).toContain("Maihar");
    expect(distRes.body.districts).toContain("Mauganj");
    expect(distRes.body.districts).toContain("Narmadapuram");
    expect(distRes.body.districts).toContain("Pandhurna");
    expect(distRes.body.districts).toContain("Singrauli");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Amarpatan", "Mehar", "Maihar(F&V) APMC", "Nagod", "Ramnagar", "Satna"])
      .mockResolvedValueOnce(["Agar", "Akodiya", "Badod", "Nalkehda", "Shajapur", "Susner"])
      .mockResolvedValueOnce(["Singroli", "Singroli(F&V)"]);

    const maiharRes = await request(app)
      .get("/api/prices/catalog/markets?state=Madhya%20Pradesh&district=Maihar")
      .set("Authorization", "Bearer token");
    expect(maiharRes.status).toBe(200);
    expect(maiharRes.body.markets).toEqual(["Amarpatan", "Maihar", "Maihar (F&V)", "Ramnagar"]);

    const agarRes = await request(app)
      .get("/api/prices/catalog/markets?state=Madhya%20Pradesh&district=Agar%20Malwa")
      .set("Authorization", "Bearer token");
    expect(agarRes.status).toBe(200);
    expect(agarRes.body.markets).toEqual(["Agar", "Agar (F&V)", "Badod", "Nalkheda", "Nalkheda (F&V)", "Soyatkalan", "Soyatkalan (F&V)", "Susner"]);

    const singrauliRes = await request(app)
      .get("/api/prices/catalog/markets?state=Madhya%20Pradesh&district=Singrauli")
      .set("Authorization", "Bearer token");
    expect(singrauliRes.status).toBe(200);
    expect(singrauliRes.body.markets).toEqual(["Deosar", "Singrauli", "Singrauli (F&V)"]);
  });

  test("GET /api/prices/catalog/* for Maharashtra returns 36 clean districts and split/deduplicated markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Ahmednagar",
      "Amarawati",
      "Chattrapati Sambhajinagar",
      "Dharashiv(Usmanabad)",
      "Gondiya",
      "Jalana",
      "Mumbai",
      "Murum",
      "Sholapur",
      "Vashim",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Maharashtra")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(36);
    expect(distRes.body.districts).not.toContain("Ahmednagar");
    expect(distRes.body.districts).not.toContain("Murum");
    expect(distRes.body.districts).not.toContain("Amarawati");
    expect(distRes.body.districts).not.toContain("Chattrapati Sambhajinagar");
    expect(distRes.body.districts).not.toContain("Dharashiv(Usmanabad)");
    expect(distRes.body.districts).toContain("Ahilyanagar");
    expect(distRes.body.districts).toContain("Chhatrapati Sambhajinagar");
    expect(distRes.body.districts).toContain("Dharashiv");
    expect(distRes.body.districts).toContain("Palghar");
    expect(distRes.body.districts).toContain("Washim");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["APMC  VASAI", "APMC Palghar ", "Kalyan APMC", "Murbad APMC"])
      .mockResolvedValueOnce(["Ratnagiri", "Ratnagiri (Nachane)", "APMC Ratnagiri (Nachane)"])
      .mockResolvedValueOnce(["Thane", "Bhivandi", "Kalyan APMC", "Palghar", "Vasai"]);

    const palgharRes = await request(app)
      .get("/api/prices/catalog/markets?state=Maharashtra&district=Palghar")
      .set("Authorization", "Bearer token");
    expect(palgharRes.status).toBe(200);
    expect(palgharRes.body.markets).toEqual(["Dahanu", "Palghar", "Vasai"]);

    const ratnagiriRes = await request(app)
      .get("/api/prices/catalog/markets?state=Maharashtra&district=Ratnagiri")
      .set("Authorization", "Bearer token");
    expect(ratnagiriRes.status).toBe(200);
    expect(ratnagiriRes.body.markets).toEqual(["Ratnagiri (Nachane)"]);

    const thaneRes = await request(app)
      .get("/api/prices/catalog/markets?state=Maharashtra&district=Thane")
      .set("Authorization", "Bearer token");
    expect(thaneRes.status).toBe(200);
    expect(thaneRes.body.markets).toEqual(["Bhiwandi", "Kalyan", "Kalyan (Cattle Market)", "Murbad", "Shahapur", "Ulhasnagar"]);
  });

  test("GET /api/prices/catalog/* for Manipur returns 16 clean districts and deduplicated APMC markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Bishnupur",
      "Bishenpur",
      "Imphal East",
      "Imphal West",
      "Kakching",
      "Thoubal",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Manipur")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(16);
    expect(distRes.body.districts).not.toContain("Bishenpur");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Bishenpur", "Bishenpur APMC", "Bishnupur"])
      .mockResolvedValueOnce(["Lamlong Bazaar", "Lamlong Bazaar APMC"])
      .mockResolvedValueOnce(["Kakching Market", "Kakching Market APMC"]);

    const bspRes = await request(app)
      .get("/api/prices/catalog/markets?state=Manipur&district=Bishnupur")
      .set("Authorization", "Bearer token");
    expect(bspRes.status).toBe(200);
    expect(bspRes.body.markets).toEqual(["Bishnupur"]);

    const ieRes = await request(app)
      .get("/api/prices/catalog/markets?state=Manipur&district=Imphal%20East")
      .set("Authorization", "Bearer token");
    expect(ieRes.status).toBe(200);
    expect(ieRes.body.markets).toEqual(["Lamlong Bazaar"]);

    const kakRes = await request(app)
      .get("/api/prices/catalog/markets?state=Manipur&district=Kakching")
      .set("Authorization", "Bearer token");
    expect(kakRes.status).toBe(200);
    expect(kakRes.body.markets).toEqual(["Kakching Market"]);
  });

  test("GET /api/prices/catalog/* for Meghalaya returns 12 clean districts and deduplicated APMCs", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "East Khasi Hills",
      "Nongpoh (R-Bhoi)",
      "West Garo Hills",
      "West Jaintia Hills",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Meghalaya")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(12);
    expect(distRes.body.districts).not.toContain("Nongpoh (R-Bhoi)");
    expect(distRes.body.districts).toContain("Ri Bhoi");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Nongpoh (R-Bhoi)", "Nongpoh (R-Bhoi) APMC"])
      .mockResolvedValueOnce(["East Khasi Hills", "Mawiong Regulated Market APMC", "Shillong APMC", "Sohra"])
      .mockResolvedValueOnce(["West Garo Hills", "Dadengiri APMC", "Rongram", "Tura APMC"]);

    const riBhoiRes = await request(app)
      .get("/api/prices/catalog/markets?state=Meghalaya&district=Ri%20Bhoi")
      .set("Authorization", "Bearer token");
    expect(riBhoiRes.status).toBe(200);
    expect(riBhoiRes.body.markets).toEqual(["Nongpoh"]);

    const ekhRes = await request(app)
      .get("/api/prices/catalog/markets?state=Meghalaya&district=East%20Khasi%20Hills")
      .set("Authorization", "Bearer token");
    expect(ekhRes.status).toBe(200);
    expect(ekhRes.body.markets).toEqual(["Mawiong Regulated Market", "Shillong", "Sohra"]);

    const wghRes = await request(app)
      .get("/api/prices/catalog/markets?state=Meghalaya&district=West%20Garo%20Hills")
      .set("Authorization", "Bearer token");
    expect(wghRes.status).toBe(200);
    expect(wghRes.body.markets).toEqual(["Dadengiri", "Rongram", "Tura"]);
  });

  test("GET /api/prices/catalog/* for Mizoram returns 11 clean districts and split/deduplicated markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue(["Aizawl", "Lungli", "Saiha"]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Mizoram")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(11);
    expect(distRes.body.districts).not.toContain("Lungli");
    expect(distRes.body.districts).not.toContain("Saiha");
    expect(distRes.body.districts).toContain("Lunglei");
    expect(distRes.body.districts).toContain("Siaha");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["New Market Aizawl", "Champai APMC", "Champhai"])
      .mockResolvedValueOnce(["Champai APMC", "Champhai"])
      .mockResolvedValueOnce(["Lungli", "Super Market Lungli (Bara Bazar)", "Lunglei Bara Bazar"]);

    const aizRes = await request(app)
      .get("/api/prices/catalog/markets?state=Mizoram&district=Aizawl")
      .set("Authorization", "Bearer token");
    expect(aizRes.status).toBe(200);
    expect(aizRes.body.markets).toEqual(["New Market Aizawl"]);

    const chmRes = await request(app)
      .get("/api/prices/catalog/markets?state=Mizoram&district=Champhai")
      .set("Authorization", "Bearer token");
    expect(chmRes.status).toBe(200);
    expect(chmRes.body.markets).toEqual(["Champhai"]);

    const lngRes = await request(app)
      .get("/api/prices/catalog/markets?state=Mizoram&district=Lunglei")
      .set("Authorization", "Bearer token");
    expect(lngRes.status).toBe(200);
    expect(lngRes.body.markets).toEqual(["Lunglei", "Lunglei Bara Bazar"]);
  });

  test("GET /api/prices/catalog/* for Nagaland returns 17 clean districts and split/deduplicated markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Dimapur",
      "Kiphire",
      "Kohima",
      "Niuland",
      "Phek",
      "Tsemenyu",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Nagaland")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(17);
    expect(distRes.body.districts).toContain("Meluri");
    expect(distRes.body.districts).not.toContain("Tsemenyu");
    expect(distRes.body.districts).toContain("Tseminyu");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Dimapur", "Dimapur APMC", "Nuiland"])
      .mockResolvedValueOnce(["Peren", "Tenning", "Tenning APMC"])
      .mockResolvedValueOnce(["Tsemenyu", "Tsemenyu APMC"]);

    const dimRes = await request(app)
      .get("/api/prices/catalog/markets?state=Nagaland&district=Dimapur")
      .set("Authorization", "Bearer token");
    expect(dimRes.status).toBe(200);
    expect(dimRes.body.markets).toEqual(["Dimapur"]);

    const perRes = await request(app)
      .get("/api/prices/catalog/markets?state=Nagaland&district=Peren")
      .set("Authorization", "Bearer token");
    expect(perRes.status).toBe(200);
    expect(perRes.body.markets).toEqual(["Jalukie", "Tening"]);

    const tsmRes = await request(app)
      .get("/api/prices/catalog/markets?state=Nagaland&district=Tseminyu")
      .set("Authorization", "Bearer token");
    expect(tsmRes.status).toBe(200);
    expect(tsmRes.body.markets).toEqual(["Tseminyu"]);
  });

  test("GET /api/prices/catalog/* for Odisha returns 30 clean districts and cross-district/typo normalized markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Angul",
      "Bolangir",
      "Mayurbhanja",
      "Nowarangpur",
      "Sonepur",
      "Sundergarh",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Odisha")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(30);
    expect(distRes.body.districts).not.toContain("Bolangir");
    expect(distRes.body.districts).not.toContain("Mayurbhanja");
    expect(distRes.body.districts).not.toContain("Nowarangpur");
    expect(distRes.body.districts).not.toContain("Sonepur");
    expect(distRes.body.districts).not.toContain("Sundergarh");
    expect(distRes.body.districts).toContain("Balangir");
    expect(distRes.body.districts).toContain("Mayurbhanj");
    expect(distRes.body.districts).toContain("Nabarangpur");
    expect(distRes.body.districts).toContain("Subarnapur");
    expect(distRes.body.districts).toContain("Sundargarh");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Balasore APMC", "Bampada", "Barikpur", "Jaleswar", "Nilagiri"])
      .mockResolvedValueOnce(["Bhadrak", "Chandabali", "Sahidngar", "Sahidngar APMC", "Barikpur APMC"])
      .mockResolvedValueOnce(["Jajpur", "Jajpur APMC", "Jhumpura"])
      .mockResolvedValueOnce(["Athagarh", "Banki", "Kendupatna", "Kendupatna(Niali)", "Rairangpur APMC"]);

    const balRes = await request(app)
      .get("/api/prices/catalog/markets?state=Odisha&district=Balasore")
      .set("Authorization", "Bearer token");
    expect(balRes.status).toBe(200);
    expect(balRes.body.markets).toEqual(["Balasore", "Bampada", "Jaleswar", "Nilagiri"]);

    const bhdRes = await request(app)
      .get("/api/prices/catalog/markets?state=Odisha&district=Bhadrak")
      .set("Authorization", "Bearer token");
    expect(bhdRes.status).toBe(200);
    expect(bhdRes.body.markets).toEqual(["Barikpur", "Bhadrak", "Chandabali", "Sahidnagar"]);

    const jajRes = await request(app)
      .get("/api/prices/catalog/markets?state=Odisha&district=Jajpur")
      .set("Authorization", "Bearer token");
    expect(jajRes.status).toBe(200);
    expect(jajRes.body.markets).toEqual(["Jajpur"]);

    const cutRes = await request(app)
      .get("/api/prices/catalog/markets?state=Odisha&district=Cuttack")
      .set("Authorization", "Bearer token");
    expect(cutRes.status).toBe(200);
    expect(cutRes.body.markets).toEqual(["Athagarh", "Banki", "Kendupatna", "Kendupatna (Niali)", "Narasinghpur"]);
  });

  test("GET /api/prices/catalog/* for Punjab returns 23 clean districts and Malerkotla/Sangrur/typo normalized markets", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Amritsar",
      "Bhatinda",
      "Fatehgarh",
      "Ferozpur",
      "kapurthala",
      "Mohali",
      "Ropar (Rupnagar)",
      "Sangrur",
      "Tarntaran",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Punjab")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(23);
    expect(distRes.body.districts).toContain("Malerkotla");
    expect(distRes.body.districts).not.toContain("Bhatinda");
    expect(distRes.body.districts).not.toContain("Fatehgarh");
    expect(distRes.body.districts).not.toContain("Ferozpur");
    expect(distRes.body.districts).not.toContain("Ropar (Rupnagar)");
    expect(distRes.body.districts).not.toContain("Tarntaran");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Ahmedgarh APMC", "Malerkotla APMC"])
      .mockResolvedValueOnce(["Ahmedgarh", "Amargarh", "Malerkotla", "Dhuri", "Sangrur", "Cheema (Lonogal) APMC"])
      .mockResolvedValueOnce(["Ropar APMC", "Morinda APMC", "Anandpur Sahib", "Chamkaur Sahib"])
      .mockResolvedValueOnce(["Khadur Sahib(Fetehabad) APMC", "Tarantaran APMC", "Patti APMC"]);

    const malRes = await request(app)
      .get("/api/prices/catalog/markets?state=Punjab&district=Malerkotla")
      .set("Authorization", "Bearer token");
    expect(malRes.status).toBe(200);
    expect(malRes.body.markets).toEqual(["Ahmedgarh", "Amargarh", "Malerkotla", "Sandaur"]);

    const sanRes = await request(app)
      .get("/api/prices/catalog/markets?state=Punjab&district=Sangrur")
      .set("Authorization", "Bearer token");
    expect(sanRes.status).toBe(200);
    expect(sanRes.body.markets).not.toContain("Ahmedgarh");
    expect(sanRes.body.markets).not.toContain("Malerkotla");
    expect(sanRes.body.markets).toContain("Cheema (Longowal)");
    expect(sanRes.body.markets).toContain("Sangrur");

    const rupRes = await request(app)
      .get("/api/prices/catalog/markets?state=Punjab&district=Rupnagar")
      .set("Authorization", "Bearer token");
    expect(rupRes.status).toBe(200);
    expect(rupRes.body.markets).toEqual(["Anandpur Sahib", "Chamkaur Sahib", "Morinda", "Rupnagar"]);

    const ttRes = await request(app)
      .get("/api/prices/catalog/markets?state=Punjab&district=Tarn%20Taran")
      .set("Authorization", "Bearer token");
    expect(ttRes.status).toBe(200);
    expect(ttRes.body.markets).toContain("Khadur Sahib (Fatehabad)");
    expect(ttRes.body.markets).toContain("Tarn Taran");
  });

  test("GET /api/prices/catalog/* for Rajasthan returns 41 clean districts and cross-district/typo normalized APMCs", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Ajmer",
      "Deedwana Kuchaman",
      "Ganganagar",
      "Jhunjunu",
      " Jhunjhunu",
      "Kekri",
      "Khairthal Tijara",
      "Kotputli- Behror",
      "Neem Ka Thana",
      "Rajasamand",
      "Sanchore",
      "Swai Madhopur",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Rajasthan")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(41);
    expect(distRes.body.districts).toContain("Balotra");
    expect(distRes.body.districts).toContain("Didwana-Kuchaman");
    expect(distRes.body.districts).toContain("Salumbar");
    expect(distRes.body.districts).not.toContain("Kekri");
    expect(distRes.body.districts).not.toContain("Neem Ka Thana");
    expect(distRes.body.districts).not.toContain("Sanchore");
    expect(distRes.body.districts).not.toContain("Jhunjunu");
    expect(distRes.body.districts).not.toContain("Rajasamand");
    expect(distRes.body.districts).not.toContain("Swai Madhopur");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce([
        "Ajmer",
        "Ajmer(F&V) APMC",
        "Beawar APMC",
        "Gulabpura APMC",
        "Kekri APMC",
        "Madanganj Kishangarh APMC",
        "Vijaynagar",
      ])
      .mockResolvedValueOnce(["Beawar APMC", "Bijaynagar APMC", "Jaitaran APMC"])
      .mockResolvedValueOnce(["Chirawa APMC", "Jhunjhunu", "Nawalgarh APMC", "Surajgarh APMC"])
      .mockResolvedValueOnce(["Fatehpur", "Neem Ka Thana", "Palsana", "Sikar", "Sri Madhopur", "Surajgarh APMC"]);

    const ajmerRes = await request(app)
      .get("/api/prices/catalog/markets?state=Rajasthan&district=Ajmer")
      .set("Authorization", "Bearer token");
    expect(ajmerRes.status).toBe(200);
    expect(ajmerRes.body.markets).toEqual(["Ajmer (F&V)", "Ajmer (Grain)", "Kekri", "Madanganj Kishangarh"]);

    const beawarRes = await request(app)
      .get("/api/prices/catalog/markets?state=Rajasthan&district=Beawar")
      .set("Authorization", "Bearer token");
    expect(beawarRes.status).toBe(200);
    expect(beawarRes.body.markets).toEqual(["Beawar", "Bijainagar", "Jaitaran"]);

    const jhjRes = await request(app)
      .get("/api/prices/catalog/markets?state=Rajasthan&district=Jhunjhunu")
      .set("Authorization", "Bearer token");
    expect(jhjRes.status).toBe(200);
    expect(jhjRes.body.markets).toContain("Surajgarh");

    const sikarRes = await request(app)
      .get("/api/prices/catalog/markets?state=Rajasthan&district=Sikar")
      .set("Authorization", "Bearer token");
    expect(sikarRes.status).toBe(200);
    expect(sikarRes.body.markets).not.toContain("Surajgarh");
    expect(sikarRes.body.markets).toContain("Neem Ka Thana");
    expect(sikarRes.body.markets).toContain("Sri Madhopur");
  });

  test("GET /api/prices/catalog/* for Sikkim returns 6 sorted districts, Pakyong/Rangpo split, and Gyalshing/Namchi APMCs", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "East",
      "South Sikkim (Namchi)",
      "West Sikkim (Gyalsing)",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Sikkim")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toEqual(["Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"]);

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["East", "Gangtok", "Rangpo"])
      .mockResolvedValueOnce(["Rangpo", "Pakyong"])
      .mockResolvedValueOnce(["West Sikkim (Gyalsing)", "Gyalsing", "Geyzing"])
      .mockResolvedValueOnce(["South Sikkim (Namchi)", "Melli", "Namchi"]);

    const gtkRes = await request(app)
      .get("/api/prices/catalog/markets?state=Sikkim&district=Gangtok")
      .set("Authorization", "Bearer token");
    expect(gtkRes.status).toBe(200);
    expect(gtkRes.body.markets).toEqual(["Gangtok"]);

    const pakRes = await request(app)
      .get("/api/prices/catalog/markets?state=Sikkim&district=Pakyong")
      .set("Authorization", "Bearer token");
    expect(pakRes.status).toBe(200);
    expect(pakRes.body.markets).toEqual(["Rangpo"]);

    const gylRes = await request(app)
      .get("/api/prices/catalog/markets?state=Sikkim&district=Gyalshing")
      .set("Authorization", "Bearer token");
    expect(gylRes.status).toBe(200);
    expect(gylRes.body.markets).toEqual(["Gyalshing"]);

    const namRes = await request(app)
      .get("/api/prices/catalog/markets?state=Sikkim&district=Namchi")
      .set("Authorization", "Bearer token");
    expect(namRes.status).toBe(200);
    expect(namRes.body.markets).toEqual(["Melli", "Namchi"]);
  });

  test("GET /api/prices/catalog/* for Tamil Nadu returns 38 districts and splits/deduplicates APMCs", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Chengalpet",
      "Kancheepuram",
      "Nagercoil (Kannyiakumari)",
      "The Nilgiris",
      "Thiruchirappalli",
      "Tuticorin",
      "Villupuram",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Tamil%20Nadu")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(38);
    expect(distRes.body.districts).toContain("Chengalpattu");
    expect(distRes.body.districts).toContain("Kallakurichi");
    expect(distRes.body.districts).toContain("Mayiladuthurai");
    expect(distRes.body.districts).toContain("Ranipet");
    expect(distRes.body.districts).toContain("Tenkasi");
    expect(distRes.body.districts).toContain("Tirupathur");
    expect(distRes.body.districts).toContain("Tiruppur");
    expect(distRes.body.districts).not.toContain("Chengalpet");
    expect(distRes.body.districts).not.toContain("The Nilgiris");
    expect(distRes.body.districts).not.toContain("Tuticorin");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Nilgiris", "The Nilgiris", "Coonoor(Uzhavar Sandhai )", "Kothagiri RM"])
      .mockResolvedValueOnce(["Ranipet", "Arcot", "Ranipettai(Uzhavar Sandhai )"])
      .mockResolvedValueOnce(["Vellore", "Arcot", "Arkonam", "Gudiyatham RM", "Katpadi(Uzhavar Santhai)", "Vaniyambadi"])
      .mockResolvedValueOnce(["Thirupathur RM", "Ambur RM", "Vaniyambadi RM", "Tirupatthur(Uzhavar Sandhai )"]);

    const nilRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tamil%20Nadu&district=Nilgiris")
      .set("Authorization", "Bearer token");
    expect(nilRes.status).toBe(200);
    expect(nilRes.body.markets).not.toContain("Nilgiris");
    expect(nilRes.body.markets).not.toContain("The Nilgiris");
    expect(nilRes.body.markets).toContain("Coonoor (Uzhavar Sandhai)");
    expect(nilRes.body.markets).toContain("Kotagiri");

    const rnpRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tamil%20Nadu&district=Ranipet")
      .set("Authorization", "Bearer token");
    expect(rnpRes.status).toBe(200);
    expect(rnpRes.body.markets).not.toContain("Ranipet");
    expect(rnpRes.body.markets).toContain("Arakkonam");
    expect(rnpRes.body.markets).toContain("Arcot");
    expect(rnpRes.body.markets).toContain("Ranipet (Uzhavar Sandhai)");

    const velRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tamil%20Nadu&district=Vellore")
      .set("Authorization", "Bearer token");
    expect(velRes.status).toBe(200);
    expect(velRes.body.markets).not.toContain("Arcot");
    expect(velRes.body.markets).not.toContain("Vaniyambadi");
    expect(velRes.body.markets).toContain("Gudiyatham");
    expect(velRes.body.markets).toContain("Katpadi (Uzhavar Sandhai)");

    const tptRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tamil%20Nadu&district=Tirupathur")
      .set("Authorization", "Bearer token");
    expect(tptRes.status).toBe(200);
    expect(tptRes.body.markets).not.toContain("Tiruppathur (Uzhavar Sandhai)");
    expect(tptRes.body.markets).toEqual([
      "Ambur",
      "Natrampalli (Uzhavar Sandhai)",
      "Tirupathur",
      "Vaniyambadi",
      "Vaniyambadi (Uzhavar Sandhai)",
    ]);
  });

  test("GET /api/prices/catalog/* and options/* for Telangana resolve 33 districts, splits, and legacy AP MarketPrice rows", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Hanumakonda",
      "Hyderabad",
      "Jagityal",
      "Mahbubnagar",
      "Rajanna Siricilla",
      "Rangareddy",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Telangana")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(33);
    expect(distRes.body.districts).toContain("Hanamkonda");
    expect(distRes.body.districts).toContain("Kumuram Bheem Asifabad");
    expect(distRes.body.districts).not.toContain("Hanumakonda");
    expect(distRes.body.districts).not.toContain("Mahbubnagar");
    expect(distRes.body.districts).not.toContain("Rajanna Siricilla");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Hyderabad", "Hyderabad (F&V)", "Bowenpally", "Mahboob Manison", "Alwal,RBZ", "L B Nagar"])
      .mockResolvedValueOnce(["Alwal,RBZ", "Kukatpally,RBZ ", "Medchal"])
      .mockResolvedValueOnce(["Ranga Reddy", "Chevella", "Ibrahimputnam APMC", "L B Nagar", "Tanduru"])
      .mockResolvedValueOnce(["Karimnagar", "Husnabad", "Ibrahimpatnam", "Jammikunta", "Metpally"]);

    const hydRes = await request(app)
      .get("/api/prices/catalog/markets?state=Telangana&district=Hyderabad")
      .set("Authorization", "Bearer token");
    expect(hydRes.status).toBe(200);
    expect(hydRes.body.markets).not.toContain("Hyderabad");
    expect(hydRes.body.markets).not.toContain("Alwal (Rythu Bazar)");
    expect(hydRes.body.markets).not.toContain("L.B. Nagar");
    expect(hydRes.body.markets).toContain("Hyderabad (F&V)");
    expect(hydRes.body.markets).toContain("Mahboob Mansion");

    const mmRes = await request(app)
      .get("/api/prices/catalog/markets?state=Telangana&district=Medchal%20Malkajgiri")
      .set("Authorization", "Bearer token");
    expect(mmRes.status).toBe(200);
    expect(mmRes.body.markets).toEqual([
      "Alwal (Rythu Bazar)",
      "Kukatpally (Rythu Bazar)",
      "Medchal",
      "Qutubullahpur (Rythu Bazar)",
    ]);

    const rrRes = await request(app)
      .get("/api/prices/catalog/markets?state=Telangana&district=Ranga%20Reddy")
      .set("Authorization", "Bearer token");
    expect(rrRes.status).toBe(200);
    expect(rrRes.body.markets).not.toContain("Ranga Reddy");
    expect(rrRes.body.markets).not.toContain("Tandur");
    expect(rrRes.body.markets).toContain("Ibrahimpatnam");
    expect(rrRes.body.markets).toContain("L.B. Nagar");

    const karRes = await request(app)
      .get("/api/prices/catalog/markets?state=Telangana&district=Karimnagar")
      .set("Authorization", "Bearer token");
    expect(karRes.status).toBe(200);
    expect(karRes.body.markets).not.toContain("Ibrahimpatnam");
    expect(karRes.body.markets).not.toContain("Husnabad");
    expect(karRes.body.markets).toContain("Karimnagar");

    MarketPrice.distinct = jest.fn().mockResolvedValueOnce(["Hanmarkonda(rythu Bazar)", "Warangal"]);
    const optMktRes = await request(app)
      .get("/api/prices/options/markets?state=Telangana&district=Hanamkonda")
      .set("Authorization", "Bearer token");
    expect(optMktRes.status).toBe(200);
    expect(optMktRes.body.markets).toEqual(["Hanamkonda (Rythu Bazar)"]);
    const mpQueryArg = MarketPrice.distinct.mock.calls[0][1];
    expect(mpQueryArg.$or).toBeDefined();
  });

  test("GET /api/prices/catalog/* and options/* for Tripura resolve 8 districts, splits, and placeholders", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Dhalai",
      "Sipahijala",
      "South District",
      "Unokoti",
      "West District",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Tripura")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toEqual([
      "Dhalai",
      "Gomati",
      "Khowai",
      "North Tripura",
      "Sepahijala",
      "South Tripura",
      "Unakoti",
      "West Tripura",
    ]);

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Unokoti", "Masmara", "Pabiacherra", "Kadamtala"])
      .mockResolvedValueOnce(["Gomati", "Garjee", "Natunbazar", "Silachhari"])
      .mockResolvedValueOnce(["West District", "Champaknagar", "Teliamura", "Jampuijala APMC"]);

    const unaRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tripura&district=Unakoti")
      .set("Authorization", "Bearer token");
    expect(unaRes.status).toBe(200);
    expect(unaRes.body.markets).toEqual(["Machmara", "Pabiacherra APMC", "Panichowki"]);

    const gomRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tripura&district=Gomati")
      .set("Authorization", "Bearer token");
    expect(gomRes.status).toBe(200);
    expect(gomRes.body.markets).toEqual(["Garjee APMC", "Nutanbazar APMC", "Silachhari APMC"]);

    const westRes = await request(app)
      .get("/api/prices/catalog/markets?state=Tripura&district=West%20Tripura")
      .set("Authorization", "Bearer token");
    expect(westRes.status).toBe(200);
    expect(westRes.body.markets).toEqual(["Champaknagar APMC", "Kamalghat", "Mohanpur APMC"]);

    MarketPrice.distinct = jest.fn().mockResolvedValueOnce(["North Tripura", "Kadamtala", "Masmara"]);
    const optMktRes = await request(app)
      .get("/api/prices/options/markets?state=Tripura&district=North%20Tripura")
      .set("Authorization", "Bearer token");
    expect(optMktRes.status).toBe(200);
    expect(optMktRes.body.markets).toEqual(["Kadamtala"]);
  });

  test("GET /api/prices/catalog/* and options/* for Uttar Pradesh resolve 75 districts, swapped Hapur/Ghazipur, and splits", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Ambedkarnagar",
      "Badaun",
      "Bhadohi(Sant Ravi Nagar)",
      "Chitrakut",
      "Farukhabad",
      "Gautam Budh Nagar",
      "Jalaun (Orai)",
      "Kannuj",
      "Pillibhit",
      "Raebarelli",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Uttar%20Pradesh")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toHaveLength(75);
    expect(distRes.body.districts).toContain("Ambedkar Nagar");
    expect(distRes.body.districts).toContain("Bhadohi");
    expect(distRes.body.districts).toContain("Hapur");
    expect(distRes.body.districts).toContain("Moradabad");
    expect(distRes.body.districts).toContain("Sultanpur");
    expect(distRes.body.districts).not.toContain("Ambedkarnagar");
    expect(distRes.body.districts).not.toContain("Bhadohi(Sant Ravi Nagar)");
    expect(distRes.body.districts).not.toContain("Badaun");

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Hapur", "Gazipur", "Jamanian", "Jangipura", "Yusufpur"])
      .mockResolvedValueOnce(["Gazipur", "Jamanian", "Jangipura", "Saidpur APMC", "Yusufpur"])
      .mockResolvedValueOnce(["Muradabad"])
      .mockResolvedValueOnce(["Bhehjoi", "Chandausi", "Muradabad", "Sambhal"]);

    const hapurRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttar%20Pradesh&district=Hapur")
      .set("Authorization", "Bearer token");
    expect(hapurRes.status).toBe(200);
    expect(hapurRes.body.markets).toEqual(["Hapur"]);

    const ghzRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttar%20Pradesh&district=Ghazipur")
      .set("Authorization", "Bearer token");
    expect(ghzRes.status).toBe(200);
    expect(ghzRes.body.markets).toEqual(["Ghazipur", "Jangipur", "Saidpur", "Yusufpur", "Zamania"]);

    const mbdRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttar%20Pradesh&district=Moradabad")
      .set("Authorization", "Bearer token");
    expect(mbdRes.status).toBe(200);
    expect(mbdRes.body.markets).toEqual(["Moradabad"]);

    const smbRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttar%20Pradesh&district=Sambhal")
      .set("Authorization", "Bearer token");
    expect(smbRes.status).toBe(200);
    expect(smbRes.body.markets).toEqual(["Babrala", "Bahjoi", "Chandausi", "Sambhal"]);

    MarketPrice.distinct = jest.fn().mockResolvedValueOnce(["Amethi", "Jafarganj", "Sultanpur"]);
    const optMktRes = await request(app)
      .get("/api/prices/options/markets?state=Uttar%20Pradesh&district=Amethi")
      .set("Authorization", "Bearer token");
    expect(optMktRes.status).toBe(200);
    expect(optMktRes.body.markets).toEqual(["Jafarganj"]);
  });

  test("GET /api/prices/catalog/* and options/* for Uttarakhand resolve 13 districts, variants, and placeholders", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Chamoli (Gopeshwar)",
      "Champawat",
      "Dehradoon",
      "Garhwal (Pauri)",
      "Haridwar",
      "Nanital",
      "UdhamSinghNagar",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=Uttarakhand")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toEqual([
      "Almora",
      "Bageshwar",
      "Chamoli",
      "Champawat",
      "Dehradun",
      "Haridwar",
      "Nainital",
      "Pauri Garhwal",
      "Pithoragarh",
      "Rudraprayag",
      "Tehri Garhwal",
      "Udham Singh Nagar",
      "Uttarkashi",
    ]);

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["Garhwal (Pauri)", "Kotadwara", "Kotdwar"])
      .mockResolvedValueOnce(["Udham Singh Nagar", "Jaspur(UC)", "Khateema", "Kicchha", "Rudrapur"])
      .mockResolvedValueOnce(["Dehradoon", "Rishikesh", "Vikashnagar"]);

    const pauRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttarakhand&district=Pauri%20Garhwal")
      .set("Authorization", "Bearer token");
    expect(pauRes.status).toBe(200);
    expect(pauRes.body.markets).toEqual(["Kotdwar"]);

    const usnRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttarakhand&district=Udham%20Singh%20Nagar")
      .set("Authorization", "Bearer token");
    expect(usnRes.status).toBe(200);
    expect(usnRes.body.markets).toEqual([
      "Bazpur",
      "Gadarpur",
      "Jaspur",
      "Kashipur",
      "Khatima",
      "Kichha",
      "Nanakmatta",
      "Rudrapur",
      "Sitarganj",
    ]);

    const ddnRes = await request(app)
      .get("/api/prices/catalog/markets?state=Uttarakhand&district=Dehradun")
      .set("Authorization", "Bearer token");
    expect(ddnRes.status).toBe(200);
    expect(ddnRes.body.markets).toEqual(["Chakrata", "Dehradun", "Rishikesh", "Vikasnagar"]);

    MarketPrice.distinct = jest.fn().mockResolvedValueOnce(["Champawat", "Tanakpur"]);
    const optMktRes = await request(app)
      .get("/api/prices/options/markets?state=Uttarakhand&district=Champawat")
      .set("Authorization", "Bearer token");
    expect(optMktRes.status).toBe(200);
    expect(optMktRes.body.markets).toEqual(["Tanakpur"]);
  });

  test("GET /api/prices/catalog/* and options/* for West Bengal resolve 23 districts, cross-district splits, and placeholders", async () => {
    MandiCatalog.distinct = jest.fn().mockResolvedValue([
      "Burdwan",
      "Coochbehar",
      "Medinipur(E)",
      "Medinipur(W)",
      "North 24 Parganas",
      "Puruliya",
      "Sounth 24 Parganas",
    ]);

    const distRes = await request(app)
      .get("/api/prices/catalog/districts?state=West%20Bengal")
      .set("Authorization", "Bearer token");

    expect(distRes.status).toBe(200);
    expect(distRes.body.districts).toEqual([
      "Alipurduar",
      "Bankura",
      "Birbhum",
      "Cooch Behar",
      "Dakshin Dinajpur",
      "Darjeeling",
      "Hooghly",
      "Howrah",
      "Jalpaiguri",
      "Jhargram",
      "Kalimpong",
      "Kolkata",
      "Malda",
      "Murshidabad",
      "Nadia",
      "North 24 Parganas",
      "Paschim Bardhaman",
      "Paschim Medinipur",
      "Purba Bardhaman",
      "Purba Medinipur",
      "Purulia",
      "South 24 Parganas",
      "Uttar Dinajpur",
    ]);

    MandiCatalog.distinct = jest
      .fn()
      .mockResolvedValueOnce(["North 24 Parganas", "Diamond Harbour\t", "Barasat", "Habra"])
      .mockResolvedValueOnce(["Sounth 24 Parganas", "Diamond Harbour\t", "Baruipur(Canning)"])
      .mockResolvedValueOnce(["Purba Bardhaman", "Burdwan", "Guskara", "Katwa"]);

    const n24Res = await request(app)
      .get("/api/prices/catalog/markets?state=West%20Bengal&district=North%2024%20Parganas")
      .set("Authorization", "Bearer token");
    expect(n24Res.status).toBe(200);
    expect(n24Res.body.markets).toEqual(["Barasat", "Habra"]);

    const s24Res = await request(app)
      .get("/api/prices/catalog/markets?state=West%20Bengal&district=South%2024%20Parganas")
      .set("Authorization", "Bearer token");
    expect(s24Res.status).toBe(200);
    expect(s24Res.body.markets).toEqual(["Baruipur (Canning)", "Diamond Harbour (South 24-Pgs)"]);

    const pbdRes = await request(app)
      .get("/api/prices/catalog/markets?state=West%20Bengal&district=Purba%20Bardhaman")
      .set("Authorization", "Bearer token");
    expect(pbdRes.status).toBe(200);
    expect(pbdRes.body.markets).toEqual(["Burdwan", "Guskara", "Kalna", "Katwa", "Memari"]);

    MarketPrice.distinct = jest.fn().mockResolvedValueOnce(["Puruliya", "Purulia", "Kasipur"]);
    const optMktRes = await request(app)
      .get("/api/prices/options/markets?state=West%20Bengal&district=Purulia")
      .set("Authorization", "Bearer token");
    expect(optMktRes.status).toBe(200);
    expect(optMktRes.body.markets).toEqual(["Kasipur", "Purulia"]);
  });

  test("GET /api/prices/live normalizes fallback locations/commodities and blocks excluded UTs", async () => {
    const prevKey = process.env.DATA_GOV_API_KEY;
    delete process.env.DATA_GOV_API_KEY;
    try {
      const exclRes = await request(app)
        .get("/api/prices/live?state=Chandigarh&commodity=Tomato")
        .set("Authorization", "Bearer token");
      expect(exclRes.status).toBe(200);
      expect(exclRes.body.prices).toEqual([]);

      const potRes = await request(app)
        .get("/api/prices/live?state=West%20Bangal&commodity=Potato")
        .set("Authorization", "Bearer token");
      expect(potRes.status).toBe(200);
      expect(potRes.body.state).toBe("West Bengal");
      expect(potRes.body.prices.map((p) => `${p.state}|${p.district}|${p.market}`)).toContain(
        "West Bengal|Hooghly|Sheoraphuly"
      );

      const tomRes = await request(app)
        .get("/api/prices/live?state=Karnataka&commodity=Tomato")
        .set("Authorization", "Bearer token");
      expect(tomRes.status).toBe(200);
      expect(tomRes.body.prices.map((p) => `${p.district}|${p.market}`)).toEqual([
        "Bengaluru Urban|Yeshwanthpur",
        "Mysuru|Mysuru (Bandipalya)",
      ]);
    } finally {
      if (prevKey !== undefined) process.env.DATA_GOV_API_KEY = prevKey;
    }
  });

  test("GET /api/prices/market-trends builds valid MongoDB query for Telangana + Hyderabad and rolls AP NTR parent placeholders cleanly", async () => {
    MarketPrice.aggregate = jest
      .fn()
      .mockResolvedValueOnce([
        { commodity: "Tomato", variety: "Local", market: "Hyderabad (F&V)", district: "Hyderabad", maxPrice: 1800 },
      ])
      .mockResolvedValueOnce([
        { commodity: "Tomato", variety: "Local", market: "Hyderabad (F&V)", district: "Hyderabad", minPrice: 1000 },
      ])
      .mockResolvedValueOnce([{ _id: "Tomato", averagePrice: 1400, records: 10 }])
      .mockResolvedValueOnce([{ _id: { market: "Hyderabad (F&V)", district: "Hyderabad", state: "Telangana" }, records: 10 }])
      .mockResolvedValueOnce([
        { state: "Telangana", district: "Hyderabad", commodities: ["Tomato"], markets: ["Hyderabad (F&V)"], avgPrice: 1400 },
      ]);
    MarketPrice.find = jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([
        {
          commodity: "Tomato",
          variety: "Local",
          market: "Hyderabad (F&V)",
          district: "Hyderabad",
          state: "Telangana",
          minPrice: 1000,
          maxPrice: 1800,
          modalPrice: 1400,
        },
      ]),
    });

    const tgHydRes = await request(app)
      .get("/api/prices/market-trends?state=Telangana&district=Hyderabad")
      .set("Authorization", "Bearer token");

    expect(tgHydRes.status).toBe(200);
    expect(tgHydRes.body.success).toBe(true);
    expect(tgHydRes.body.districtStats).toHaveLength(1);
    expect(tgHydRes.body.districtStats[0].district).toBe("Hyderabad");

    // Ensure MongoDB match stage never nests $and inside a field selector like { district: { $and: ... } }
    const aggPipeline = MarketPrice.aggregate.mock.calls[0][0];
    const matchClause = aggPipeline[0].$match;
    const apBranch = matchClause.$or[1];
    expect(Array.isArray(apBranch.$and)).toBe(true);
    expect(apBranch.district).toBeUndefined();

    // Ensure legacy parent placeholder "Krishna" is stripped from Andhra Pradesh|NTR options & districtStats
    MarketPrice.distinct = jest.fn().mockResolvedValueOnce(["Krishna", "Tiruvuru"]);
    const ntrMktRes = await request(app)
      .get("/api/prices/options/markets?state=Andhra%20Pradesh&district=NTR")
      .set("Authorization", "Bearer token");
    expect(ntrMktRes.status).toBe(200);
    expect(ntrMktRes.body.markets).toEqual(["Tiruvuru"]);

    MarketPrice.aggregate = jest
      .fn()
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { state: "Andhra Pradesh", district: "Krishna", commodities: ["Potato"], markets: ["Krishna", "Tiruvuru"], avgPrice: 1500 },
      ]);
    MarketPrice.find = jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    });

    const ntrTrendsRes = await request(app)
      .get("/api/prices/market-trends?state=Andhra%20Pradesh&district=NTR")
      .set("Authorization", "Bearer token");
    expect(ntrTrendsRes.status).toBe(200);
    expect(ntrTrendsRes.body.districtStats).toEqual([
      { _id: "NTR", district: "NTR", cropCount: 1, marketCount: 1, avgPrice: 1500 },
    ]);
  });
});
