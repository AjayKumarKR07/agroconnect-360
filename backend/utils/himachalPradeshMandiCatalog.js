// Authoritative Himachal Pradesh (12 Official Districts)
// District & Market catalog, Data.gov.in legacy spellings/cross-district queries,
// and Agmarknet / e-NAM aliases. Also strips Uttar Pradesh Hamirpur markets
// ("Bharuasumerpur", "Kurara", "Maudaha", "Muskara", "Raath") mistakenly stored
// under Himachal Pradesh / Hamirpur in seeded DB & Kaggle data.

const normalizeHpKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const HIMACHAL_CANONICAL_DISTRICTS = [
  "Bilaspur",
  "Chamba",
  "Hamirpur",
  "Kangra",
  "Kinnaur",
  "Kullu",
  "Lahaul and Spiti",
  "Mandi",
  "Shimla",
  "Sirmaur",
  "Solan",
  "Una",
];

const HIMACHAL_DISTRICT_ALIASES = {
  "Kullu": ["Kullu", "Kulu"],
  "Lahaul and Spiti": [
    "Lahaul and Spiti",
    "Lahaul & Spiti",
    "Lahul and Spiti",
    "Lahul & Spiti",
    "Lahaul-Spiti",
  ],
  "Shimla": ["Shimla", "Simla"],
  "Sirmaur": ["Sirmaur", "Sirmore", "Sirmour"],
};

const HIMACHAL_DATAGOV_DISTRICT_QUERIES = {
  "Sirmaur": ["Sirmore", "Sirmaur"],
};

const HIMACHAL_DATAGOV_MARKET_PARENT_DISTRICT = {
  // Data.gov.in / Agmarknet stores Rajgarh (a Sirmaur district tehsil) under District="Solan"
  "Rajgarh": ["Solan", "Sirmore"],
};

const HIMACHAL_LEGACY_PARENT_DISTRICTS = {
  "Kinnaur": ["Shimla"],
  "Lahaul and Spiti": ["Kullu"],
};

const HIMACHAL_MARKET_QUERY_DISTRICTS = {
  "Rajgarh": ["Solan"],
};

// Markets belonging to Hamirpur (Uttar Pradesh) misfiled under Himachal Pradesh / Hamirpur
const IGNORED_HP_MARKETS = new Set([
  "bharuasumerpur",
  "kurara",
  "maudaha",
  "muskara",
  "raath",
  "rath",
]);

/**
 * Verified Himachal Pradesh markets across all 12 districts combining Data.gov.in Live (e-NAM PMY/SMY),
 * Data.gov.in Historical, MongoDB MandiCatalog/MarketPrice, and HPSAMB official APMC yards.
 */
const HIMACHAL_DISTRICT_MARKETS = {
  "Bilaspur": {
    "Bilaspur": ["Bilaspur", "Bilaspur APMC"],
    "Ghumarwin": ["Ghumarwin", "Ghumarwin APMC", "SMY Ghumarwin"],
    "Namhol": ["Namhol", "Namhol(Bilaspur)", "Namhol (Bilaspur)", "SMY Namhol"],
  },
  "Chamba": {
    "Banikhet": ["Banikhet", "Banikhet APMC", "SMY Banikhet"],
    "Chamba": ["Chamba", "Chamba APMC", "PMY Chamba"],
  },
  "Hamirpur": {
    "Hamirpur": ["Hamirpur", "Hamirpur APMC", "PMY Hamirpur"],
    "Nadaun": [
      "Nadaun",
      "Hamirpur(Nadaun)",
      "Hamirpur (Nadaun)",
      "Hamirpur(nadaun)",
      "SMY Nadaun",
    ],
  },
  "Kangra": {
    "Baijnath": [
      "Baijnath",
      "Kangra(Baijnath)",
      "Kangra (Baijnath)",
      "Kangra(baijnath)",
      "SMY Baijnath",
    ],
    "Dharamshala": ["Dharamshala", "Dharamshala APMC", "Dharmshala", "SMY Dharamshala"],
    "Jaisinghpur": [
      "Jaisinghpur",
      "Kangra(Jaisinghpur)",
      "Kangra (Jaisinghpur)",
      "Kangra(jaisinghpur)",
      "SMY Jaisinghpur",
    ],
    "Jassur": [
      "Jassur",
      "Jassour",
      "Kangra(Jassour)",
      "Kangra (Jassour)",
      "Kangra(jassour)",
      "SMY Jassur",
    ],
    "Kangra": ["Kangra", "Kangra APMC", "PMY Kangra"],
    "Nagrota Bagwan": [
      "Nagrota Bagwan",
      "Kangra(Nagrota Bagwan)",
      "Kangra (Nagrota Bagwan)",
      "Kangra(nagrota Bagwan)",
      "SMY Nagrota Bagwan",
    ],
    "Palampur": ["Palampur", "Palampur APMC", "SMY Palampur"],
  },
  "Kinnaur": {
    "Tapri": ["Tapri", "Tapri APMC", "SMY Tapri", "Kinnaur (Tapri)", "Kinnaur"],
  },
  "Kullu": {
    "Bandrol": ["Bandrol", "Bandrol APMC", "SMY Bandrol"],
    "Bhuntar": ["Bhuntar", "Bhuntar APMC", "Bhunter", "SMY Bhuntar"],
    "Chauri Bihal": [
      "Chauri Bihal",
      "Kullu(Chauri Bihal)",
      "Kullu (Chauri Bihal)",
      "Kullu(chauri Bihal)",
    ],
    "Khegsu": ["Khegsu", "Khegsu APMC", "SMY Khegsu"],
    "Kullu": ["Kullu", "Kullu APMC", "PMY Kullu", "Kulu"],
    "Patlikuhal": [
      "Patlikuhal",
      "Patli Kuhal",
      "Kullu(Patli Kuhal)",
      "Kullu (Patli Kuhal)",
      "SMY Patlikuhal",
    ],
  },
  "Lahaul and Spiti": {
    "Kaza": ["Kaza", "Kaza APMC"],
    "Keylong": ["Keylong", "Keylong APMC", "Lahaul and Spiti"],
  },
  "Mandi": {
    "Chail Chowk": ["Chail Chowk", "Chail Chowk APMC", "SMY Chail Chowk"],
    "Dhanotu": ["Dhanotu", "Dhanotu (Mandi)", "Dhanotu(Mandi)", "SMY Dhanotu"],
    "Jogindernagar": ["Jogindernagar", "Joginder Nagar", "SMY Jogindernagar"],
    "Mandi": [
      "Mandi",
      "Mandi APMC",
      "Mandi(Mandi)",
      "Mandi (Mandi)",
      "Mandi(mandi)",
      "PMY Kangni Mandi",
      "Kangni Mandi",
    ],
    "Sundernagar": ["Sundernagar", "Sunder Nagar", "Sundernagar APMC"],
    "Takoli": ["Takoli", "Mandi(Takoli)", "Mandi (Takoli)", "Mandi(takoli)", "SMY Takoli"],
  },
  "Shimla": {
    "Nerwa": [
      "Nerwa",
      "Shimla and Kinnaur(Nerwa)",
      "Shimla And Kinnaur (Nerwa)",
      "Shimla And Kinnaur(nerwa)",
      "SMY Nerwa",
    ],
    "Parala": ["Parala", "Parala APMC", "Shimla and Kinnaur(Parala)"],
    "Rampur": [
      "Rampur",
      "Rampur Bushahr",
      "Shimla and Kinnaur(Rampur)",
      "Shimla And Kinnaur (Rampur)",
      "Shimla And Kinnaur(rampur)",
    ],
    "Rohru": ["Rohru", "Rohroo", "Rohroo APMC", "SMY Rohroo", "SMY Rohru"],
    "Shimla": ["Shimla", "Shimla APMC", "PMY Shimla", "Dhalli", "Simla"],
    "Theog": [
      "Theog",
      "Shimla and Kinnaur(Theog)",
      "Shimla And Kinnaur (Theog)",
      "SMY Theog",
    ],
  },
  "Sirmaur": {
    "Bagthan": ["Bagthan", "Sirmour(Bagthan)", "Sirmour (Bagthan)"],
    "Nahan": ["Nahan", "Nahan APMC", "PMY Nahan"],
    "Paonta Sahib": ["Paonta Sahib", "Paonta Sahib APMC", "SMY Paonta Sahib"],
    "Rajgarh": ["Rajgarh", "Solan(Rajgarh)", "Solan (Rajgarh)", "SMY Rajgarh"],
    "Sarahan": ["Sarahan", "Sirmour(sarahan)", "Sirmour(Sarahan)", "Sirmour (Sarahan)"],
  },
  "Solan": {
    "Banalgi": ["Banalgi", "Solan(Banalgi)", "Solan (Banalgi)"],
    "Chakki Ka Mor": [
      "Chakki Ka Mor",
      "ChakkikaMor",
      "Solan(ChakkikaMor)",
      "Solan (ChakkikaMor)",
    ],
    "Dharampur": ["Dharampur", "Dharampur APMC", "SMY Dharampur"],
    "Nalagarh": [
      "Nalagarh",
      "Solan(Nalagarh)",
      "Solan (Nalagarh)",
      "Solan(nalagarh)",
      "SMY Nalagarh",
    ],
    "Parwanoo": ["Parwanoo", "Solan(Parwanoo)", "Solan (Parwanoo)", "SMY Parwanoo"],
    "Solan": ["Solan", "Solan APMC", "PMY Solan", "Kather"],
  },
  "Una": {
    "Santoshgarh": ["Santoshgarh", "Santoshgarah", "Santoshgarh APMC", "SMY Santoshgarh"],
    "Takarla": ["Takarla", "Takarla APMC", "SMY Takarla"],
    "Una": ["Una", "Una APMC", "PMY Una"],
  },
};

const HIMACHAL_DATAGOV_MARKET_EXACT = {
  "Bagthan": "Sirmour(Bagthan)",
  "Baijnath": "Kangra(Baijnath)",
  "Banalgi": "Solan(Banalgi)",
  "Chakki Ka Mor": "Solan(ChakkikaMor)",
  "Chauri Bihal": "Kullu(Chauri Bihal)",
  "Dhanotu": "Dhanotu (Mandi)",
  "Jaisinghpur": "Kangra(Jaisinghpur)",
  "Jassur": "Kangra(Jassour)",
  "Mandi": "Mandi(Mandi)",
  "Nadaun": "Hamirpur(Nadaun)",
  "Nagrota Bagwan": "Kangra(Nagrota Bagwan)",
  "Nalagarh": "Solan(Nalagarh)",
  "Namhol": "Namhol(Bilaspur)",
  "Nerwa": "Shimla and Kinnaur(Nerwa)",
  "Parwanoo": "Solan(Parwanoo)",
  "Patlikuhal": "Kullu(Patli Kuhal)",
  "Rajgarh": "Solan(Rajgarh)",
  "Rampur": "Shimla and Kinnaur(Rampur)",
  "Rohru": "Rohroo",
  "Sarahan": "Sirmour(sarahan)",
  "Takoli": "Mandi(Takoli)",
  "Theog": "Shimla and Kinnaur(Theog)",
};

const HP_BY_DISTRICT_KEY = new Map();
const HP_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(HIMACHAL_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeHpKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!HP_OWNER_BY_MARKET_KEY.has(ak)) {
        HP_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      HP_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  HP_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripHpPrefixSuffix = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/^(PMY|SMY)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredHimachalMarket = (rawMarket, _canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  const k = normalizeHpKey(stripHpPrefixSuffix(s));
  return IGNORED_HP_MARKETS.has(k);
};

const canonicalizeHimachalMarket = (canonDist, rawMarket) => {
  if (isIgnoredHimachalMarket(rawMarket, canonDist)) return "";
  const stripped = stripHpPrefixSuffix(rawMarket);
  const fullKey = normalizeHpKey(rawMarket);
  const strippedKey = normalizeHpKey(stripped);

  const distEntry = HP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    HP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    HP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = HP_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveHimachalOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredHimachalMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeHpKey(rawMarket);
  const strippedKey = normalizeHpKey(stripHpPrefixSuffix(rawMarket));
  const owners =
    HP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    HP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToHimachalDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredHimachalMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeHpKey(rawMarket);
  const strippedKey = normalizeHpKey(stripHpPrefixSuffix(rawMarket));
  const distEntry = HP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    HP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    HP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getHimachalMarketsForDistrict = (canonDist) => {
  const distEntry = HP_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getHimachalMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeHimachalMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = HP_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getHimachalQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeHimachalMarket(canonDist, rawMarket) : "";
  const extraDist = HIMACHAL_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? HIMACHAL_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getHimachalDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && HIMACHAL_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return HIMACHAL_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return HIMACHAL_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getHimachalDataGovMarket = (_canonDist, canonMarket) =>
  HIMACHAL_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  HIMACHAL_CANONICAL_DISTRICTS,
  HIMACHAL_DISTRICT_ALIASES,
  HIMACHAL_DISTRICT_MARKETS,
  isIgnoredHimachalMarket,
  canonicalizeHimachalMarket,
  resolveHimachalOwnerDistrict,
  belongsToHimachalDistrict,
  getHimachalMarketsForDistrict,
  getHimachalMarketAliases,
  getHimachalQueryDistrictsForMarket,
  getHimachalDataGovDistricts,
  getHimachalDataGovMarket,
};
