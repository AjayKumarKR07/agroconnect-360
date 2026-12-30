// Authoritative West Bengal (23 Official Districts)
// District & Market catalog covering all 2,883,982 Data.gov.in Historical rows
// ("Sounth 24 Parganas" -> South 24 Parganas, "Burdwan" -> Purba Bardhaman,
// "Coochbehar" -> Cooch Behar, "Medinipur(E)" -> Purba Medinipur,
// "Medinipur(W)" -> Paschim Medinipur, "Puruliya" -> Purulia, and
// mis-indexed North 24 Parganas|"Diamond Harbour\t" -> South 24 Parganas),
// Live API, MongoDB MandiCatalog/MarketPrice, WBSAMB RMCs, Kaggle, and CSV datasets.

const normalizeWbKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const WEST_BENGAL_CANONICAL_DISTRICTS = [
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
];

const WEST_BENGAL_DISTRICT_ALIASES = {
  "Cooch Behar": ["Cooch Behar", "Coochbehar", "Koch Bihar"],
  "Dakshin Dinajpur": ["Dakshin Dinajpur", "South Dinajpur"],
  "Darjeeling": ["Darjeeling", "Darjiling"],
  "Hooghly": ["Hooghly", "Hugli", "Hoogly"],
  "Howrah": ["Howrah", "Haora"],
  "Kolkata": ["Kolkata", "Calcutta"],
  "Malda": ["Malda", "Maldah"],
  "North 24 Parganas": [
    "North 24 Parganas",
    "North Twenty Four Parganas",
    "24 Parganas North",
    "Uttar 24 Parganas",
  ],
  "Paschim Bardhaman": ["Paschim Bardhaman", "Paschim Burdwan", "West Bardhaman", "West Burdwan"],
  "Paschim Medinipur": [
    "Paschim Medinipur",
    "Medinipur(W)",
    "Medinipur (W)",
    "Medinipur West",
    "Paschim Midnapore",
    "West Midnapore",
    "West Medinipur",
  ],
  "Purba Bardhaman": [
    "Purba Bardhaman",
    "Purba Burdwan",
    "East Bardhaman",
    "East Burdwan",
    "Burdwan",
    "Bardhaman",
    "Barddhaman",
  ],
  "Purba Medinipur": [
    "Purba Medinipur",
    "Medinipur(E)",
    "Medinipur (E)",
    "Medinipur East",
    "Purba Midnapore",
    "East Midnapore",
    "East Medinipur",
  ],
  "Purulia": ["Purulia", "Puruliya"],
  "South 24 Parganas": [
    "South 24 Parganas",
    "Sounth 24 Parganas",
    "South Twenty Four Parganas",
    "24 Parganas South",
    "Dakshin 24 Parganas",
  ],
  "Uttar Dinajpur": ["Uttar Dinajpur", "North Dinajpur"],
};

const WEST_BENGAL_DATAGOV_DISTRICT_QUERIES = {
  "Cooch Behar": ["Coochbehar", "Cooch Behar"],
  "Paschim Medinipur": ["Medinipur(W)", "Paschim Medinipur", "Medinipur"],
  "Purba Bardhaman": ["Purba Bardhaman", "Burdwan"],
  "Purba Medinipur": ["Medinipur(E)", "Purba Medinipur", "Medinipur"],
  "Purulia": ["Puruliya", "Purulia"],
  "South 24 Parganas": ["Sounth 24 Parganas", "South 24 Parganas"],
};

const WEST_BENGAL_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Diamond Harbour (South 24-Pgs)": ["Sounth 24 Parganas", "North 24 Parganas", "South 24 Parganas"],
  "Guskara": ["Purba Bardhaman", "Burdwan"],
};

const WEST_BENGAL_LEGACY_PARENT_DISTRICTS = {
  "Alipurduar": ["Jalpaiguri"],
  "Jhargram": ["Medinipur(W)", "Paschim Medinipur", "Medinipur"],
  "Kalimpong": ["Darjeeling", "Darjiling"],
  "Paschim Bardhaman": ["Burdwan", "Bardhaman", "Barddhaman"],
  "Paschim Medinipur": ["Medinipur(W)", "Medinipur", "Midnapore"],
  "Purba Bardhaman": ["Burdwan", "Bardhaman", "Barddhaman"],
  "Purba Medinipur": ["Medinipur(E)", "Medinipur", "Midnapore"],
  "South 24 Parganas": ["Sounth 24 Parganas", "North 24 Parganas"],
};

const WEST_BENGAL_MARKET_QUERY_DISTRICTS = {
  "Diamond Harbour (South 24-Pgs)": ["North 24 Parganas", "Sounth 24 Parganas"],
  "Guskara": ["Burdwan"],
};

// Explicit district-level placeholder market keys (district === market CSV seeding artifacts).
// Districts that host genuine same-named APMCs (Alipurduar, Birbhum, Cooch Behar, Darjeeling,
// Jhargram, Kalimpong, Nadia, Purulia [spelled without 'y']) are NOT blocked here.
const WB_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT = new Map([
  ["bankura", new Set(["bankura"])],
  ["dakshindinajpur", new Set(["dakshindinajpur", "southdinajpur"])],
  ["hooghly", new Set(["hooghly", "hugli", "hoogly"])],
  ["howrah", new Set(["howrah", "haora"])],
  ["jalpaiguri", new Set(["jalpaiguri"])],
  ["kolkata", new Set(["kolkata", "calcutta"])],
  ["malda", new Set(["malda", "maldah"])],
  ["murshidabad", new Set(["murshidabad"])],
  ["north24parganas", new Set(["north24parganas", "northtwentyfourparganas", "24parganasnorth", "uttar24parganas"])],
  ["paschimbardhaman", new Set(["paschimbardhaman", "paschimburdwan", "westbardhaman", "westburdwan", "bardhaman", "burdwan"])],
  ["paschimmedinipur", new Set(["paschimmedinipur", "medinipurw", "medinipur", "midnapore", "midnapur", "paschimmidnapore"])],
  ["purbabardhaman", new Set(["purbabardhaman", "purbaburdwan", "eastbardhaman", "eastburdwan", "bardhaman", "barddhaman"])],
  ["purbamedinipur", new Set(["purbamedinipur", "medinipure", "medinipur", "midnapore", "midnapur", "purbamidnapore"])],
  ["purulia", new Set(["puruliya"])],
  ["south24parganas", new Set(["south24parganas", "sounth24parganas", "southtwentyfourparganas", "24parganassouth", "dakshin24parganas"])],
  ["uttardinajpur", new Set(["uttardinajpur", "northdinajpur"])],
]);

/**
 * Verified West Bengal markets across all 23 official districts covering all 2,883,982
 * Data.gov.in Historical rows, Live API, MongoDB MandiCatalog/MarketPrice, and Kaggle/CSV.
 */
const WEST_BENGAL_DISTRICT_MARKETS = {
  "Alipurduar": {
    "Alipurduar": ["Alipurduar", "Alipurduar APMC"],
    "Falakata": ["Falakata", "Falakata APMC"],
  },
  "Bankura": {
    "Bankura Sadar": ["Bankura Sadar", "Bankura Sadar APMC"],
    "Bishnupur (Bankura)": [
      "Bishnupur (Bankura)",
      "Bishnupur(Bankura)",
      "Bishnupur(bankura)",
      "Bishnupur(Bankura) APMC",
    ],
    "Indus (Bankura Sadar)": [
      "Indus (Bankura Sadar)",
      "Indus(Bankura Sadar)",
      "Indus(bankura Sadar)",
      "Indus(Bankura Sadar) APMC",
      "Indus",
    ],
    "Khatra": ["Khatra", "Khatra APMC"],
  },
  "Birbhum": {
    "Birbhum": ["Birbhum", "Birbhum APMC"],
    "Bishnupur": ["Bishnupur", "Bishnupur APMC"],
    "Bolpur": ["Bolpur", "Bolpur APMC"],
    "Rampurhat": ["Rampurhat", "Rampurhat APMC"],
    "Sainthia": ["Sainthia", "Sainthia APMC", "Sainthia(Suri)", "Sainthia (Suri)"],
  },
  "Cooch Behar": {
    "Baxirhat": ["Baxirhat", "Baxirhat APMC"],
    "Cooch Behar": ["Cooch Behar", "Cooch Behar APMC", "Coochbehar", "Coochbehar APMC"],
    "Dinhata": ["Dinhata", "Dinhata APMC"],
    "Haldibari": ["Haldibari", "Haldibari APMC"],
    "Mathabhanga": ["Mathabhanga", "Mathabhanga APMC"],
    "Mekhliganj": ["Mekhliganj", "Mekhliganj APMC"],
    "Pundibari": ["Pundibari", "Pundibari APMC"],
    "Tufanganj": ["Tufanganj", "Tufanganj APMC", "Toofanganj", "Toofanganj APMC"],
  },
  "Dakshin Dinajpur": {
    "Balurghat": ["Balurghat", "Balurghat APMC"],
    "Gangarampur": [
      "Gangarampur",
      "Gangarampur APMC",
      "Gangarampur(Dakshin Dinajpur)",
      "Gangarampur (Dakshin Dinajpur)",
      "Gangarampur(Dakshin Dinajpur) APMC",
    ],
  },
  "Darjeeling": {
    "Darjeeling": ["Darjeeling", "Darjeeling APMC", "Darjiling", "Darjiling APMC"],
    "Karsiyang (Matigara)": [
      "Karsiyang (Matigara)",
      "Karsiyang(Matigara)",
      "Karsiyang(Matigara) APMC",
      "Kurseong",
      "Matigara",
    ],
    "Siliguri": ["Siliguri", "Siliguri APMC"],
  },
  "Hooghly": {
    "Champadanga": ["Champadanga", "Champadanga APMC"],
    "Kalipur": [
      "Kalipur",
      "Kalipur APMC",
      "Kalipur(Arambagh Krishak Bazar)APMC",
      "Kalipur(Arambagh Krishak Bazar)",
      "Kalipur (Arambagh Krishak Bazar)",
      "Kalipur(Champadanga)",
      "Kalipur (Champadanga)",
    ],
    "Pandua": ["Pandua", "Pandua APMC"],
    "Sheoraphuly": ["Sheoraphuly", "Sheoraphuly APMC", "Sheoraphuli"],
  },
  "Howrah": {
    "Nimdhighi Market": ["Nimdhighi Market", "Nimdhighi"],
    "Ramkrishanpur (Howrah)": [
      "Ramkrishanpur (Howrah)",
      "Ramkrishanpur(Howrah)",
      "Ramkrishanpur(howrah)",
      "Ramkrishanpur(Howrah) APMC",
      "Ramkrishnapur (Howrah)",
    ],
    "Uluberia": ["Uluberia", "Uluberia APMC"],
  },
  "Jalpaiguri": {
    "Belacoba": ["Belacoba", "Belacoba APMC"],
    "Dhupguri": ["Dhupguri", "Dhupguri APMC", "Falakata(Dhupguri)", "Falakata (Dhupguri)"],
    "Jalpaiguri Sadar": ["Jalpaiguri Sadar", "Jalpaiguri Sadar APMC"],
    "Moynaguri": ["Moynaguri", "Moynaguri APMC", "Maynaguri"],
  },
  "Jhargram": {
    "Jhargram": ["Jhargram", "Jhargram APMC"],
  },
  "Kalimpong": {
    "Kalimpong": ["Kalimpong", "Kalimpong APMC"],
  },
  "Kolkata": {
    "Bara Bazar (Posta Bazar)": [
      "Bara Bazar (Posta Bazar)",
      "Bara Bazar(Posta Bazar)",
      "Bara Bazar (Posta Bazar) APMC",
    ],
    "Mechua": ["Mechua", "Mechua APMC"],
    "Sealdah Koley Market": ["Sealdah Koley Market", "Sealdah Koley Market APMC"],
  },
  "Malda": {
    "English Bazar": ["English Bazar", "English Bazar APMC"],
    "Gajol": ["Gajol", "Gajol APMC", "Gazole"],
    "Samsi": ["Samsi", "Samsi APMC"],
  },
  "Murshidabad": {
    "Beldanga": ["Beldanga", "Beldanga APMC"],
    "Jangipur": ["Jangipur", "Jangipur APMC"],
    "Jiaganj": ["Jiaganj", "Jiaganj APMC", "Jiaganj(Lalbagh)", "Jiaganj (Lalbagh)"],
    "Kandi": ["Kandi", "Kandi APMC"],
    "Kasimbazar": ["Kasimbazar", "Kasimbazar APMC"],
    "Lalbagh": ["Lalbagh", "Lalbagh APMC"],
  },
  "Nadia": {
    "Bethuadahari": ["Bethuadahari", "Bethuadahari APMC"],
    "Chakdah": ["Chakdah", "Chakdah APMC", "Chakdaha"],
    "Kalyani": ["Kalyani", "Kalyani APMC"],
    "Karimpur": ["Karimpur", "Karimpur APMC"],
    "Nadia": ["Nadia", "Nadia APMC"],
    "Ranaghat": ["Ranaghat", "Ranaghat APMC", "Ranaghat(Kalyani)", "Ranaghat (Kalyani)"],
  },
  "North 24 Parganas": {
    "Barasat": ["Barasat", "Barasat APMC"],
    "Habra": ["Habra", "Habra APMC"],
  },
  "Paschim Bardhaman": {
    "Asansol": ["Asansol", "Asansol APMC"],
    "Durgapur": ["Durgapur", "Durgapur APMC"],
  },
  "Paschim Medinipur": {
    "Garbeta (Medinipur)": [
      "Garbeta (Medinipur)",
      "Garbeta(Medinipur)",
      "Garbeta(Medinipur) APMC",
    ],
    "Ghatal": ["Ghatal", "Ghatal APMC"],
    "Medinipur (West)": ["Medinipur (West)", "Medinipur(West)", "Medinipur(West) APMC"],
    "Midnapore Sadar": ["Midnapore Sadar", "Midnapore Sadar APMC"],
  },
  "Purba Bardhaman": {
    "Burdwan": ["Burdwan", "Burdwan APMC", "Bardhaman"],
    "Guskara": ["Guskara", "Guskara APMC"],
    "Kalna": ["Kalna", "Kalna APMC"],
    "Katwa": ["Katwa", "Katwa APMC"],
    "Memari": ["Memari", "Memari APMC"],
  },
  "Purba Medinipur": {
    "Egra / Contai": ["Egra / Contai", "Egra/contai", "Egra/Contai", "Egra/contai APMC", "Egra"],
    "Kolaghat": ["Kolaghat", "Kolaghat APMC"],
    "Tamluk (Medinipur E)": [
      "Tamluk (Medinipur E)",
      "Tamluk(Medinipur E)",
      "Tamluk (Medinipur E) APMC",
    ],
  },
  "Purulia": {
    "Balarampur": ["Balarampur", "Balarampur APMC"],
    "Kasipur": ["Kasipur", "Kasipur APMC", "Kashipur"],
    "Purulia": ["Purulia", "Purulia APMC"],
  },
  "South 24 Parganas": {
    "Baruipur (Canning)": [
      "Baruipur (Canning)",
      "Baruipur(Canning)",
      "Baruipur(Canning) APMC",
      "Baruipur",
      "Canning",
    ],
    "Diamond Harbour (South 24-Pgs)": [
      "Diamond Harbour (South 24-Pgs)",
      "Diamond Harbour(South 24-pgs)",
      "Diamond Harbour(South 24-pgs) APMC",
      "Diamond Harbour",
      "Diamond Harbour\t",
    ],
  },
  "Uttar Dinajpur": {
    "Islampur": ["Islampur", "Islampur APMC"],
    "Kaliaganj": ["Kaliaganj", "Kaliaganj APMC"],
    "Raiganj": ["Raiganj", "Raiganj APMC", "Raiganj(Kalinganj)", "Raiganj (Kalinganj)", "Raiganj(Kaliaganj)"],
  },
};

const WEST_BENGAL_DATAGOV_MARKET_EXACT = {
  "Baruipur (Canning)": "Baruipur(Canning)",
  "Bishnupur (Bankura)": "Bishnupur(Bankura)",
  "Cooch Behar": "Coochbehar",
  "Diamond Harbour (South 24-Pgs)": "Diamond Harbour(South 24-pgs)",
  "Egra / Contai": "Egra/contai",
  "Gangarampur": "Gangarampur(Dakshin Dinajpur)",
  "Garbeta (Medinipur)": "Garbeta(Medinipur)",
  "Indus (Bankura Sadar)": "Indus(Bankura Sadar)",
  "Karsiyang (Matigara)": "Karsiyang(Matigara)",
  "Medinipur (West)": "Medinipur(West)",
  "Ramkrishanpur (Howrah)": "Ramkrishanpur(Howrah)",
  "Tufanganj": "Toofanganj",
};

const stripWbApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const WB_BY_DISTRICT_KEY = new Map();
const WB_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(WEST_BENGAL_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeWbKey(a);
      const ks = normalizeWbKey(stripWbApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!WB_OWNER_BY_MARKET_KEY.has(kk)) WB_OWNER_BY_MARKET_KEY.set(kk, new Set());
        WB_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  WB_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredWestBengalMarket = (rawMarket, canonDist = "") => {
  const k = normalizeWbKey(rawMarket);
  const ks = normalizeWbKey(stripWbApmc(rawMarket));
  if (!k) return true;
  if (canonDist) {
    const dk = normalizeWbKey(canonDist);
    const blocked = WB_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT.get(dk);
    if (blocked && (blocked.has(k) || blocked.has(ks))) return true;
  }
  return false;
};

const canonicalizeWestBengalMarket = (canonDist, rawMarket) => {
  if (isIgnoredWestBengalMarket(rawMarket, canonDist)) return "";
  const stripped = stripWbApmc(rawMarket);
  const fullKey = normalizeWbKey(rawMarket);
  const strippedKey = normalizeWbKey(stripped);

  const distEntry = WB_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    WB_OWNER_BY_MARKET_KEY.get(fullKey) ||
    WB_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = WB_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped || String(rawMarket || "").trim();
};

const resolveWestBengalOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredWestBengalMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeWbKey(rawMarket);
  const strippedKey = normalizeWbKey(stripWbApmc(rawMarket));
  const owners =
    WB_OWNER_BY_MARKET_KEY.get(fullKey) ||
    WB_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToWestBengalDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredWestBengalMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeWbKey(rawMarket);
  const strippedKey = normalizeWbKey(stripWbApmc(rawMarket));
  const distEntry = WB_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    WB_OWNER_BY_MARKET_KEY.get(fullKey) ||
    WB_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getWestBengalMarketsForDistrict = (canonDist) => {
  const distEntry = WB_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getWestBengalMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeWestBengalMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = WB_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const base = stripWbApmc(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, base, `${base} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getWestBengalQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeWestBengalMarket(canonDist, rawMarket) : "";
  const extraDist = WEST_BENGAL_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? WEST_BENGAL_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getWestBengalDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && WEST_BENGAL_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return WEST_BENGAL_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return WEST_BENGAL_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getWestBengalDataGovMarket = (_canonDist, canonMarket) =>
  WEST_BENGAL_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  WEST_BENGAL_CANONICAL_DISTRICTS,
  WEST_BENGAL_DISTRICT_ALIASES,
  WEST_BENGAL_DISTRICT_MARKETS,
  isIgnoredWestBengalMarket,
  canonicalizeWestBengalMarket,
  resolveWestBengalOwnerDistrict,
  belongsToWestBengalDistrict,
  getWestBengalMarketsForDistrict,
  getWestBengalMarketAliases,
  getWestBengalQueryDistrictsForMarket,
  getWestBengalDataGovDistricts,
  getWestBengalDataGovMarket,
};
