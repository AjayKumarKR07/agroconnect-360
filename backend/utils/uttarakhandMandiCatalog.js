// Authoritative Uttarakhand (13 Official Districts)
// District & Market catalog covering all 817,883 Data.gov.in Historical "Uttrakhand" rows +
// 78,287 Historical "Uttarakhand" rows ("Chamoli (Gopeshwar)" -> Chamoli,
// "Dehradoon" -> Dehradun, "Garhwal (Pauri)" -> Pauri Garhwal, "Nanital" -> Nainital,
// "UdhamSinghNagar"/"Udhamsinghnagar" -> Udham Singh Nagar), MongoDB MandiCatalog/MarketPrice,
// UKAPMB statutory APMCs, Kaggle, and CSV datasets.

const normalizeUkKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const UTTARAKHAND_CANONICAL_DISTRICTS = [
  "Almora",
  "Bageshwar",
  "Chamoli",
  "Champawat",
  "Dehradun",
  "Haridwar",
  "Nainital",
  "Pauri Garhwal",
  "Pithoragarh",
  "Rudraprayag",
  "Tehri Garhwal",
  "Udham Singh Nagar",
  "Uttarkashi",
];

const UTTARAKHAND_DISTRICT_ALIASES = {
  "Chamoli": ["Chamoli", "Chamoli (Gopeshwar)", "Gopeshwar"],
  "Dehradun": ["Dehradun", "Dehradoon"],
  "Haridwar": ["Haridwar", "Hardwar"],
  "Nainital": ["Nainital", "Nanital"],
  "Pauri Garhwal": ["Pauri Garhwal", "Garhwal (Pauri)", "Pauri", "Garhwal", "Pauri(Garhwal)"],
  "Tehri Garhwal": ["Tehri Garhwal", "Tehri", "Tehri(Garhwal)", "New Tehri"],
  "Udham Singh Nagar": [
    "Udham Singh Nagar",
    "UdhamSinghNagar",
    "Udhamsinghnagar",
    "Udham SinghNagar",
    "U.S. Nagar",
    "US Nagar",
  ],
  "Uttarkashi": ["Uttarkashi", "Uttar Kashi"],
};

const UTTARAKHAND_DATAGOV_DISTRICT_QUERIES = {
  "Chamoli": ["Chamoli (Gopeshwar)", "Chamoli"],
  "Dehradun": ["Dehradoon", "Dehradun"],
  "Nainital": ["Nanital", "Nainital"],
  "Pauri Garhwal": ["Garhwal (Pauri)", "Pauri Garhwal", "Pauri"],
  "Udham Singh Nagar": ["UdhamSinghNagar", "Udhamsinghnagar", "Udham Singh Nagar"],
};

// Explicit district-level placeholder market keys (district === market CSV seeding artifacts).
// Note: Chamoli and Dehradun host real APMCs ("Chamoli APMC" and "Dehradoon"); Haridwar uses "Haridwar Union".
const UK_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT = new Map([
  ["almora", new Set(["almora"])],
  ["bageshwar", new Set(["bageshwar"])],
  ["chamoli", new Set(["chamoligopeshwar"])],
  ["champawat", new Set(["champawat"])],
  ["nainital", new Set(["nainital", "nanital"])],
  ["paurigarhwal", new Set(["paurigarhwal", "garhwalpauri", "pauri", "garhwal"])],
  ["pithoragarh", new Set(["pithoragarh"])],
  ["rudraprayag", new Set(["rudraprayag"])],
  ["tehrigarhwal", new Set(["tehrigarhwal", "tehri", "newtehri"])],
  ["udhamsinghnagar", new Set(["udhamsinghnagar", "usnagar"])],
  ["uttarkashi", new Set(["uttarkashi"])],
]);

/**
 * Verified Uttarakhand markets across active APMC reporting districts covering all
 * Data.gov.in Historical ("Uttrakhand" & "Uttarakhand"), MongoDB, Kaggle, and CSV entries.
 */
const UTTARAKHAND_DISTRICT_MARKETS = {
  "Chamoli": {
    "Chamoli": ["Chamoli", "Chamoli APMC"],
  },
  "Champawat": {
    "Tanakpur": ["Tanakpur", "Tanakpur APMC"],
  },
  "Dehradun": {
    "Chakrata": ["Chakrata", "Chakrata APMC"],
    "Dehradun": ["Dehradun", "Dehradun APMC", "Dehradoon", "Dehradoon APMC"],
    "Rishikesh": ["Rishikesh", "Rishikesh APMC"],
    "Vikasnagar": ["Vikasnagar", "Vikasnagar APMC", "Vikashnagar", "Vikashnagar APMC"],
  },
  "Haridwar": {
    "Bhagwanpur (Naveen Mandi Sthal)": [
      "Bhagwanpur (Naveen Mandi Sthal)",
      "Bhagwanpur(Naveen Mandi Sthal)",
      "Bhagwanpur(Naveen Mandi Sthal) APMC",
      "Bhagwanpur",
      "Bhagwanpur APMC",
    ],
    "Haridwar Union": ["Haridwar Union", "Haridwar Union APMC", "Haridwar", "Haridwar APMC", "Hardwar Union"],
    "Laksar": ["Laksar", "Laksar APMC", "Lakshar", "Lakshar APMC"],
    "Manglaur": ["Manglaur", "Manglaur APMC", "Manglore", "Manglore APMC"],
    "Roorkee": ["Roorkee", "Roorkee APMC"],
  },
  "Nainital": {
    "Haldwani": ["Haldwani", "Haldwani APMC"],
    "Ramnagar": ["Ramnagar", "Ramnagar APMC"],
  },
  "Pauri Garhwal": {
    "Kotdwar": ["Kotdwar", "Kotdwar APMC", "Kotadwara", "Kotadwara APMC", "Kotdwara", "Kotdwara APMC"],
  },
  "Udham Singh Nagar": {
    "Bazpur": ["Bazpur", "Bazpur APMC"],
    "Gadarpur": ["Gadarpur", "Gadarpur APMC"],
    "Jaspur": ["Jaspur", "Jaspur APMC", "Jaspur(UC)", "Jaspur (UC)", "Jaspur(UC) APMC"],
    "Kashipur": ["Kashipur", "Kashipur APMC"],
    "Khatima": ["Khatima", "Khatima APMC", "Khateema", "Khateema APMC"],
    "Kichha": ["Kichha", "Kichha APMC", "Kicchha", "Kicchha APMC"],
    "Nanakmatta": ["Nanakmatta", "Nanakmatta APMC"],
    "Rudrapur": ["Rudrapur", "Rudrapur APMC"],
    "Sitarganj": ["Sitarganj", "Sitarganj APMC"],
  },
};

const UTTARAKHAND_DATAGOV_MARKET_EXACT = {
  "Bhagwanpur (Naveen Mandi Sthal)": "Bhagwanpur(Naveen Mandi Sthal)",
  "Chamoli": "Chamoli APMC",
  "Dehradun": "Dehradoon",
  "Jaspur": "Jaspur(UC)",
  "Khatima": "Khateema",
  "Kichha": "Kicchha",
  "Kotdwar": "Kotadwara",
  "Laksar": "Lakshar",
};

const stripUkApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const UK_BY_DISTRICT_KEY = new Map();
const UK_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(UTTARAKHAND_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeUkKey(a);
      const ks = normalizeUkKey(stripUkApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!UK_OWNER_BY_MARKET_KEY.has(kk)) UK_OWNER_BY_MARKET_KEY.set(kk, new Set());
        UK_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  UK_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredUttarakhandMarket = (rawMarket, canonDist = "") => {
  const k = normalizeUkKey(rawMarket);
  const ks = normalizeUkKey(stripUkApmc(rawMarket));
  if (!k) return true;
  if (canonDist) {
    const dk = normalizeUkKey(canonDist);
    const blocked = UK_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT.get(dk);
    if (blocked && (blocked.has(k) || blocked.has(ks))) return true;
  }
  return false;
};

const canonicalizeUttarakhandMarket = (canonDist, rawMarket) => {
  if (isIgnoredUttarakhandMarket(rawMarket, canonDist)) return "";
  const stripped = stripUkApmc(rawMarket);
  const fullKey = normalizeUkKey(rawMarket);
  const strippedKey = normalizeUkKey(stripped);

  const distEntry = UK_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    UK_OWNER_BY_MARKET_KEY.get(fullKey) ||
    UK_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = UK_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped || String(rawMarket || "").trim();
};

const resolveUttarakhandOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredUttarakhandMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeUkKey(rawMarket);
  const strippedKey = normalizeUkKey(stripUkApmc(rawMarket));
  const owners =
    UK_OWNER_BY_MARKET_KEY.get(fullKey) ||
    UK_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToUttarakhandDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredUttarakhandMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeUkKey(rawMarket);
  const strippedKey = normalizeUkKey(stripUkApmc(rawMarket));
  const distEntry = UK_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    UK_OWNER_BY_MARKET_KEY.get(fullKey) ||
    UK_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getUttarakhandMarketsForDistrict = (canonDist) => {
  const distEntry = UK_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getUttarakhandMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeUttarakhandMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = UK_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const base = stripUkApmc(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, base, `${base} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getUttarakhandQueryDistrictsForMarket = (canonDist, _rawMarket = "", baseDistrictAliases = []) =>
  [...new Set(baseDistrictAliases.filter(Boolean))];

const getUttarakhandDataGovDistricts = (canonDist) =>
  UTTARAKHAND_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getUttarakhandDataGovMarket = (_canonDist, canonMarket) =>
  UTTARAKHAND_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  UTTARAKHAND_CANONICAL_DISTRICTS,
  UTTARAKHAND_DISTRICT_ALIASES,
  UTTARAKHAND_DISTRICT_MARKETS,
  isIgnoredUttarakhandMarket,
  canonicalizeUttarakhandMarket,
  resolveUttarakhandOwnerDistrict,
  belongsToUttarakhandDistrict,
  getUttarakhandMarketsForDistrict,
  getUttarakhandMarketAliases,
  getUttarakhandQueryDistrictsForMarket,
  getUttarakhandDataGovDistricts,
  getUttarakhandDataGovMarket,
};
