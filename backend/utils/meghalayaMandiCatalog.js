// Authoritative Meghalaya (12 Official Districts)
// District & Market catalog, Data.gov.in Live/Historical query mappings
// (including Ri Bhoi -> "Nongpoh (R-Bhoi)"), legacy parent-district lookups,
// APMC suffix deduplication, and blank-market CSV placeholder filtering.

const normalizeMlKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const MEGHALAYA_CANONICAL_DISTRICTS = [
  "East Garo Hills",
  "East Jaintia Hills",
  "East Khasi Hills",
  "Eastern West Khasi Hills",
  "North Garo Hills",
  "Ri Bhoi",
  "South Garo Hills",
  "South West Garo Hills",
  "South West Khasi Hills",
  "West Garo Hills",
  "West Jaintia Hills",
  "West Khasi Hills",
];

const MEGHALAYA_DISTRICT_ALIASES = {
  "East Garo Hills": ["East Garo Hills", "Williamnagar"],
  "East Jaintia Hills": ["East Jaintia Hills", "Khliehriat"],
  "East Khasi Hills": ["East Khasi Hills", "Shillong"],
  "Eastern West Khasi Hills": ["Eastern West Khasi Hills", "Mairang"],
  "North Garo Hills": ["North Garo Hills", "Resubelpara"],
  "Ri Bhoi": [
    "Ri Bhoi",
    "Ri-Bhoi",
    "Nongpoh (R-Bhoi)",
    "Nongpoh (Ri-Bhoi)",
    "Nongpoh (Ri Bhoi)",
    "Nongpoh",
  ],
  "South Garo Hills": ["South Garo Hills", "Baghmara"],
  "South West Garo Hills": ["South West Garo Hills", "Ampati"],
  "South West Khasi Hills": ["South West Khasi Hills", "Mawkyrwat"],
  "West Garo Hills": ["West Garo Hills", "Tura"],
  "West Jaintia Hills": ["West Jaintia Hills", "Jowai"],
  "West Khasi Hills": ["West Khasi Hills", "Nongstoin"],
};

const MEGHALAYA_DATAGOV_DISTRICT_QUERIES = {
  "Eastern West Khasi Hills": ["Eastern West Khasi Hills", "West Khasi Hills"],
  "North Garo Hills": ["North Garo Hills", "East Garo Hills"],
  "Ri Bhoi": ["Nongpoh (R-Bhoi)", "Ri Bhoi"],
};

const MEGHALAYA_LEGACY_PARENT_DISTRICTS = {
  "East Jaintia Hills": ["Jaintia Hills"],
  "Eastern West Khasi Hills": ["West Khasi Hills"],
  "North Garo Hills": ["East Garo Hills"],
  "South West Garo Hills": ["West Garo Hills"],
  "South West Khasi Hills": ["West Khasi Hills"],
  "West Jaintia Hills": ["Jaintia Hills"],
};

// Districts where district === market ONLY reflects blank-market CSV seeding placeholders
const ML_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "eastkhasihills",
  "southgarohills",
  "westgarohills",
]);

/**
 * Verified Meghalaya markets across all 10 Data.gov.in reporting districts
 * (Eastern West Khasi Hills and North Garo Hills have zero registered Agmarknet yards),
 * merging APMC suffixes and mapping Ri Bhoi's "Nongpoh (R-Bhoi)" naming quirk.
 */
const MEGHALAYA_DISTRICT_MARKETS = {
  "East Garo Hills": {
    "Williamnagar": ["Williamnagar", "Williamnagar APMC"],
  },
  "East Jaintia Hills": {
    "Khliehriat": ["Khliehriat", "Khliehriat APMC"],
  },
  "East Khasi Hills": {
    "Mawiong Regulated Market": [
      "Mawiong Regulated Market",
      "Mawiong Regulated Market APMC",
      "Mawiong",
    ],
    "Shillong": ["Shillong", "Shillong APMC"],
    "Sohra": ["Sohra", "Sohra APMC", "Cherrapunjee"],
  },
  "Ri Bhoi": {
    "Nongpoh": [
      "Nongpoh",
      "Nongpoh APMC",
      "Nongpoh (R-Bhoi)",
      "Nongpoh (R-Bhoi) APMC",
      "Nongpoh (Ri-Bhoi)",
    ],
  },
  "South Garo Hills": {
    "Baghmara": ["Baghmara", "Baghmara APMC"],
    "Gasuapara": ["Gasuapara", "Gasuapara APMC"],
  },
  "South West Garo Hills": {
    "Ampati": ["Ampati", "Ampati APMC"],
    "Garobadha": ["Garobadha", "Garobadha APMC"],
  },
  "South West Khasi Hills": {
    "Mawkyrwat": ["Mawkyrwat", "Mawkyrwat APMC"],
  },
  "West Garo Hills": {
    "Dadengiri": ["Dadengiri", "Dadengiri APMC", "Dadenggiri"],
    "Rongram": ["Rongram", "Rongram APMC"],
    "Tura": ["Tura", "Tura APMC"],
  },
  "West Jaintia Hills": {
    "Dawki": ["Dawki", "Dawki APMC"],
    "Jowai": ["Jowai", "Jowai APMC"],
    "Laskein": ["Laskein", "Laskein APMC"],
    "Wahiajer": ["Wahiajer", "Wahiajer APMC"],
  },
  "West Khasi Hills": {
    "Nongstoin": ["Nongstoin", "Nongstoin APMC"],
  },
};

const MEGHALAYA_DATAGOV_MARKET_EXACT = {
  "Nongpoh": "Nongpoh (R-Bhoi)",
};

const stripMlApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const ML_BY_DISTRICT_KEY = new Map();
const ML_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(MEGHALAYA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeMlKey(a);
      const ks = normalizeMlKey(stripMlApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!ML_OWNER_BY_MARKET_KEY.has(kk)) ML_OWNER_BY_MARKET_KEY.set(kk, new Set());
        ML_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  ML_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredMeghalayaMarket = (rawMarket, canonDist = "") => {
  const k = normalizeMlKey(rawMarket);
  if (!k) return true;
  if (canonDist && ML_BLANK_PLACEHOLDER_DISTRICTS.has(normalizeMlKey(canonDist))) {
    if (k === normalizeMlKey(canonDist)) return true;
  }
  return false;
};

const canonicalizeMeghalayaMarket = (canonDist, rawMarket) => {
  if (isIgnoredMeghalayaMarket(rawMarket, canonDist)) return "";
  const stripped = stripMlApmc(rawMarket);
  const fullKey = normalizeMlKey(rawMarket);
  const strippedKey = normalizeMlKey(stripped);

  const distEntry = ML_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    ML_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ML_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = ML_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveMeghalayaOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredMeghalayaMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeMlKey(rawMarket);
  const strippedKey = normalizeMlKey(stripMlApmc(rawMarket));
  const owners =
    ML_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ML_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToMeghalayaDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredMeghalayaMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeMlKey(rawMarket);
  const strippedKey = normalizeMlKey(stripMlApmc(rawMarket));
  const distEntry = ML_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    ML_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ML_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getMeghalayaMarketsForDistrict = (canonDist) => {
  const distEntry = ML_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getMeghalayaMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeMeghalayaMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = ML_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getMeghalayaQueryDistrictsForMarket = (canonDist, _rawMarket = "", baseDistrictAliases = []) => {
  const extraDist = MEGHALAYA_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extraDist].filter(Boolean))];
};

const getMeghalayaDataGovDistricts = (canonDist, _canonMarket = "") =>
  MEGHALAYA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getMeghalayaDataGovMarket = (_canonDist, canonMarket) =>
  MEGHALAYA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  MEGHALAYA_CANONICAL_DISTRICTS,
  MEGHALAYA_DISTRICT_ALIASES,
  MEGHALAYA_DISTRICT_MARKETS,
  isIgnoredMeghalayaMarket,
  canonicalizeMeghalayaMarket,
  resolveMeghalayaOwnerDistrict,
  belongsToMeghalayaDistrict,
  getMeghalayaMarketsForDistrict,
  getMeghalayaMarketAliases,
  getMeghalayaQueryDistrictsForMarket,
  getMeghalayaDataGovDistricts,
  getMeghalayaDataGovMarket,
};
