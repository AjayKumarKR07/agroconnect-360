const { ALL_INDIA_STATES, POPULAR_DISTRICTS } = require("./indiaData");
const escapeRegex = require("./escapeRegex");

const cleanLabel = (value) => {
  if (!value) return "";
  return String(value)
    .replace(/\s*,\s*/g, ", ")
    .replace(/\.([A-Za-z])/g, ". $1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/([^\s(])\(/g, "$1 (")
    .replace(/Uzhavar\s+Santhai/gi, "Uzhavar Sandhai")
    .replace(/\bIi\b/g, "II")
    .replace(/\bIii\b/g, "III")
    .replace(/\s+/g, " ")
    .trim();
};

const normalizeKey = (value) => {
  return cleanLabel(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");
};

const toCleanTitleCase = (value) => {
  const cleaned = cleanLabel(value);
  if (!cleaned) return "";
  // Preserve mixed-case labels that aren't all-lowercase or all-uppercase
  const isAllUpper = cleaned === cleaned.toUpperCase() && cleaned !== cleaned.toLowerCase();
  const isAllLower = cleaned === cleaned.toLowerCase() && cleaned !== cleaned.toUpperCase();
  if (!isAllUpper && !isAllLower) return cleaned;
  return cleaned
    .toLowerCase()
    .replace(/(^|[\s(/,-])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
};

/**
 * Matches clean display values against raw strings with inconsistent spacing/parens.
 * Example: "Kurichi (Uzhavar Sandhai)" matches "Kurichi(Uzhavar Sandhai )".
 */
const buildFlexibleRegex = (value) => {
  const cleaned = cleanLabel(value);
  if (!cleaned) return null;
  let pattern = escapeRegex(cleaned);
  pattern = pattern.replace(/\\\(/g, "\\s*\\(\\s*");
  pattern = pattern.replace(/\\\)/g, "\\s*\\)\\s*");
  pattern = pattern.replace(/,\s*/g, "\\s*,\\s*");
  pattern = pattern.replace(/\s+/g, "\\s+");
  pattern = pattern.replace(/(\s|\\s\*)+$/g, "\\s*");
  return new RegExp(`^\\s*${pattern}\\s*$`, "i");
};

const buildRegexListFilter = (values) => {
  const regexes = [...new Set((values || []).filter(Boolean).map(cleanLabel))]
    .map(buildFlexibleRegex)
    .filter(Boolean);
  if (regexes.length === 0) return null;
  return regexes.length === 1 ? regexes[0] : { $in: regexes };
};

// ════════════════════════════════════════════════════════════════════════════
// STATE ALIASES & CANONICALIZATION
// ════════════════════════════════════════════════════════════════════════════

const EXCLUDED_STATE_KEYS = new Set([
  "andamanandnicobarislands",
  "andamanandnicobar",
  "chandigarh",
  "dadraandnagarhavelianddamananddiu",
  "dadraandnagarhaveli",
  "damananddiu",
  "jammuandkashmir",
  "jandk",
  "jk",
  "ladakh",
  "lakshadweep",
  "laksadweep",
  "puducherry",
  "pondicherry",
]);

const STATE_ALIAS_GROUPS = {
  "Chhattisgarh": ["Chhattisgarh", "Chattisgarh", "Chhatisgarh"],
  "Delhi": ["Delhi", "NCT of Delhi", "New Delhi", "Delhi (NCT)"],
  "Odisha": ["Odisha", "Orissa"],
  "Tamil Nadu": ["Tamil Nadu", "Tamilnadu"],
  "Telangana": ["Telangana", "Telengana"],
  "Uttarakhand": ["Uttarakhand", "Uttaranchal", "Uttrakhand"],
};

const STATE_BY_KEY = new Map();
const STATE_ALIASES_BY_CANONICAL = new Map();

for (const st of ALL_INDIA_STATES) {
  const key = normalizeKey(st);
  STATE_BY_KEY.set(key, st);
  if (!STATE_ALIASES_BY_CANONICAL.has(st)) {
    STATE_ALIASES_BY_CANONICAL.set(st, new Set([st]));
  }
}

for (const [canonical, aliases] of Object.entries(STATE_ALIAS_GROUPS)) {
  if (!STATE_ALIASES_BY_CANONICAL.has(canonical)) {
    STATE_ALIASES_BY_CANONICAL.set(canonical, new Set([canonical]));
  }
  const bucket = STATE_ALIASES_BY_CANONICAL.get(canonical);
  for (const alias of aliases) {
    STATE_BY_KEY.set(normalizeKey(alias), canonical);
    bucket.add(alias);
  }
}

const EXCLUDED_STATE_REGEXES = [
  /^\s*andaman(\s+(and|&)\s+nicobar(\s+islands)?)?\s*$/i,
  /^\s*chandigarh\s*$/i,
  /^\s*(dadra(\s+(and|&)\s+nagar\s+haveli)?(\s+(and|&)\s+daman(\s+(and|&)\s+diu)?)?|daman\s+(and|&)\s+diu)\s*$/i,
  /^\s*(jammu\s*(and|&)\s*kashmir|j\s*&\s*k|jk)\s*$/i,
  /^\s*ladakh\s*$/i,
  /^\s*laks?hadweep\s*$/i,
  /^\s*(puducherry|pondicherry)\s*$/i,
];

const isExcludedState = (rawState) => {
  if (!rawState) return false;
  return EXCLUDED_STATE_KEYS.has(normalizeKey(rawState));
};

const canonicalizeState = (rawState) => {
  const cleaned = toCleanTitleCase(rawState);
  if (!cleaned) return "";
  return STATE_BY_KEY.get(normalizeKey(cleaned)) || cleaned;
};

const getStateAliases = (rawState) => {
  const canonical = canonicalizeState(rawState);
  if (!canonical) return [];
  const bucket = STATE_ALIASES_BY_CANONICAL.get(canonical);
  const aliases = bucket ? [...bucket] : [canonical];
  if (!aliases.some((a) => normalizeKey(a) === normalizeKey(rawState))) {
    aliases.push(cleanLabel(rawState));
  }
  return [...new Set(aliases.filter(Boolean))];
};

const dedupeStates = (states = []) => {
  const byKey = new Map();
  for (const raw of states) {
    const canon = canonicalizeState(raw);
    if (!canon || isExcludedState(canon)) continue;
    const k = normalizeKey(canon);
    if (!byKey.has(k)) {
      byKey.set(k, canon);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

// ════════════════════════════════════════════════════════════════════════════
// DISTRICT ALIASES & CANONICALIZATION
// ════════════════════════════════════════════════════════════════════════════

const TELANGANA_FORMER_AP_DISTRICTS = new Set([
  "adilabad",
  "hyderabad",
  "karimnagar",
  "mahabubnagar",
  "mahbubnagar",
  "medak",
  "nalgonda",
  "nizamabad",
  "rangareddy",
  "warangal",
  "khammam",
]);

const SCOPED_DISTRICT_ALIASES = {
  "Chhattisgarh": {
    "Janjgir-Champa": ["Janjgir-Champa", "Janjgir"],
    "Kabirdham": ["Kabirdham", "Kawardha"],
    "Surguja": ["Surguja", "Sarguja"],
  },
  "Delhi": {
    "New Delhi": ["New Delhi", "Delhi"],
  },
  "Haryana": {
    "Gurugram": ["Gurugram", "Gurgaon"],
    "Nuh": ["Nuh", "Mewat"],
    "Yamunanagar": ["Yamunanagar", "Yamuna Nagar"],
  },
  "Karnataka": {
    "Ballari": ["Ballari", "Bellary"],
    "Belagavi": ["Belagavi", "Belgaum"],
    "Bengaluru Rural": ["Bengaluru Rural", "Bangalore Rural"],
    "Bengaluru Urban": ["Bengaluru Urban", "Bengaluru", "Bangalore", "Bangalore Urban"],
    "Chikkamagaluru": ["Chikkamagaluru", "Chikmagalur"],
    "Dakshina Kannada": ["Dakshina Kannada", "Mangalore", "South Canara"],
    "Davanagere": ["Davanagere", "Davangere"],
    "Kalaburagi": ["Kalaburagi", "Gulbarga"],
    "Mysuru": ["Mysuru", "Mysore"],
    "Shivamogga": ["Shivamogga", "Shimoga"],
    "Tumakuru": ["Tumakuru", "Tumkur"],
    "Vijayapura": ["Vijayapura", "Bijapur"],
  },
  "Madhya Pradesh": {
    "Anuppur": ["Anuppur", "Anupur"],
    "Hoshangabad (Narmadapuram)": ["Hoshangabad (Narmadapuram)", "Hoshangabad", "Narmadapuram"],
  },
  "Maharashtra": {
    "Ahmednagar": ["Ahmednagar", "Ahilyanagar"],
    "Chhatrapati Sambhajinagar (Aurangabad)": [
      "Chhatrapati Sambhajinagar (Aurangabad)",
      "Chhatrapati Sambhajinagar",
      "Aurangabad",
    ],
    "Dharashiv (Osmanabad)": ["Dharashiv (Osmanabad)", "Dharashiv", "Osmanabad"],
    "Mumbai City": ["Mumbai City", "Mumbai"],
  },
  "Odisha": {
    "Balasore": ["Balasore", "Baleswar"],
    "Deogarh": ["Deogarh", "Debagarh"],
    "Kendujhar": ["Kendujhar", "Keonjhar"],
    "Khordha": ["Khordha", "Khurda"],
    "Subarnapur": ["Subarnapur", "Sonepur"],
  },
  "Punjab": {
    "Firozpur": ["Firozpur", "Ferozepur"],
    "Rupnagar": ["Rupnagar", "Ropar"],
    "SAS Nagar (Mohali)": ["SAS Nagar (Mohali)", "SAS Nagar", "Mohali", "Sahibzada Ajit Singh Nagar"],
    "SBS Nagar (Nawanshahr)": ["SBS Nagar (Nawanshahr)", "SBS Nagar", "Nawanshahr", "Shaheed Bhagat Singh Nagar"],
  },
  "Rajasthan": {
    "Dholpur": ["Dholpur", "Dhaulpur"],
    "Jhunjhunu": ["Jhunjhunu", "Jhunjhunun"],
    "Sri Ganganagar": ["Sri Ganganagar", "Ganganagar"],
  },
  "Tamil Nadu": {
    "Kanchipuram": ["Kanchipuram", "Kancheepuram"],
    "Nilgiris": ["Nilgiris", "The Nilgiris"],
    "Thoothukudi": ["Thoothukudi", "Tuticorin"],
    "Tiruchirappalli": ["Tiruchirappalli", "Trichy", "Tiruchirapalli"],
    "Tiruvarur": ["Tiruvarur", "Thiruvarur"],
    "Viluppuram": ["Viluppuram", "Villupuram"],
  },
  "Telangana": {
    "Mahabubnagar": ["Mahabubnagar", "Mahbubnagar"],
    "Medchal Malkajgiri": ["Medchal Malkajgiri", "Medchal-Malkajgiri", "Medchal"],
    "Ranga Reddy": ["Ranga Reddy", "Rangareddy"],
  },
  "Uttar Pradesh": {
    "Ambedkar Nagar": ["Ambedkar Nagar", "Ambedkarnagar"],
    "Ayodhya": ["Ayodhya", "Faizabad"],
    "Budaun": ["Budaun", "Badaun"],
    "Bulandshahr": ["Bulandshahr", "Bulandshahar"],
    "Gautam Buddha Nagar (Noida)": ["Gautam Buddha Nagar (Noida)", "Gautam Budh Nagar", "Gautam Buddha Nagar", "Noida"],
    "Kheri (Lakhimpur)": ["Kheri (Lakhimpur)", "Lakhimpur Kheri", "Kheri"],
    "Prayagraj (Allahabad)": ["Prayagraj (Allahabad)", "Prayagraj", "Allahabad"],
  },
  "West Bengal": {
    "Cooch Behar": ["Cooch Behar", "Coochbehar", "Koch Bihar"],
    "Darjeeling": ["Darjeeling", "Darjiling"],
    "North 24 Parganas": ["North 24 Parganas", "North Twenty Four Parganas", "24 Parganas North"],
    "Purulia": ["Purulia", "Puruliya"],
    "South 24 Parganas": ["South 24 Parganas", "South Twenty Four Parganas", "24 Parganas South"],
  },
};

const DISTRICT_KEY_TO_CANONICAL = new Map();
const DISTRICT_ALIASES_BY_CANONICAL = new Map();

for (const [canonState, distList] of Object.entries(POPULAR_DISTRICTS)) {
  const keyMap = new Map();
  const aliasMap = new Map();
  for (const dist of distList) {
    keyMap.set(normalizeKey(dist), dist);
    aliasMap.set(dist, new Set([dist]));
  }
  const scoped = SCOPED_DISTRICT_ALIASES[canonState] || {};
  for (const [canonDist, aliases] of Object.entries(scoped)) {
    if (!aliasMap.has(canonDist)) aliasMap.set(canonDist, new Set([canonDist]));
    const bucket = aliasMap.get(canonDist);
    for (const a of aliases) {
      keyMap.set(normalizeKey(a), canonDist);
      bucket.add(a);
    }
  }
  DISTRICT_KEY_TO_CANONICAL.set(canonState, keyMap);
  DISTRICT_ALIASES_BY_CANONICAL.set(canonState, aliasMap);
}

const canonicalizeDistrict = (rawState, rawDistrict) => {
  const cleaned = toCleanTitleCase(rawDistrict);
  if (!cleaned) return "";
  const canonState = canonicalizeState(rawState);
  const keyMap = DISTRICT_KEY_TO_CANONICAL.get(canonState);
  const k = normalizeKey(cleaned);
  if (keyMap && keyMap.has(k)) {
    return keyMap.get(k);
  }
  return cleaned;
};

const getDistrictAliases = (rawState, rawDistrict) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  if (!canonDist) return [];
  const aliasMap = DISTRICT_ALIASES_BY_CANONICAL.get(canonState);
  const bucket = aliasMap?.get(canonDist);
  const aliases = bucket ? [...bucket] : [canonDist];
  const rawCleaned = cleanLabel(rawDistrict);
  if (rawCleaned && !aliases.some((a) => normalizeKey(a) === normalizeKey(rawCleaned))) {
    aliases.push(rawCleaned);
  }
  return [...new Set(aliases.filter(Boolean))];
};

const dedupeDistricts = (rawState, districts = []) => {
  const canonState = canonicalizeState(rawState);
  const byKey = new Map();
  for (const raw of districts) {
    const canon = canonicalizeDistrict(canonState, raw);
    if (!canon) continue;
    const k = normalizeKey(canon);
    if (canonState === "Andhra Pradesh" && TELANGANA_FORMER_AP_DISTRICTS.has(k)) {
      continue;
    }
    if (!byKey.has(k)) {
      byKey.set(k, canon);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

// ════════════════════════════════════════════════════════════════════════════
// MARKET & COMMODITY CLEANING / DEDUPLICATION
// ════════════════════════════════════════════════════════════════════════════

const dedupeCleanList = (items = []) => {
  const byKey = new Map();
  for (const raw of items) {
    const formatted = toCleanTitleCase(raw);
    if (!formatted) continue;
    const k = normalizeKey(formatted);
    if (!k) continue;
    if (!byKey.has(k)) {
      byKey.set(k, formatted);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

const SCOPED_MARKET_ALIASES = {
  "Himachal Pradesh|Una": {
    "Santoshgarh": ["Santoshgarh", "Santoshgarah"],
  },
  "Karnataka|Bengaluru Urban": {
    "Doddaballapur": ["Doddaballapur", "Doddaballa Pur"],
  },
  "Madhya Pradesh|Chhindwara": {
    "Chhindwara (F&V)": ["Chhindwara (F&V)", "Chindwara (F&V)"],
  },
  "Madhya Pradesh|Jabalpur": {
    "Sihora": ["Sihora", "Sehora"],
  },
  "Madhya Pradesh|Sheopur": {
    "Sheopurkalan (F&V)": ["Sheopurkalan (F&V)", "Syopurkalan (F&V)"],
  },
  "Tamil Nadu|Tiruvarur": {
    "Mannargudi": ["Mannargudi", "Mannarkudi"],
    "Mannargudi II (Uzhavar Sandhai)": [
      "Mannargudi II (Uzhavar Sandhai)",
      "Mannargudi Ii (Uzhavar Sandhai)",
    ],
  },
  "Tamil Nadu|Vellore": {
    "Katpadi (Uzhavar Sandhai)": [
      "Katpadi (Uzhavar Sandhai)",
      "Katpadi (Uzhavar Santhai)",
      "Katpadi(Uzhavar Santhai)",
    ],
  },
};

const MARKET_SCOPE_KEY_TO_CANONICAL = new Map();
const MARKET_SCOPE_ALIASES_BY_CANONICAL = new Map();

for (const [scopeKey, groups] of Object.entries(SCOPED_MARKET_ALIASES)) {
  const keyMap = new Map();
  const aliasMap = new Map();
  for (const [canonMkt, aliases] of Object.entries(groups)) {
    const bucket = new Set([canonMkt]);
    for (const a of aliases) {
      keyMap.set(normalizeKey(a), canonMkt);
      bucket.add(a);
    }
    aliasMap.set(canonMkt, bucket);
  }
  MARKET_SCOPE_KEY_TO_CANONICAL.set(scopeKey, keyMap);
  MARKET_SCOPE_ALIASES_BY_CANONICAL.set(scopeKey, aliasMap);
}

const canonicalizeMarket = (rawState, rawDistrict, rawMarket) => {
  const formatted = toCleanTitleCase(rawMarket);
  if (!formatted) return "";
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const scopeKey = `${canonState}|${canonDist}`;
  const keyMap = MARKET_SCOPE_KEY_TO_CANONICAL.get(scopeKey);
  const k = normalizeKey(formatted);
  if (keyMap && keyMap.has(k)) {
    return keyMap.get(k);
  }
  return formatted;
};

const getMarketAliases = (rawState, rawDistrict, rawMarket) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const canonMkt = canonicalizeMarket(canonState, canonDist, rawMarket);
  if (!canonMkt) return [];
  const scopeKey = `${canonState}|${canonDist}`;
  const bucket = MARKET_SCOPE_ALIASES_BY_CANONICAL.get(scopeKey)?.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt];
  const rawCleaned = String(rawMarket || "").trim();
  if (rawCleaned && !aliases.includes(rawCleaned)) {
    aliases.push(rawCleaned);
  }
  if (/Sandhai/i.test(canonMkt)) {
    aliases.push(canonMkt.replace(/Sandhai/gi, "Santhai"));
  }
  return [...new Set(aliases.filter(Boolean))];
};

const dedupeMarkets = (rawState, rawDistrict, items = []) => {
  const byKey = new Map();
  for (const raw of items) {
    const canon = canonicalizeMarket(rawState, rawDistrict, raw);
    if (!canon) continue;
    const k = normalizeKey(canon);
    if (!k) continue;
    if (!byKey.has(k)) {
      byKey.set(k, canon);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

// ════════════════════════════════════════════════════════════════════════════
// KAGGLE CATALOG LOOKUP WITH STATE/DISTRICT ALIAS SUPPORT
// ════════════════════════════════════════════════════════════════════════════

const findKeyCI = (obj, candidates = []) => {
  if (!obj) return null;
  const entries = Object.keys(obj);
  for (const candidate of candidates) {
    const targetKey = normalizeKey(candidate);
    const match = entries.find((k) => normalizeKey(k) === targetKey);
    if (match) return obj[match];
  }
  return null;
};

const getKaggleDistrictBucketsForState = (catalogObj, rawState) => {
  if (!catalogObj) return [];
  const canonState = canonicalizeState(rawState);
  const aliases = getStateAliases(canonState);
  const buckets = [];
  for (const key of Object.keys(catalogObj)) {
    const kNorm = normalizeKey(key);
    if (aliases.some((a) => normalizeKey(a) === kNorm)) {
      buckets.push(catalogObj[key]);
    }
  }
  return buckets;
};

const kaggleStatesClean = (catalogObj) => {
  return dedupeStates(Object.keys(catalogObj || {}));
};

const kaggleDistrictsClean = (catalogObj, rawState) => {
  if (isExcludedState(rawState)) return [];
  const buckets = getKaggleDistrictBucketsForState(catalogObj, rawState);
  const rawDistricts = [];
  for (const b of buckets) {
    rawDistricts.push(...Object.keys(b));
  }
  // Also include former AP Telangana districts stored under historical AP data
  const canonState = canonicalizeState(rawState);
  if (canonState === "Telangana") {
    const apBucket = findKeyCI(catalogObj, ["Andhra Pradesh"]);
    if (apBucket) {
      for (const distName of Object.keys(apBucket)) {
        if (TELANGANA_FORMER_AP_DISTRICTS.has(normalizeKey(distName))) {
          rawDistricts.push(distName);
        }
      }
    }
  }
  return dedupeDistricts(canonState, rawDistricts);
};

const resolveKaggleDistrictObjs = (catalogObj, rawState, rawDistrict) => {
  const canonState = canonicalizeState(rawState);
  const distAliases = getDistrictAliases(canonState, rawDistrict);
  const stateBuckets = [...getKaggleDistrictBucketsForState(catalogObj, canonState)];

  if (canonState === "Telangana") {
    const apBucket = findKeyCI(catalogObj, ["Andhra Pradesh"]);
    if (apBucket) stateBuckets.push(apBucket);
  }

  const results = [];
  for (const sb of stateBuckets) {
    for (const dKey of Object.keys(sb)) {
      if (distAliases.some((a) => normalizeKey(a) === normalizeKey(dKey))) {
        results.push(sb[dKey]);
      }
    }
  }
  return results;
};

const kaggleMarketsClean = (catalogObj, rawState, rawDistrict) => {
  if (isExcludedState(rawState)) return [];
  const distObjs = resolveKaggleDistrictObjs(catalogObj, rawState, rawDistrict);
  const rawMarkets = [];
  for (const dObj of distObjs) {
    rawMarkets.push(...Object.keys(dObj));
  }
  return dedupeMarkets(rawState, rawDistrict, rawMarkets);
};

const kaggleCommoditiesClean = (catalogObj, rawState, rawDistrict, rawMarket) => {
  if (isExcludedState(rawState)) return [];
  const distObjs = resolveKaggleDistrictObjs(catalogObj, rawState, rawDistrict);
  const targetKeys = new Set(
    getMarketAliases(rawState, rawDistrict, rawMarket).map((m) => normalizeKey(m))
  );
  const rawCommodities = [];
  for (const dObj of distObjs) {
    for (const mKey of Object.keys(dObj)) {
      if (targetKeys.has(normalizeKey(mKey))) {
        rawCommodities.push(...(dObj[mKey] || []));
      }
    }
  }
  return dedupeCleanList(rawCommodities);
};

module.exports = {
  cleanLabel,
  normalizeKey,
  toCleanTitleCase,
  buildFlexibleRegex,
  buildRegexListFilter,
  EXCLUDED_STATE_REGEXES,
  isExcludedState,
  canonicalizeState,
  getStateAliases,
  dedupeStates,
  canonicalizeDistrict,
  getDistrictAliases,
  dedupeDistricts,
  canonicalizeMarket,
  getMarketAliases,
  dedupeMarkets,
  dedupeCleanList,
  kaggleStatesClean,
  kaggleDistrictsClean,
  kaggleMarketsClean,
  kaggleCommoditiesClean,
};
