// Authoritative Jharkhand (24 Official Districts)
// District & Market catalog, Data.gov.in severe legacy spellings/parent-district queries,
// and JSAMB 28 APMC / Data.gov.in / MongoDB aliases.

const normalizeJhKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const JHARKHAND_CANONICAL_DISTRICTS = [
  "Bokaro",
  "Chatra",
  "Deoghar",
  "Dhanbad",
  "Dumka",
  "East Singhbhum",
  "Garhwa",
  "Giridih",
  "Godda",
  "Gumla",
  "Hazaribagh",
  "Jamtara",
  "Khunti",
  "Koderma",
  "Latehar",
  "Lohardaga",
  "Pakur",
  "Palamu",
  "Ramgarh",
  "Ranchi",
  "Sahibganj",
  "Seraikela Kharsawan",
  "Simdega",
  "West Singhbhum",
];

const JHARKHAND_DISTRICT_ALIASES = {
  "Deoghar": ["Deoghar", "Deogarh"],
  "East Singhbhum": ["East Singhbhum", "East-Singhbhum", "Purbi Singhbhum", "Singhbhum East"],
  "Hazaribagh": ["Hazaribagh", "Hazaribag"],
  "Koderma": ["Koderma", "Kodarma"],
  "Lohardaga": ["Lohardaga", "Lohardagga"],
  "Palamu": ["Palamu", "Palamau"],
  "Sahibganj": ["Sahibganj", "Sahebganj", "Sahebgang"],
  "Seraikela Kharsawan": [
    "Seraikela Kharsawan",
    "Saraikela-Kharsawan",
    "Saraikela Kharsawan",
    "Saraikela(Kharsanwa)",
    "Saraikela (Kharsanwa)",
    "Saraikela Kharswan",
    "Seraikela Kharswan",
    "Saraikela",
    "Seraikela",
  ],
  "West Singhbhum": [
    "West Singhbhum",
    "West Singbhum",
    "West-Singhbhum",
    "Pashchimi Singhbhum",
    "Paschim Singhbhum",
    "Singhbhum West",
  ],
};

const JHARKHAND_DATAGOV_DISTRICT_QUERIES = {
  "Deoghar": ["Deogarh", "Deoghar"],
  "Khunti": ["Ranchi", "Khunti"],
  "Ramgarh": ["Hazaribagh", "Ramgarh"],
  "Sahibganj": ["Sahebgang", "Sahibganj"],
  "Seraikela Kharsawan": ["Saraikela(Kharsanwa)", "Seraikela Kharsawan"],
  "West Singhbhum": ["West Singbhum", "West Singhbhum"],
};

const JHARKHAND_LEGACY_PARENT_DISTRICTS = {
  "Khunti": ["Ranchi"],
  "Ramgarh": ["Hazaribagh"],
};

/**
 * Verified Jharkhand markets across all 24 districts combining JSAMB official 28 APMCs,
 * Data.gov.in Historical (980,551 records), and MongoDB MandiCatalog:
 * - Fixes severe Data.gov.in spellings ("Deogarh", "Sahebgang", "Saraikela(Kharsanwa)",
 *   "West Singbhum", "Gadhwah", "Daltenganj", "Pandara").
 * - Splits Ramgarh out of Hazaribagh and Khunti out of Ranchi.
 */
const JHARKHAND_DISTRICT_MARKETS = {
  "Bokaro": {
    "Bermo": ["Bermo", "Bermo APMC"],
    "Bokaro (Chas)": ["Bokaro (Chas)", "Bokaro(Chas)", "Bokaro", "Chas", "Bokaro APMC"],
  },
  "Chatra": {
    "Chatra": ["Chatra", "Chatra APMC"],
  },
  "Deoghar": {
    "Deoghar": ["Deoghar", "Deoghar APMC", "Deogarh"],
    "Madhupur": ["Madhupur", "Madhupur APMC"],
  },
  "Dhanbad": {
    "Dhanbad": ["Dhanbad", "Dhanbad APMC"],
  },
  "Dumka": {
    "Dumka": ["Dumka", "Dumka APMC"],
  },
  "East Singhbhum": {
    "Chakulia": ["Chakulia", "Chakulia APMC"],
    "Jamshedpur": ["Jamshedpur", "Jamshedpur APMC", "Parsudih", "Parsudih (Jamshedpur)"],
  },
  "Garhwa": {
    "Garhwa": ["Garhwa", "Garhwa APMC", "Gadhwah", "Gadhwah APMC", "Gadhwa"],
  },
  "Giridih": {
    "Giridih": ["Giridih", "Giridih APMC"],
  },
  "Godda": {
    "Godda": ["Godda", "Godda APMC"],
  },
  "Gumla": {
    "Gumla": ["Gumla", "Gumla APMC"],
  },
  "Hazaribagh": {
    "Hazaribagh": ["Hazaribagh", "Hazaribag", "Hazaribagh APMC"],
  },
  "Jamtara": {
    "Jamtara": ["Jamtara", "Jamtara APMC"],
  },
  "Khunti": {
    "Khunti": ["Khunti", "Khunti APMC"],
  },
  "Koderma": {
    "Koderma": ["Koderma", "Kodarma", "Koderma APMC"],
  },
  "Latehar": {
    "Latehar": ["Latehar", "Latehar APMC"],
  },
  "Lohardaga": {
    "Lohardaga": ["Lohardaga", "Lohardagga", "Lohardaga APMC"],
  },
  "Pakur": {
    "Pakur": ["Pakur", "Pakur APMC"],
  },
  "Palamu": {
    "Daltonganj": ["Daltonganj", "Daltonganj APMC", "Daltenganj", "Daltenganj APMC", "Medininagar", "Palamu"],
  },
  "Ramgarh": {
    "Ramgarh": ["Ramgarh", "Ramgarh APMC"],
  },
  "Ranchi": {
    "Pandara": ["Pandara", "Pandara APMC", "Pandra", "Pandara (Ranchi)"],
    "Ranchi": ["Ranchi", "Ranchi APMC"],
  },
  "Sahibganj": {
    "Barharwa": ["Barharwa", "Barharwa APMC"],
    "Sahibganj": ["Sahibganj", "Sahebganj", "Sahebganj APMC", "Sahibganj APMC"],
  },
  "Seraikela Kharsawan": {
    "Saraikela": ["Saraikela", "Seraikela", "Saraikela APMC", "Seraikela APMC"],
  },
  "Simdega": {
    "Simdega": ["Simdega", "Simdega APMC"],
  },
  "West Singhbhum": {
    "Chaibasa": ["Chaibasa", "Chaibasa APMC", "West Singhbhum"],
    "Chakradharpur": ["Chakradharpur", "Chakradharpur APMC"],
  },
};

const JHARKHAND_DATAGOV_MARKET_EXACT = {
  "Daltonganj": "Daltenganj",
  "Garhwa": "Gadhwah",
  "Sahibganj": "Sahebganj",
};

const JH_BY_DISTRICT_KEY = new Map();
const JH_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(JHARKHAND_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeJhKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!JH_OWNER_BY_MARKET_KEY.has(ak)) {
        JH_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      JH_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  JH_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripJhApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredJharkhandMarket = (rawMarket, _canonDist = "") => {
  return !String(rawMarket || "").trim();
};

const canonicalizeJharkhandMarket = (canonDist, rawMarket) => {
  if (isIgnoredJharkhandMarket(rawMarket, canonDist)) return "";
  const stripped = stripJhApmc(rawMarket);
  const fullKey = normalizeJhKey(rawMarket);
  const strippedKey = normalizeJhKey(stripped);

  const distEntry = JH_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    JH_OWNER_BY_MARKET_KEY.get(fullKey) ||
    JH_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = JH_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveJharkhandOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredJharkhandMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeJhKey(rawMarket);
  const strippedKey = normalizeJhKey(stripJhApmc(rawMarket));
  const owners =
    JH_OWNER_BY_MARKET_KEY.get(fullKey) ||
    JH_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToJharkhandDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredJharkhandMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeJhKey(rawMarket);
  const strippedKey = normalizeJhKey(stripJhApmc(rawMarket));
  const distEntry = JH_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    JH_OWNER_BY_MARKET_KEY.get(fullKey) ||
    JH_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getJharkhandMarketsForDistrict = (canonDist) => {
  const distEntry = JH_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getJharkhandMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeJharkhandMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = JH_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getJharkhandQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = JHARKHAND_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getJharkhandDataGovDistricts = (canonDist, _canonMarket = "") =>
  JHARKHAND_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getJharkhandDataGovMarket = (_canonDist, canonMarket) =>
  JHARKHAND_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  JHARKHAND_CANONICAL_DISTRICTS,
  JHARKHAND_DISTRICT_ALIASES,
  JHARKHAND_DISTRICT_MARKETS,
  isIgnoredJharkhandMarket,
  canonicalizeJharkhandMarket,
  resolveJharkhandOwnerDistrict,
  belongsToJharkhandDistrict,
  getJharkhandMarketsForDistrict,
  getJharkhandMarketAliases,
  getJharkhandQueryDistrictsForMarket,
  getJharkhandDataGovDistricts,
  getJharkhandDataGovMarket,
};
