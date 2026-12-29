// Authoritative Manipur (16 Official Districts)
// District & Market catalog, Data.gov.in Live/Historical query mappings,
// Bishenpur -> Bishnupur modernization, and APMC suffix normalization.

const normalizeMnKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const MANIPUR_CANONICAL_DISTRICTS = [
  "Bishnupur",
  "Chandel",
  "Churachandpur",
  "Imphal East",
  "Imphal West",
  "Jiribam",
  "Kakching",
  "Kamjong",
  "Kangpokpi",
  "Noney",
  "Pherzawl",
  "Senapati",
  "Tamenglong",
  "Tengnoupal",
  "Thoubal",
  "Ukhrul",
];

const MANIPUR_DISTRICT_ALIASES = {
  "Bishnupur": ["Bishnupur", "Bishenpur"],
  "Churachandpur": ["Churachandpur", "Lamka"],
  "Imphal East": ["Imphal East", "Porompat"],
  "Imphal West": ["Imphal West", "Imphal", "Lamphelpat"],
  "Kangpokpi": ["Kangpokpi", "Sadar Hills"],
  "Noney": ["Noney", "Longmei"],
};

const MANIPUR_DATAGOV_DISTRICT_QUERIES = {
  "Bishnupur": ["Bishnupur"],
  "Kakching": ["Kakching", "Thoubal"],
};

const MANIPUR_LEGACY_PARENT_DISTRICTS = {
  "Kakching": ["Thoubal"],
};

/**
 * Verified Manipur regulated APMC markets across Data.gov.in Live & Historical,
 * MongoDB MarketPrice, and Kaggle. The 11 hill/non-APMC districts genuinely have
 * zero registered Agmarknet/e-NAM APMC yards.
 */
const MANIPUR_DISTRICT_MARKETS = {
  "Bishnupur": {
    "Bishnupur": ["Bishnupur", "Bishenpur", "Bishenpur APMC", "Bishnupur APMC"],
  },
  "Imphal East": {
    "Lamlong Bazaar": ["Lamlong Bazaar", "Lamlong Bazaar APMC", "Lamlong"],
  },
  "Imphal West": {
    "Imphal": ["Imphal", "Imphal APMC"],
  },
  "Kakching": {
    "Kakching Market": ["Kakching Market", "Kakching Market APMC", "Kakching"],
  },
  "Thoubal": {
    "Thoubal": ["Thoubal", "Thoubal APMC"],
  },
};

const MANIPUR_DATAGOV_MARKET_EXACT = {
  "Bishnupur": "Bishenpur",
};

const stripMnApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const MN_BY_DISTRICT_KEY = new Map();
const MN_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(MANIPUR_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeMnKey(a);
      const ks = normalizeMnKey(stripMnApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!MN_OWNER_BY_MARKET_KEY.has(kk)) MN_OWNER_BY_MARKET_KEY.set(kk, new Set());
        MN_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  MN_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredManipurMarket = (rawMarket, _canonDist = "") => !normalizeMnKey(rawMarket);

const canonicalizeManipurMarket = (canonDist, rawMarket) => {
  if (isIgnoredManipurMarket(rawMarket, canonDist)) return "";
  const stripped = stripMnApmc(rawMarket);
  const fullKey = normalizeMnKey(rawMarket);
  const strippedKey = normalizeMnKey(stripped);

  const distEntry = MN_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    MN_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MN_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = MN_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveManipurOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredManipurMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeMnKey(rawMarket);
  const strippedKey = normalizeMnKey(stripMnApmc(rawMarket));
  const owners =
    MN_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MN_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToManipurDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredManipurMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeMnKey(rawMarket);
  const strippedKey = normalizeMnKey(stripMnApmc(rawMarket));
  const distEntry = MN_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    MN_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MN_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getManipurMarketsForDistrict = (canonDist) => {
  const distEntry = MN_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getManipurMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeManipurMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = MN_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getManipurQueryDistrictsForMarket = (canonDist, _rawMarket = "", baseDistrictAliases = []) => {
  const extraDist = MANIPUR_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extraDist].filter(Boolean))];
};

const getManipurDataGovDistricts = (canonDist, _canonMarket = "") =>
  MANIPUR_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getManipurDataGovMarket = (_canonDist, canonMarket) =>
  MANIPUR_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  MANIPUR_CANONICAL_DISTRICTS,
  MANIPUR_DISTRICT_ALIASES,
  MANIPUR_DISTRICT_MARKETS,
  isIgnoredManipurMarket,
  canonicalizeManipurMarket,
  resolveManipurOwnerDistrict,
  belongsToManipurDistrict,
  getManipurMarketsForDistrict,
  getManipurMarketAliases,
  getManipurQueryDistrictsForMarket,
  getManipurDataGovDistricts,
  getManipurDataGovMarket,
};
