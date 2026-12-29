// Authoritative Mizoram (11 Official Districts)
// District & Market catalog, Data.gov.in Historical query mappings
// (Lungli -> Lunglei, Aizawl|Champai APMC -> Champhai, Saiha -> Siaha),
// Super Market Lungli (Bara Bazar) / Lunglei Bara Bazar deduplication,
// and APMC suffix normalization.

const normalizeMzKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const MIZORAM_CANONICAL_DISTRICTS = [
  "Aizawl",
  "Champhai",
  "Hnahthial",
  "Khawzawl",
  "Kolasib",
  "Lawngtlai",
  "Lunglei",
  "Mamit",
  "Saitual",
  "Serchhip",
  "Siaha",
];

const MIZORAM_DISTRICT_ALIASES = {
  "Lunglei": ["Lunglei", "Lungli"],
  "Siaha": ["Siaha", "Saiha"],
};

const MIZORAM_DATAGOV_DISTRICT_QUERIES = {
  "Champhai": ["Aizawl", "Champhai"],
  "Hnahthial": ["Hnahthial", "Lungli", "Lunglei"],
  "Khawzawl": ["Khawzawl", "Aizawl", "Champhai"],
  "Lunglei": ["Lungli", "Lunglei"],
  "Saitual": ["Saitual", "Aizawl"],
  "Siaha": ["Siaha", "Saiha"],
};

const MIZORAM_LEGACY_PARENT_DISTRICTS = {
  "Champhai": ["Aizawl"],
  "Hnahthial": ["Lungli", "Lunglei"],
  "Khawzawl": ["Aizawl", "Champhai"],
  "Saitual": ["Aizawl", "Champhai"],
};

/**
 * Verified Mizoram markets covering all 15,205 Data.gov.in Historical records,
 * splitting Champhai ("Champai APMC" / "Champhai") out of Aizawl, normalizing
 * "Lungli" -> "Lunglei", and merging "Super Market Lungli (Bara Bazar)" with
 * 2026 "Lunglei Bara Bazar".
 */
const MIZORAM_DISTRICT_MARKETS = {
  "Aizawl": {
    "New Market Aizawl": ["New Market Aizawl", "New Market Aizawl APMC"],
  },
  "Champhai": {
    "Champhai": ["Champhai", "Champhai APMC", "Champai APMC", "Champai"],
  },
  "Lunglei": {
    "Lunglei": ["Lunglei", "Lungli", "Lunglei APMC"],
    "Lunglei Bara Bazar": [
      "Lunglei Bara Bazar",
      "Super Market Lungli (Bara Bazar)",
      "Super Market Lunglei (Bara Bazar)",
      "Lunglei Bara Bazar APMC",
    ],
  },
};

const MIZORAM_DATAGOV_MARKET_EXACT = {
  "Champhai": "Champai APMC",
  "Lunglei": "Lungli",
  "Lunglei Bara Bazar": "Super Market Lungli (Bara Bazar)",
};

const stripMzApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const MZ_BY_DISTRICT_KEY = new Map();
const MZ_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(MIZORAM_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeMzKey(a);
      const ks = normalizeMzKey(stripMzApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!MZ_OWNER_BY_MARKET_KEY.has(kk)) MZ_OWNER_BY_MARKET_KEY.set(kk, new Set());
        MZ_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  MZ_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredMizoramMarket = (rawMarket, _canonDist = "") => !normalizeMzKey(rawMarket);

const canonicalizeMizoramMarket = (canonDist, rawMarket) => {
  if (isIgnoredMizoramMarket(rawMarket, canonDist)) return "";
  const stripped = stripMzApmc(rawMarket);
  const fullKey = normalizeMzKey(rawMarket);
  const strippedKey = normalizeMzKey(stripped);

  const distEntry = MZ_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    MZ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MZ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = MZ_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveMizoramOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredMizoramMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeMzKey(rawMarket);
  const strippedKey = normalizeMzKey(stripMzApmc(rawMarket));
  const owners =
    MZ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MZ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToMizoramDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredMizoramMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeMzKey(rawMarket);
  const strippedKey = normalizeMzKey(stripMzApmc(rawMarket));
  const distEntry = MZ_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    MZ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MZ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getMizoramMarketsForDistrict = (canonDist) => {
  const distEntry = MZ_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getMizoramMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeMizoramMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = MZ_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getMizoramQueryDistrictsForMarket = (canonDist, _rawMarket = "", baseDistrictAliases = []) => {
  const extraDist = MIZORAM_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extraDist].filter(Boolean))];
};

const getMizoramDataGovDistricts = (canonDist, _canonMarket = "") =>
  MIZORAM_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getMizoramDataGovMarket = (_canonDist, canonMarket) =>
  MIZORAM_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  MIZORAM_CANONICAL_DISTRICTS,
  MIZORAM_DISTRICT_ALIASES,
  MIZORAM_DISTRICT_MARKETS,
  isIgnoredMizoramMarket,
  canonicalizeMizoramMarket,
  resolveMizoramOwnerDistrict,
  belongsToMizoramDistrict,
  getMizoramMarketsForDistrict,
  getMizoramMarketAliases,
  getMizoramQueryDistrictsForMarket,
  getMizoramDataGovDistricts,
  getMizoramDataGovMarket,
};
