// Authoritative Arunachal Pradesh (28 Districts including Bichom, Keyi Panyor, Itanagar Capital Complex)
// District & Market catalog, legacy parent-district / typo resolution, and Data.gov.in query tables.

const normalizeArunachalKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const ARUNACHAL_CANONICAL_DISTRICTS = [
  "Anjaw",
  "Bichom",
  "Changlang",
  "Dibang Valley",
  "East Kameng",
  "East Siang",
  "Itanagar Capital Complex",
  "Kamle",
  "Keyi Panyor",
  "Kra Daadi",
  "Kurung Kumey",
  "Lepa Rada",
  "Lohit",
  "Longding",
  "Lower Dibang Valley",
  "Lower Siang",
  "Lower Subansiri",
  "Namsai",
  "Pakke Kessang",
  "Papum Pare",
  "Shi Yomi",
  "Siang",
  "Tawang",
  "Tirap",
  "Upper Siang",
  "Upper Subansiri",
  "West Kameng",
  "West Siang",
];

const ARUNACHAL_DISTRICT_ALIASES = {
  "Dibang Valley": ["Dibang Valley", "Upper Dibang Valley"],
  "Itanagar Capital Complex": [
    "Itanagar Capital Complex",
    "Itanagar",
    "Capital Complex",
    "Capital Complex Itanagar",
  ],
  "Lepa Rada": ["Lepa Rada", "Lepa-Rada", "Leparada"],
  "Pakke Kessang": ["Pakke Kessang", "Pakke-Kessang"],
  "Papum Pare": ["Papum Pare", "Papum Pore", "Papumpare"],
  "Shi Yomi": ["Shi Yomi", "Shi-Yomi"],
};

// Preferred district strings when querying Data.gov.in APIs
const ARUNACHAL_DATAGOV_DISTRICT_QUERIES = {
  "Dibang Valley": ["Dibang Valley", "Upper Dibang Valley"],
  "Itanagar Capital Complex": ["Papum Pore", "Itanagar Capital Complex", "Papum Pare"],
  "Lepa Rada": ["Lepa Rada", "Lepa-Rada"],
  "Pakke Kessang": ["Pakke Kessang", "Pakke-Kessang"],
  "Papum Pare": ["Papum Pare", "Papum Pore"],
  "Shi Yomi": ["Shi Yomi", "Shi-Yomi"],
};

const ARUNACHAL_LEGACY_PARENT_DISTRICTS = {
  "Itanagar Capital Complex": ["Papum Pore", "Papum Pare"],
  "Bichom": ["West Kameng", "East Kameng"],
  "Keyi Panyor": ["Lower Subansiri"],
};

/**
 * Verified clean markets per Arunachal Pradesh district from Data.gov.in historical/live catalogs,
 * deduplicating "X" vs "X APMC" and modernizing old town spellings (Along -> Aalo).
 */
const ARUNACHAL_DISTRICT_MARKETS = {
  "Changlang": {
    "Miao": ["Miao", "Miao APMC"],
  },
  "East Siang": {
    "Pasighat": ["Pasighat", "Pasighat APMC"],
  },
  "Itanagar Capital Complex": {
    "Naharlagun": ["Naharlagun", "Naharlagun APMC"],
  },
  "Lohit": {
    "Tezu": ["Tezu", "Tezu APMC"],
  },
  "Lower Dibang Valley": {
    "Roing": ["Roing", "Roing APMC"],
  },
  "Lower Subansiri": {
    "Ziro": ["Ziro", "Ziro APMC"],
  },
  "Tawang": {
    "Tawang": ["Tawang", "Tawang APMC"],
  },
  "Tirap": {
    "Khonsa": ["Khonsa", "Khonsa APMC"],
  },
  "Upper Subansiri": {
    "Daporijo": ["Daporijo", "Daporijo APMC"],
  },
  "West Kameng": {
    "Bomdila": ["Bomdila", "Bomdila APMC"],
  },
  "West Siang": {
    "Aalo": ["Aalo", "Aalo APMC", "Along", "Along APMC"],
  },
};

const ARUNACHAL_DATAGOV_MARKET_EXACT = {
  "Aalo": "Along",
  "Bomdila": "Bomdila",
  "Daporijo": "Daporijo",
  "Khonsa": "Khonsa",
  "Miao": "Miao",
  "Naharlagun": "Naharlagun",
  "Pasighat": "Pasighat",
  "Roing": "Roing",
  "Tawang": "Tawang",
  "Tezu": "Tezu",
  "Ziro": "Ziro",
};

const ARUNACHAL_BY_DISTRICT_KEY = new Map();
const ARUNACHAL_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(ARUNACHAL_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeArunachalKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!ARUNACHAL_OWNER_BY_MARKET_KEY.has(ak)) {
        ARUNACHAL_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      ARUNACHAL_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  ARUNACHAL_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripArunachalApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const canonicalizeArunachalMarket = (canonDist, rawMarket) => {
  const stripped = stripArunachalApmc(rawMarket);
  if (!stripped) return "";
  const fullKey = normalizeArunachalKey(rawMarket);
  const strippedKey = normalizeArunachalKey(stripped);

  const distEntry = ARUNACHAL_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    ARUNACHAL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ARUNACHAL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = ARUNACHAL_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveArunachalOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket) return canonDist;
  const fullKey = normalizeArunachalKey(rawMarket);
  const strippedKey = normalizeArunachalKey(stripArunachalApmc(rawMarket));
  const owners =
    ARUNACHAL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ARUNACHAL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToArunachalDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  const s = String(rawMarket || "").trim();
  if (!s) return false;
  const fullKey = normalizeArunachalKey(s);
  const strippedKey = normalizeArunachalKey(stripArunachalApmc(s));
  const distEntry = ARUNACHAL_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    ARUNACHAL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ARUNACHAL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getArunachalMarketsForDistrict = (canonDist) => {
  const distEntry = ARUNACHAL_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getArunachalMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeArunachalMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = ARUNACHAL_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getArunachalQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = ARUNACHAL_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getArunachalDataGovDistricts = (canonDist) =>
  ARUNACHAL_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getArunachalDataGovMarket = (_canonDist, canonMarket) =>
  ARUNACHAL_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  ARUNACHAL_CANONICAL_DISTRICTS,
  ARUNACHAL_DISTRICT_ALIASES,
  ARUNACHAL_DISTRICT_MARKETS,
  canonicalizeArunachalMarket,
  resolveArunachalOwnerDistrict,
  belongsToArunachalDistrict,
  getArunachalMarketsForDistrict,
  getArunachalMarketAliases,
  getArunachalQueryDistrictsForMarket,
  getArunachalDataGovDistricts,
  getArunachalDataGovMarket,
};
