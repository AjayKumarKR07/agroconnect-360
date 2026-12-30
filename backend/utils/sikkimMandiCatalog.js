// Authoritative Sikkim (6 Official Districts post-Dec 2021 reorganization:
// Gangtok [formerly East Sikkim], Gyalshing [formerly West Sikkim], Mangan [formerly North Sikkim],
// Namchi [formerly South Sikkim], Pakyong [carved from East Sikkim, includes Rangpo], Soreng [carved from West Sikkim]).
// Covers all 272 Data.gov.in Historical records ("East" -> Gangtok/Pakyong,
// "South Sikkim (Namchi)" -> Namchi, "West Sikkim (Gyalsing)" -> Gyalshing).

const normalizeSkKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const SIKKIM_CANONICAL_DISTRICTS = [
  "Gangtok",
  "Gyalshing",
  "Mangan",
  "Namchi",
  "Pakyong",
  "Soreng",
];

const SIKKIM_DISTRICT_ALIASES = {
  "Gangtok": ["Gangtok", "East", "East Sikkim"],
  "Gyalshing": [
    "Gyalshing",
    "Gyalsing",
    "Geyzing",
    "West",
    "West Sikkim",
    "West Sikkim (Gyalsing)",
    "West Sikkim (Gyalshing)",
    "West Sikkim (Geyzing)",
  ],
  "Mangan": ["Mangan", "North", "North Sikkim"],
  "Namchi": ["Namchi", "South", "South Sikkim", "South Sikkim (Namchi)"],
  "Pakyong": ["Pakyong"],
  "Soreng": ["Soreng"],
};

const SIKKIM_DATAGOV_DISTRICT_QUERIES = {
  "Gangtok": ["East", "Gangtok", "East Sikkim"],
  "Gyalshing": ["West Sikkim (Gyalsing)", "Gyalshing", "West Sikkim"],
  "Mangan": ["North Sikkim", "Mangan"],
  "Namchi": ["South Sikkim (Namchi)", "Namchi", "South Sikkim"],
  "Pakyong": ["East", "Pakyong", "East Sikkim"],
  "Soreng": ["West Sikkim (Gyalsing)", "Soreng", "West Sikkim"],
};

// Rangpo lies in Pakyong district post-Dec 2021, while Agmarknet/Data.gov.in indexes it under "East"
const SIKKIM_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Rangpo": ["East", "Pakyong", "East Sikkim"],
};

const SIKKIM_LEGACY_PARENT_DISTRICTS = {
  "Pakyong": ["East", "East Sikkim", "Gangtok"],
  "Soreng": ["West Sikkim (Gyalsing)", "West Sikkim", "Gyalshing"],
};

const SIKKIM_MARKET_QUERY_DISTRICTS = {
  "Rangpo": ["East", "East Sikkim", "Gangtok"],
};

// District-wrapper or non-reporting-HQ strings that must never appear as standalone markets
const SK_IGNORED_PLACEHOLDER_MARKETS = new Set([
  "east",
  "eastsikkim",
  "north",
  "northsikkim",
  "south",
  "southsikkim",
  "southsikkimnamchi",
  "west",
  "westsikkim",
  "westsikkimgyalsing",
  "westsikkimgyalshing",
  "westsikkimgeyzing",
]);

const SK_NON_MARKET_HQS = new Set(["mangan", "pakyong", "soreng"]);

/**
 * Verified Sikkim markets across the 6 official districts covering all 272
 * Data.gov.in Historical records (East|Gangtok, East|Rangpo -> Pakyong,
 * South Sikkim (Namchi)|Melli, South Sikkim (Namchi)|Namchi, West Sikkim (Gyalsing)|Gyalsing).
 */
const SIKKIM_DISTRICT_MARKETS = {
  "Gangtok": {
    "Gangtok": ["Gangtok", "Gangtok APMC"],
  },
  "Gyalshing": {
    "Gyalshing": ["Gyalshing", "Gyalsing", "Geyzing", "Gyalshing APMC", "Gyalsing APMC", "Geyzing APMC"],
  },
  "Namchi": {
    "Melli": ["Melli", "Melli APMC"],
    "Namchi": ["Namchi", "Namchi APMC"],
  },
  "Pakyong": {
    "Rangpo": ["Rangpo", "Rangpo APMC"],
  },
};

const SIKKIM_DATAGOV_MARKET_EXACT = {
  "Gyalshing": "Gyalsing",
};

const stripSkApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const SK_BY_DISTRICT_KEY = new Map();
const SK_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(SIKKIM_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeSkKey(a);
      const ks = normalizeSkKey(stripSkApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!SK_OWNER_BY_MARKET_KEY.has(kk)) SK_OWNER_BY_MARKET_KEY.set(kk, new Set());
        SK_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  SK_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredSikkimMarket = (rawMarket, canonDist = "") => {
  const k = normalizeSkKey(rawMarket);
  if (!k) return true;
  if (SK_IGNORED_PLACEHOLDER_MARKETS.has(k)) return true;
  if (canonDist) {
    const dk = normalizeSkKey(canonDist);
    if (SK_NON_MARKET_HQS.has(dk) && k === dk) return true;
  }
  return false;
};

const canonicalizeSikkimMarket = (canonDist, rawMarket) => {
  if (isIgnoredSikkimMarket(rawMarket, canonDist)) return "";
  const stripped = stripSkApmc(rawMarket);
  const fullKey = normalizeSkKey(rawMarket);
  const strippedKey = normalizeSkKey(stripped);

  const distEntry = SK_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    SK_OWNER_BY_MARKET_KEY.get(fullKey) ||
    SK_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = SK_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveSikkimOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredSikkimMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeSkKey(rawMarket);
  const strippedKey = normalizeSkKey(stripSkApmc(rawMarket));
  const owners =
    SK_OWNER_BY_MARKET_KEY.get(fullKey) ||
    SK_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToSikkimDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredSikkimMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeSkKey(rawMarket);
  const strippedKey = normalizeSkKey(stripSkApmc(rawMarket));
  const distEntry = SK_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    SK_OWNER_BY_MARKET_KEY.get(fullKey) ||
    SK_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getSikkimMarketsForDistrict = (canonDist) => {
  const distEntry = SK_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getSikkimMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeSikkimMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = SK_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getSikkimQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeSikkimMarket(canonDist, rawMarket) : "";
  const extraDist = SIKKIM_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? SIKKIM_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getSikkimDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && SIKKIM_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return SIKKIM_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return SIKKIM_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getSikkimDataGovMarket = (_canonDist, canonMarket) =>
  SIKKIM_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  SIKKIM_CANONICAL_DISTRICTS,
  SIKKIM_DISTRICT_ALIASES,
  SIKKIM_DISTRICT_MARKETS,
  isIgnoredSikkimMarket,
  canonicalizeSikkimMarket,
  resolveSikkimOwnerDistrict,
  belongsToSikkimDistrict,
  getSikkimMarketsForDistrict,
  getSikkimMarketAliases,
  getSikkimQueryDistrictsForMarket,
  getSikkimDataGovDistricts,
  getSikkimDataGovMarket,
};
