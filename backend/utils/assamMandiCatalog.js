// Authoritative Assam (35 Districts including Bajali & renamed Sribhumi)
// District & Market catalog, legacy parent-district / typo resolution, and Data.gov.in query tables.

const normalizeAssamKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const ASSAM_CANONICAL_DISTRICTS = [
  "Bajali",
  "Baksa",
  "Barpeta",
  "Biswanath",
  "Bongaigaon",
  "Cachar",
  "Charaideo",
  "Chirang",
  "Darrang",
  "Dhemaji",
  "Dhubri",
  "Dibrugarh",
  "Dima Hasao",
  "Goalpara",
  "Golaghat",
  "Hailakandi",
  "Hojai",
  "Jorhat",
  "Kamrup",
  "Kamrup Metropolitan",
  "Karbi Anglong",
  "Kokrajhar",
  "Lakhimpur",
  "Majuli",
  "Morigaon",
  "Nagaon",
  "Nalbari",
  "Sivasagar",
  "Sonitpur",
  "South Salmara-Mankachar",
  "Sribhumi",
  "Tamulpur",
  "Tinsukia",
  "Udalguri",
  "West Karbi Anglong",
];

const ASSAM_DISTRICT_ALIASES = {
  "Dima Hasao": ["Dima Hasao", "North Cachar Hills", "NC Hills"],
  "Kamrup": ["Kamrup", "Kamrup Rural"],
  "Kamrup Metropolitan": ["Kamrup Metropolitan", "Kamrup Metro", "Guwahati"],
  "Morigaon": ["Morigaon", "Marigaon"],
  "Nagaon": ["Nagaon", "Nowgong"],
  "Sivasagar": ["Sivasagar", "Sibsagar"],
  "South Salmara-Mankachar": [
    "South Salmara-Mankachar",
    "South Salmara",
    "South Salmara Mankachar",
  ],
  "Sribhumi": ["Sribhumi", "Karimganj"],
};

// Preferred district strings when querying Data.gov.in APIs
const ASSAM_DATAGOV_DISTRICT_QUERIES = {
  "Bongaigaon": ["BONGAIGAON", "Bongaigaon"],
  "Chirang": ["Bongaigaon", "Chirang"],
  "Dima Hasao": ["Dima Hasao", "North Cachar Hills"],
  "Hojai": ["Hojai", "Nagaon"],
  "Kamrup Metropolitan": ["Kamrup", "Kamrup Metropolitan"],
  "Morigaon": ["Morigaon", "Marigaon"],
  "Nagaon": ["Nagaon", "Nowgong"],
  "Sivasagar": ["Sibsagar", "Sivasagar"],
  "South Salmara-Mankachar": ["South Salmara-Mankachar", "South Salmara"],
  "Sribhumi": ["Karimganj", "Sribhumi"],
  "Tamulpur": ["Kamrup", "Tamulpur", "Nalbari", "Baksa"],
};

const ASSAM_LEGACY_PARENT_DISTRICTS = {
  "Chirang": ["Bongaigaon"],
  "Hojai": ["Nagaon"],
  "Kamrup Metropolitan": ["Kamrup"],
  "Sribhumi": ["Karimganj"],
  "Tamulpur": ["Kamrup", "Nalbari", "Baksa"],
};

/**
 * Verified clean markets per Assam district across Data.gov.in, MongoDB MandiCatalog, and Kaggle,
 * fixing misspellings (Bongiagaon -> Bongaigaon, Kumrikata -> Kumarikata), merging duplicates
 * (Gandhimaidan APMC + SMY), reassigning split districts (Bijni -> Chirang, Lanka -> Hojai,
 * Goreswar & Kumarikata -> Tamulpur, Pamohi -> Kamrup Metropolitan), and removing UP/blank placeholders.
 */
const ASSAM_DISTRICT_MARKETS = {
  "Barpeta": {
    "Bohorihat": ["Bohorihat", "Bohorihat APMC"],
    "Howly": ["Howly", "Howly APMC"],
  },
  "Bongaigaon": {
    "Bongaigaon": ["Bongaigaon", "Bongaigaon APMC", "Bongiagaon"],
  },
  "Cachar": {
    "Cachar": ["Cachar", "Cachar APMC"],
  },
  "Chirang": {
    "Bijni": ["Bijni", "Bijni APMC"],
  },
  "Darrang": {
    "Kharupetia": ["Kharupetia", "Kharupetia APMC"],
  },
  "Dhemaji": {
    "Silapathar": ["Silapathar", "Silapathar APMC"],
  },
  "Dhubri": {
    "Bilasipara": ["Bilasipara", "Bilasipara APMC"],
    "Gauripur": ["Gauripur", "Gauripur APMC"],
  },
  "Dibrugarh": {
    "Dibrugarh": ["Dibrugarh", "Dibrugarh APMC"],
  },
  "Goalpara": {
    "Goalpara": ["Goalpara", "Goalpara APMC"],
  },
  "Golaghat": {
    "Golaghat": ["Golaghat", "Golaghat APMC"],
  },
  "Hailakandi": {
    "Hailakandi": ["Hailakandi", "Hailakandi APMC"],
  },
  "Hojai": {
    "Gandhimaidan (Hojai)": [
      "Gandhimaidan (Hojai)",
      "Gandhimaidan",
      "Gandhimaidan APMC",
      "Gandhimaidan SMY, Hojai",
    ],
    "Lanka": ["Lanka", "Lanka APMC"],
  },
  "Jorhat": {
    "Jorhat": ["Jorhat", "Jorhat APMC"],
  },
  "Kamrup": {
    "Uparhali": ["Uparhali", "Uparhali APMC", "P.O. Uparhali Guwahati"],
  },
  "Kamrup Metropolitan": {
    "Pamohi (Garchuk)": [
      "Pamohi (Garchuk)",
      "Pamohi(garchuk)",
      "Pamohi (Garchuk) APMC",
    ],
  },
  "Karbi Anglong": {
    "Diphu": ["Diphu", "Diphu APMC"],
    "Manja": ["Manja", "Manja APMC"],
    "Sariahjan": ["Sariahjan", "Sariahjan APMC"],
  },
  "Kokrajhar": {
    "Srirampur": ["Srirampur", "Srirampur APMC"],
  },
  "Lakhimpur": {
    "North Lakhimpur": ["North Lakhimpur", "North Lakhimpur APMC"],
  },
  "Morigaon": {
    "Moirabari": ["Moirabari", "Moirabari APMC"],
  },
  "Nagaon": {
    "Dhing": ["Dhing", "Dhing APMC"],
  },
  "Nalbari": {
    "Dhamdhama": ["Dhamdhama", "Dhamdhama APMC"],
    "Nalbari": ["Nalbari", "Nalbari APMC"],
  },
  "Sivasagar": {
    "Sivasagar": ["Sivasagar", "Sivasagar APMC", "Sibsagar", "Sibsagar APMC"],
  },
  "Sonitpur": {
    "Bindukuri": ["Bindukuri", "Bindukuri APMC"],
    "Dhekiajuli": ["Dhekiajuli", "Dhekiajuli APMC"],
  },
  "Sribhumi": {
    "Sribhumi": ["Sribhumi", "Sribhumi APMC", "Karimganj", "Karimganj APMC"],
  },
  "Tamulpur": {
    "Goreswar": ["Goreswar", "Goreswar APMC"],
    "Kumarikata": ["Kumarikata", "Kumarikata APMC", "Kumrikata"],
  },
  "Tinsukia": {
    "Tinsukia": ["Tinsukia", "Tinsukia APMC"],
  },
};

const ASSAM_DATAGOV_MARKET_EXACT = {
  "Bijni": "Bijni APMC",
  "Bongaigaon": "Bongiagaon",
  "Gandhimaidan (Hojai)": "Gandhimaidan APMC",
  "Moirabari": "Moirabari APMC",
  "Sivasagar": "Sibsagar",
  "Sribhumi": "Karimganj",
  "Uparhali": "P.O. Uparhali Guwahati",
};

// Fake placeholders / UP Lakhimpur Kheri rows mislabeled under Assam
const IGNORED_ASSAM_MARKET_KEYS = new Set([
  "golagokarnath",
  "paliakala",
  "lakhimpur",
  "kamrup",
  "sonitpur",
]);

const ASSAM_BY_DISTRICT_KEY = new Map();
const ASSAM_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(ASSAM_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeAssamKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!ASSAM_OWNER_BY_MARKET_KEY.has(ak)) {
        ASSAM_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      ASSAM_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  ASSAM_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripAssamApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredAssamMarket = (rawMarket, canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  const k = normalizeAssamKey(stripAssamApmc(s));
  if (IGNORED_ASSAM_MARKET_KEYS.has(k)) return true;
  // Kaggle blank-market placeholder "Dhubri" under Dhubri (real markets: Bilasipara, Gauripur)
  if (canonDist === "Dhubri" && k === "dhubri") return true;
  return false;
};

const canonicalizeAssamMarket = (canonDist, rawMarket) => {
  if (isIgnoredAssamMarket(rawMarket, canonDist)) return "";
  const stripped = stripAssamApmc(rawMarket);
  const fullKey = normalizeAssamKey(rawMarket);
  const strippedKey = normalizeAssamKey(stripped);

  const distEntry = ASSAM_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    ASSAM_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ASSAM_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = ASSAM_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveAssamOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredAssamMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeAssamKey(rawMarket);
  const strippedKey = normalizeAssamKey(stripAssamApmc(rawMarket));
  const owners =
    ASSAM_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ASSAM_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToAssamDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredAssamMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeAssamKey(rawMarket);
  const strippedKey = normalizeAssamKey(stripAssamApmc(rawMarket));
  const distEntry = ASSAM_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    ASSAM_OWNER_BY_MARKET_KEY.get(fullKey) ||
    ASSAM_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getAssamMarketsForDistrict = (canonDist) => {
  const distEntry = ASSAM_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getAssamMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeAssamMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = ASSAM_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getAssamQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = ASSAM_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getAssamDataGovDistricts = (canonDist) =>
  ASSAM_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getAssamDataGovMarket = (_canonDist, canonMarket) =>
  ASSAM_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  ASSAM_CANONICAL_DISTRICTS,
  ASSAM_DISTRICT_ALIASES,
  ASSAM_DISTRICT_MARKETS,
  isIgnoredAssamMarket,
  canonicalizeAssamMarket,
  resolveAssamOwnerDistrict,
  belongsToAssamDistrict,
  getAssamMarketsForDistrict,
  getAssamMarketAliases,
  getAssamQueryDistrictsForMarket,
  getAssamDataGovDistricts,
  getAssamDataGovMarket,
};
