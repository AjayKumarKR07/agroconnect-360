// Authoritative Delhi (13 Revenue Districts per GNCTD Notification No. F.223/SDM-II(HQ)/Land/2025/285)
// District & Market catalog, Data.gov.in NCT of Delhi / Delhi query tables, and DAMB market aliases.

const normalizeDelhiKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const DELHI_CANONICAL_DISTRICTS = [
  "Central Delhi",
  "Central North Delhi",
  "East Delhi",
  "New Delhi",
  "North Delhi",
  "North East Delhi",
  "North West Delhi",
  "Old Delhi",
  "Outer North Delhi",
  "South Delhi",
  "South East Delhi",
  "South West Delhi",
  "West Delhi",
];

const DELHI_DISTRICT_ALIASES = {
  "Central Delhi": ["Central Delhi", "Central"],
  "Central North Delhi": ["Central North Delhi", "Central North"],
  "East Delhi": ["East Delhi", "East"],
  "New Delhi": ["New Delhi", "Delhi"],
  "North Delhi": ["North Delhi", "North"],
  "North East Delhi": ["North East Delhi", "North East", "Northeast Delhi", "Shahdara"],
  "North West Delhi": ["North West Delhi", "North West", "Northwest Delhi"],
  "Old Delhi": ["Old Delhi"],
  "Outer North Delhi": ["Outer North Delhi", "Outer North"],
  "South Delhi": ["South Delhi", "South"],
  "South East Delhi": ["South East Delhi", "South East", "Southeast Delhi"],
  "South West Delhi": ["South West Delhi", "South West", "Southwest Delhi"],
  "West Delhi": ["West Delhi", "West"],
};

// All Data.gov.in Delhi records report under District="Delhi"
const DELHI_DATAGOV_DISTRICT_QUERIES = Object.fromEntries(
  DELHI_CANONICAL_DISTRICTS.map((d) => [d, ["Delhi", d]])
);

const DELHI_LEGACY_PARENT_DISTRICTS = Object.fromEntries(
  DELHI_CANONICAL_DISTRICTS.map((d) => [d, ["Delhi", "New Delhi"]])
);

/**
 * Verified DAMB / Agmarknet / Kaggle wholesale markets mapped to their current 13-district
 * revenue jurisdictions (effective Jan 1, 2026), rescuing all Delhi markets previously dumped
 * under "New Delhi" / "Delhi".
 */
const DELHI_DISTRICT_MARKETS = {
  "East Delhi": {
    "Fish, Poultry & Egg Market (Gazipur)": [
      "Fish, Poultry & Egg Market (Gazipur)",
      "Fish,Poultry & Egg Market, Gazipur",
      "Fish, Poultry & Egg Market, Gazipur",
    ],
    "Flower Market (Gazipur)": [
      "Flower Market (Gazipur)",
      "Flower Market,Gazipur",
      "Flower Market, Gazipur",
    ],
    "Shahdara": ["Shahdara", "Shahdara APMC"],
  },
  "New Delhi": {
    "Flower Market (Connaught Place, Mehrauli)": [
      "Flower Market (Connaught Place, Mehrauli)",
      "Flower Market, Canaught Place(Pr. Yard,Mehrauli)",
      "Flower Market, Connaught Place (Pr. Yard, Mehrauli)",
    ],
  },
  "North Delhi": {
    "Azadpur": ["Azadpur", "Azadpur APMC"],
  },
  "North West Delhi": {
    "Fodder Market (Mangolpuri)": [
      "Fodder Market (Mangolpuri)",
      "Fodder Market, Mangolpuri",
    ],
  },
  "Old Delhi": {
    "Flower Market (Fatehpuri, Mehrauli)": [
      "Flower Market (Fatehpuri, Mehrauli)",
      "Flower Market, Fatehpuri(Principal Yard, Mehrauli)",
    ],
    "Khoya Market (Kashmere Gate)": [
      "Khoya Market (Kashmere Gate)",
      "Khoya Market, Kashmiri Gate",
      "Khoya Market (Kashmiri Gate)",
    ],
  },
  "Outer North Delhi": {
    "Narela": ["Narela", "Narela APMC"],
  },
  "South West Delhi": {
    "Najafgarh": ["Najafgarh", "Najafgarh APMC"],
  },
  "West Delhi": {
    "Keshopur": ["Keshopur", "Keshopur APMC"],
  },
};

const DELHI_DATAGOV_MARKET_EXACT = {
  "Fish, Poultry & Egg Market (Gazipur)": "Fish,Poultry & Egg Market, Gazipur",
  "Flower Market (Connaught Place, Mehrauli)": "Flower Market, Canaught Place(Pr. Yard,Mehrauli)",
  "Flower Market (Fatehpuri, Mehrauli)": "Flower Market, Fatehpuri(Principal Yard, Mehrauli)",
  "Flower Market (Gazipur)": "Flower Market,Gazipur",
  "Fodder Market (Mangolpuri)": "Fodder Market, Mangolpuri",
  "Khoya Market (Kashmere Gate)": "Khoya Market, Kashmiri Gate",
};

const DELHI_IGNORED_MARKETS = new Set(["delhi", "newdelhi"]);

const DELHI_BY_DISTRICT_KEY = new Map();
const DELHI_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(DELHI_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeDelhiKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!DELHI_OWNER_BY_MARKET_KEY.has(ak)) {
        DELHI_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      DELHI_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  DELHI_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripDelhiApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredDelhiMarket = (rawMarket, _canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  return DELHI_IGNORED_MARKETS.has(normalizeDelhiKey(stripDelhiApmc(s)));
};

const canonicalizeDelhiMarket = (canonDist, rawMarket) => {
  if (isIgnoredDelhiMarket(rawMarket, canonDist)) return "";
  const stripped = stripDelhiApmc(rawMarket);
  const fullKey = normalizeDelhiKey(rawMarket);
  const strippedKey = normalizeDelhiKey(stripped);

  const distEntry = DELHI_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    DELHI_OWNER_BY_MARKET_KEY.get(fullKey) ||
    DELHI_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = DELHI_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveDelhiOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredDelhiMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeDelhiKey(rawMarket);
  const strippedKey = normalizeDelhiKey(stripDelhiApmc(rawMarket));
  const owners =
    DELHI_OWNER_BY_MARKET_KEY.get(fullKey) ||
    DELHI_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToDelhiDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredDelhiMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeDelhiKey(rawMarket);
  const strippedKey = normalizeDelhiKey(stripDelhiApmc(rawMarket));
  const distEntry = DELHI_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    DELHI_OWNER_BY_MARKET_KEY.get(fullKey) ||
    DELHI_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getDelhiMarketsForDistrict = (canonDist) => {
  const distEntry = DELHI_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getDelhiMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeDelhiMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = DELHI_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getDelhiQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = DELHI_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getDelhiDataGovDistricts = (canonDist, _canonMarket = "") =>
  DELHI_DATAGOV_DISTRICT_QUERIES[canonDist] || ["Delhi", canonDist];

const getDelhiDataGovMarket = (_canonDist, canonMarket) =>
  DELHI_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  DELHI_CANONICAL_DISTRICTS,
  DELHI_DISTRICT_ALIASES,
  DELHI_DISTRICT_MARKETS,
  isIgnoredDelhiMarket,
  canonicalizeDelhiMarket,
  resolveDelhiOwnerDistrict,
  belongsToDelhiDistrict,
  getDelhiMarketsForDistrict,
  getDelhiMarketAliases,
  getDelhiQueryDistrictsForMarket,
  getDelhiDataGovDistricts,
  getDelhiDataGovMarket,
};
