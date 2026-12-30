// Authoritative Tripura (8 Official Districts post-Jan 2012 reorganization:
// Dhalai, Gomati, Khowai, North Tripura, Sepahijala, South Tripura, Unakoti, West Tripura).
// Covers all 756,946 Data.gov.in Historical records ("South District" -> South Tripura,
// "Unokoti" -> Unakoti, "West District" -> West Tripura), all 147 Live records,
// MongoDB MarketPrice, Kaggle, and CSV datasets.

const normalizeTrKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const TRIPURA_CANONICAL_DISTRICTS = [
  "Dhalai",
  "Gomati",
  "Khowai",
  "North Tripura",
  "Sepahijala",
  "South Tripura",
  "Unakoti",
  "West Tripura",
];

const TRIPURA_DISTRICT_ALIASES = {
  "Dhalai": ["Dhalai"],
  "Gomati": ["Gomati"],
  "Khowai": ["Khowai"],
  "North Tripura": ["North Tripura"],
  "Sepahijala": ["Sepahijala", "Sipahijala"],
  "South Tripura": ["South Tripura", "South District"],
  "Unakoti": ["Unakoti", "Unokoti"],
  "West Tripura": ["West Tripura", "West District"],
};

const TRIPURA_DATAGOV_DISTRICT_QUERIES = {
  "South Tripura": ["South Tripura", "South District"],
  "Unakoti": ["Unokoti", "Unakoti"],
  "West Tripura": ["West District", "West Tripura"],
};

const TRIPURA_LEGACY_PARENT_DISTRICTS = {
  "Gomati": ["South Tripura", "South District"],
  "Khowai": ["West Tripura", "West District"],
  "Sepahijala": ["West Tripura", "West District"],
  "South Tripura": ["South District"],
  "Unakoti": ["North Tripura", "Unokoti"],
  "West Tripura": ["West District"],
};

// Explicit district-level placeholder market keys (district === market CSV seeding artifacts).
// None of Tripura's 8 district names doubles as an official APMC market yard.
const TR_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT = new Map([
  ["dhalai", new Set(["dhalai"])],
  ["gomati", new Set(["gomati"])],
  ["khowai", new Set(["khowai"])],
  ["northtripura", new Set(["northtripura"])],
  ["sepahijala", new Set(["sepahijala", "sipahijala"])],
  ["southtripura", new Set(["southtripura", "southdistrict"])],
  ["unakoti", new Set(["unakoti", "unokoti"])],
  ["westtripura", new Set(["westtripura", "westdistrict"])],
]);

const TR_IGNORED_PLACEHOLDER_MARKETS = new Set([
  "dhalai",
  "gomati",
  "khowai",
  "northtripura",
  "sepahijala",
  "sipahijala",
  "southdistrict",
  "southtripura",
  "unakoti",
  "unokoti",
  "westdistrict",
  "westtripura",
]);

/**
 * Verified Tripura markets across all 8 official districts covering every
 * Data.gov.in Live & Historical yard, MongoDB MarketPrice entry, and Kaggle/CSV entry.
 */
const TRIPURA_DISTRICT_MARKETS = {
  "Dhalai": {
    "Chowmanu APMC": ["Chowmanu APMC", "Chowmanu", "Chawmanu", "Chawmanu APMC"],
    "Gondatwisa APMC": [
      "Gondatwisa APMC",
      "Gondatwisa",
      "Gandacharra",
      "Gandacharra APMC",
      "Gandacherra",
      "Gandacherra APMC",
    ],
    "Halahali": ["Halahali", "Halahali APMC"],
    "Kulai APMC": ["Kulai APMC", "Kulai"],
    "Masli": ["Masli", "Masli APMC"],
  },
  "Gomati": {
    "Garjee APMC": ["Garjee APMC", "Garjee"],
    "Nutanbazar APMC": ["Nutanbazar APMC", "Nutanbazar", "Natunbazar", "Natunbazar APMC"],
    "Silachhari APMC": ["Silachhari APMC", "Silachhari", "Silachari", "Silachari APMC"],
  },
  "Khowai": {
    "Bachaibari APMC": ["Bachaibari APMC", "Bachaibari"],
    "Kalyanpur APMC": ["Kalyanpur APMC", "Kalyanpur"],
    "Teliamura APMC": ["Teliamura APMC", "Teliamura"],
  },
  "North Tripura": {
    "Dasda APMC": ["Dasda APMC", "Dasda"],
    "Kadamtala": ["Kadamtala", "Kadamtala APMC"],
    "Kanchanpur": ["Kanchanpur", "Kanchanpur APMC"],
    "Panisagar APMC": ["Panisagar APMC", "Panisagar"],
  },
  "Sepahijala": {
    "Bishalgarh APMC": ["Bishalgarh APMC", "Bishalgarh"],
    "Bishramganj": ["Bishramganj", "Bishramganj APMC"],
    "Boxonagar": ["Boxonagar", "Boxanagar", "Boxonagar APMC", "Boxanagar APMC"],
    "Jampuijala APMC": ["Jampuijala APMC", "Jampuijala", "Jumpuijala", "Jumpuijala APMC"],
    "Melaghar APMC": ["Melaghar APMC", "Melaghar"],
    "Sonamura APMC": ["Sonamura APMC", "Sonamura"],
  },
  "South Tripura": {
    "Barpathari APMC": ["Barpathari APMC", "Barpathari"],
    "Biokhora": ["Biokhora", "Baikhora", "Biokhora APMC", "Baikhora APMC"],
    "Kalsi APMC": ["Kalsi APMC", "Kalsi"],
    "Manubazar": ["Manubazar", "Manu Bazar", "Manubazar APMC"],
    "Santir Bazar APMC": ["Santir Bazar APMC", "Santir Bazar", "Santirbazar", "Santirbazar APMC"],
  },
  "Unakoti": {
    "Machmara": ["Machmara", "Masmara", "Machmara APMC", "Masmara APMC"],
    "Pabiacherra APMC": ["Pabiacherra APMC", "Pabiacherra", "Pabiachharra", "Pabiachharra APMC"],
    "Panichowki": ["Panichowki", "Panichowki APMC"],
  },
  "West Tripura": {
    "Champaknagar APMC": ["Champaknagar APMC", "Champaknagar"],
    "Kamalghat": ["Kamalghat", "Kamalghat APMC"],
    "Mohanpur APMC": ["Mohanpur APMC", "Mohanpur"],
  },
};

const stripTrApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const TR_BY_DISTRICT_KEY = new Map();
const TR_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(TRIPURA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeTrKey(a);
      const ks = normalizeTrKey(stripTrApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!TR_OWNER_BY_MARKET_KEY.has(kk)) TR_OWNER_BY_MARKET_KEY.set(kk, new Set());
        TR_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  TR_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredTripuraMarket = (rawMarket, canonDist = "") => {
  const k = normalizeTrKey(rawMarket);
  if (!k) return true;
  if (TR_IGNORED_PLACEHOLDER_MARKETS.has(k)) return true;
  if (canonDist) {
    const dk = normalizeTrKey(canonDist);
    if (TR_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT.get(dk)?.has(k)) return true;
  }
  return false;
};

const canonicalizeTripuraMarket = (canonDist, rawMarket) => {
  if (isIgnoredTripuraMarket(rawMarket, canonDist)) return "";
  const stripped = stripTrApmc(rawMarket);
  const fullKey = normalizeTrKey(rawMarket);
  const strippedKey = normalizeTrKey(stripped);

  const distEntry = TR_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    TR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = TR_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return String(rawMarket || "").trim() || stripped;
};

const resolveTripuraOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredTripuraMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeTrKey(rawMarket);
  const strippedKey = normalizeTrKey(stripTrApmc(rawMarket));
  const owners =
    TR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToTripuraDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredTripuraMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeTrKey(rawMarket);
  const strippedKey = normalizeTrKey(stripTrApmc(rawMarket));
  const distEntry = TR_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    TR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getTripuraMarketsForDistrict = (canonDist) => {
  const distEntry = TR_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getTripuraMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeTripuraMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = TR_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, stripTrApmc(canonMkt), `${stripTrApmc(canonMkt)} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getTripuraQueryDistrictsForMarket = (canonDist, _rawMarket = "", baseDistrictAliases = []) => {
  const extraDist = TRIPURA_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extraDist].filter(Boolean))];
};

const getTripuraDataGovDistricts = (canonDist) =>
  TRIPURA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getTripuraDataGovMarket = (_canonDist, canonMarket) => canonMarket;

module.exports = {
  TRIPURA_CANONICAL_DISTRICTS,
  TRIPURA_DISTRICT_ALIASES,
  TRIPURA_DISTRICT_MARKETS,
  isIgnoredTripuraMarket,
  canonicalizeTripuraMarket,
  resolveTripuraOwnerDistrict,
  belongsToTripuraDistrict,
  getTripuraMarketsForDistrict,
  getTripuraMarketAliases,
  getTripuraQueryDistrictsForMarket,
  getTripuraDataGovDistricts,
  getTripuraDataGovMarket,
};
