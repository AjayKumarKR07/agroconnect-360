// Authoritative Goa (3 Districts including Kushavati notified Dec 31, 2025)
// District & Market catalog, GAPLMB / Data.gov.in aliases, and South Goa legacy parent resolution.

const normalizeGoaKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const GOA_CANONICAL_DISTRICTS = [
  "Kushavati",
  "North Goa",
  "South Goa",
];

const GOA_DISTRICT_ALIASES = {
  "Kushavati": ["Kushavati"],
  "North Goa": ["North Goa", "North"],
  "South Goa": ["South Goa", "South"],
};

const GOA_DATAGOV_DISTRICT_QUERIES = {
  "Kushavati": ["South Goa", "Kushavati"],
  "North Goa": ["North Goa"],
  "South Goa": ["South Goa"],
};

const GOA_LEGACY_PARENT_DISTRICTS = {
  "Kushavati": ["South Goa"],
};

/**
 * Verified Goa GAPLMB (GSAMB) / Data.gov.in / Kaggle markets across all 3 districts:
 * fixes Valpol -> Valpoi, spaces Hort/Registrar Panaji markets cleanly, ignores
 * bare district placeholders (North Goa / South Goa / Kushavati), and maps
 * Canacona + Curchorem (Quepem taluka) to Kushavati district.
 */
const GOA_DISTRICT_MARKETS = {
  "Kushavati": {
    "Canacona": ["Canacona", "Canacona APMC"],
    "Curchorem": ["Curchorem", "Curchorem APMC"],
  },
  "North Goa": {
    "Horticulture Corp (Caranzalem, Panaji)": [
      "Horticulture Corp (Caranzalem, Panaji)",
      "Horticulture Corp,Caranzalem, Panaji",
      "Horticulture Corp, Caranzalem, Panaji",
    ],
    "Mapusa": ["Mapusa", "Mapusa APMC"],
    "Pernem": ["Pernem", "Pernem APMC"],
    "Registrar Co Op (Panaji)": [
      "Registrar Co Op (Panaji)",
      "Registrar Co Op,Panaji",
      "Registrar Co Op, Panaji",
    ],
    "Sanquelim": ["Sanquelim", "Sanquelim APMC", "Sankhali", "Sankhalim"],
    "Valpoi": ["Valpoi", "Valpoi APMC", "Valpol", "Valpol APMC"],
  },
  "South Goa": {
    "Margao": ["Margao", "Margao APMC", "Madgaon", "Margoa"],
    "Ponda": ["Ponda", "Ponda APMC"],
  },
};

const GOA_DATAGOV_MARKET_EXACT = {
  "Horticulture Corp (Caranzalem, Panaji)": "Horticulture Corp,Caranzalem, Panaji",
  "Registrar Co Op (Panaji)": "Registrar Co Op,Panaji",
  "Valpoi": "Valpol",
};

const GOA_IGNORED_PLACEHOLDERS = new Set(["kushavati", "northgoa", "southgoa"]);

const GOA_BY_DISTRICT_KEY = new Map();
const GOA_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(GOA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeGoaKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!GOA_OWNER_BY_MARKET_KEY.has(ak)) {
        GOA_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      GOA_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  GOA_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripGoaApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredGoaMarket = (rawMarket, _canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  return GOA_IGNORED_PLACEHOLDERS.has(normalizeGoaKey(stripGoaApmc(s)));
};

const canonicalizeGoaMarket = (canonDist, rawMarket) => {
  if (isIgnoredGoaMarket(rawMarket, canonDist)) return "";
  const stripped = stripGoaApmc(rawMarket);
  const fullKey = normalizeGoaKey(rawMarket);
  const strippedKey = normalizeGoaKey(stripped);

  const distEntry = GOA_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    GOA_OWNER_BY_MARKET_KEY.get(fullKey) ||
    GOA_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = GOA_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveGoaOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredGoaMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeGoaKey(rawMarket);
  const strippedKey = normalizeGoaKey(stripGoaApmc(rawMarket));
  const owners =
    GOA_OWNER_BY_MARKET_KEY.get(fullKey) ||
    GOA_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToGoaDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredGoaMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeGoaKey(rawMarket);
  const strippedKey = normalizeGoaKey(stripGoaApmc(rawMarket));
  const distEntry = GOA_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    GOA_OWNER_BY_MARKET_KEY.get(fullKey) ||
    GOA_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getGoaMarketsForDistrict = (canonDist) => {
  const distEntry = GOA_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getGoaMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeGoaMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = GOA_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getGoaQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = GOA_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getGoaDataGovDistricts = (canonDist, _canonMarket = "") =>
  GOA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getGoaDataGovMarket = (_canonDist, canonMarket) =>
  GOA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  GOA_CANONICAL_DISTRICTS,
  GOA_DISTRICT_ALIASES,
  GOA_DISTRICT_MARKETS,
  isIgnoredGoaMarket,
  canonicalizeGoaMarket,
  resolveGoaOwnerDistrict,
  belongsToGoaDistrict,
  getGoaMarketsForDistrict,
  getGoaMarketAliases,
  getGoaQueryDistrictsForMarket,
  getGoaDataGovDistricts,
  getGoaDataGovMarket,
};
