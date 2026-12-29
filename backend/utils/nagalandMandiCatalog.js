// Authoritative Nagaland (17 Official Districts including Meluri notified Nov 2024)
// District & Market catalog, Data.gov.in Historical query mappings
// (Tsemenyu -> Tseminyu, Nuiland -> Niuland, Kipheri -> Kiphire, Tenning -> Tening, Pfatsero -> Pfutsero),
// Jalukie (Kohima -> Peren) & Niuland (Dimapur -> Niuland) ownership splits, and placeholder cleanup.

const normalizeNlKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const NAGALAND_CANONICAL_DISTRICTS = [
  "Chumoukedima",
  "Dimapur",
  "Kiphire",
  "Kohima",
  "Longleng",
  "Meluri",
  "Mokokchung",
  "Mon",
  "Niuland",
  "Noklak",
  "Peren",
  "Phek",
  "Shamator",
  "Tseminyu",
  "Tuensang",
  "Wokha",
  "Zunheboto",
];

const NAGALAND_DISTRICT_ALIASES = {
  "Chumoukedima": ["Chumoukedima", "Chümoukedima", "Chumukedima"],
  "Niuland": ["Niuland", "Nuiland"],
  "Tseminyu": ["Tseminyu", "Tseminyü", "Tsemenyu"],
  "Zunheboto": ["Zunheboto", "Zünheboto"],
};

const NAGALAND_DATAGOV_DISTRICT_QUERIES = {
  "Chumoukedima": ["Dimapur", "Chumoukedima"],
  "Meluri": ["Phek", "Meluri"],
  "Niuland": ["Dimapur", "Niuland"],
  "Noklak": ["Tuensang", "Noklak"],
  "Shamator": ["Tuensang", "Shamator"],
  "Tseminyu": ["Tsemenyu", "Tseminyu", "Kohima"],
};

const NAGALAND_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Jalukie": ["Kohima", "Peren"],
  "Niuland": ["Dimapur", "Niuland"],
};

const NAGALAND_LEGACY_PARENT_DISTRICTS = {
  "Chumoukedima": ["Dimapur"],
  "Meluri": ["Phek"],
  "Niuland": ["Dimapur"],
  "Noklak": ["Tuensang"],
  "Peren": ["Kohima"],
  "Shamator": ["Tuensang"],
  "Tseminyu": ["Tsemenyu", "Kohima"],
};

// Districts where district === market ONLY reflects blank-market CSV seeding placeholders
const NL_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "mokokchung",
  "peren",
  "wokha",
]);

/**
 * Verified Nagaland markets covering all 91,598 Data.gov.in Historical records,
 * NSAMB statutory APMCs, MongoDB MarketPrice, and Kaggle: assigns Jalukie -> Peren
 * and Niuland -> Niuland, maps "Tsemenyu" -> Tseminyu, and normalizes Kipheri/Tenning/Pfatsero.
 */
const NAGALAND_DISTRICT_MARKETS = {
  "Dimapur": {
    "Dimapur": ["Dimapur", "Dimapur APMC"],
  },
  "Kiphire": {
    "Kiphire": ["Kiphire", "Kiphire APMC", "Kipheri", "Kipheri APMC"],
  },
  "Kohima": {
    "Khuzama": ["Khuzama"],
    "Kohima": ["Kohima", "Kohima APMC"],
  },
  "Longleng": {
    "Longleng": ["Longleng", "Longleng APMC"],
  },
  "Mokokchung": {
    "Mangkolemba": ["Mangkolemba", "Mangkolemba APMC"],
    "Mokokchung Town": ["Mokokchung Town", "Mokokchung Town APMC"],
    "Tuli": ["Tuli", "Tuli APMC"],
  },
  "Mon": {
    "Mon": ["Mon", "Mon APMC"],
    "Naginimora": ["Naginimora"],
  },
  "Niuland": {
    "Niuland": ["Niuland", "Niuland APMC", "Nuiland", "Nuiland APMC"],
  },
  "Peren": {
    "Jalukie": ["Jalukie", "Jalukie APMC"],
    "Tening": ["Tening", "Tening APMC", "Tenning", "Tenning APMC"],
  },
  "Phek": {
    "Pfutsero": ["Pfutsero", "Pfutsero APMC", "Pfatsero", "Pfatsero APMC"],
    "Phek": ["Phek", "Phek APMC"],
  },
  "Tseminyu": {
    "Tseminyu": ["Tseminyu", "Tseminyu APMC", "Tsemenyu", "Tsemenyu APMC"],
  },
  "Tuensang": {
    "Tuensang": ["Tuensang", "Tuensang APMC"],
  },
  "Wokha": {
    "Baghty": ["Baghty", "Baghty APMC"],
    "Wokha Town": ["Wokha Town", "Wokha Town APMC"],
  },
  "Zunheboto": {
    "Ghathashi": ["Ghathashi", "Ghathashi APMC"],
    "Zunheboto": ["Zunheboto", "Zunheboto APMC"],
  },
};

const NAGALAND_DATAGOV_MARKET_EXACT = {
  "Kiphire": "Kipheri",
  "Niuland": "Nuiland",
  "Pfutsero": "Pfatsero",
  "Tening": "Tenning",
  "Tseminyu": "Tsemenyu",
};

const stripNlApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const NL_BY_DISTRICT_KEY = new Map();
const NL_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(NAGALAND_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeNlKey(a);
      const ks = normalizeNlKey(stripNlApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!NL_OWNER_BY_MARKET_KEY.has(kk)) NL_OWNER_BY_MARKET_KEY.set(kk, new Set());
        NL_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  NL_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredNagalandMarket = (rawMarket, canonDist = "") => {
  const k = normalizeNlKey(rawMarket);
  if (!k) return true;
  if (canonDist && NL_BLANK_PLACEHOLDER_DISTRICTS.has(normalizeNlKey(canonDist))) {
    if (k === normalizeNlKey(canonDist)) return true;
  }
  return false;
};

const canonicalizeNagalandMarket = (canonDist, rawMarket) => {
  if (isIgnoredNagalandMarket(rawMarket, canonDist)) return "";
  const stripped = stripNlApmc(rawMarket);
  const fullKey = normalizeNlKey(rawMarket);
  const strippedKey = normalizeNlKey(stripped);

  const distEntry = NL_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    NL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    NL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = NL_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveNagalandOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredNagalandMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeNlKey(rawMarket);
  const strippedKey = normalizeNlKey(stripNlApmc(rawMarket));
  const owners =
    NL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    NL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToNagalandDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredNagalandMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeNlKey(rawMarket);
  const strippedKey = normalizeNlKey(stripNlApmc(rawMarket));
  const distEntry = NL_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    NL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    NL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getNagalandMarketsForDistrict = (canonDist) => {
  const distEntry = NL_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getNagalandMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeNagalandMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = NL_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getNagalandQueryDistrictsForMarket = (canonDist, _rawMarket = "", baseDistrictAliases = []) => {
  const extraDist = NAGALAND_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extraDist].filter(Boolean))];
};

const getNagalandDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && NAGALAND_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return NAGALAND_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return NAGALAND_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getNagalandDataGovMarket = (_canonDist, canonMarket) =>
  NAGALAND_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  NAGALAND_CANONICAL_DISTRICTS,
  NAGALAND_DISTRICT_ALIASES,
  NAGALAND_DISTRICT_MARKETS,
  isIgnoredNagalandMarket,
  canonicalizeNagalandMarket,
  resolveNagalandOwnerDistrict,
  belongsToNagalandDistrict,
  getNagalandMarketsForDistrict,
  getNagalandMarketAliases,
  getNagalandQueryDistrictsForMarket,
  getNagalandDataGovDistricts,
  getNagalandDataGovMarket,
};
