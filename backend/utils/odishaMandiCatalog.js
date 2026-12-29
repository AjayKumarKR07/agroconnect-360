// Authoritative Odisha (30 Official Districts)
// District & Market catalog, Data.gov.in Historical query mappings
// (Bolangir -> Balangir, Keonjhar -> Kendujhar, Khurda -> Khordha, Mayurbhanja -> Mayurbhanj,
// Nowarangpur -> Nabarangpur, Sonepur -> Subarnapur, Sundergarh -> Sundargarh),
// cross-district misfiling fixes (Barikpur -> Bhadrak, Jhumpura -> Kendujhar, Rairangpur -> Mayurbhanj),
// typo normalizations (Sahidngar, Godbhaga, Dharamagarh, Semilguda, Malkanagiri, Gunpur, Parlakhemundi),
// and blank-market CSV placeholder cleanup.

const normalizeOdKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const ODISHA_CANONICAL_DISTRICTS = [
  "Angul",
  "Balangir",
  "Balasore",
  "Bargarh",
  "Bhadrak",
  "Boudh",
  "Cuttack",
  "Deogarh",
  "Dhenkanal",
  "Gajapati",
  "Ganjam",
  "Jagatsinghpur",
  "Jajpur",
  "Jharsuguda",
  "Kalahandi",
  "Kandhamal",
  "Kendrapara",
  "Kendujhar",
  "Khordha",
  "Koraput",
  "Malkangiri",
  "Mayurbhanj",
  "Nabarangpur",
  "Nayagarh",
  "Nuapada",
  "Puri",
  "Rayagada",
  "Sambalpur",
  "Subarnapur",
  "Sundargarh",
];

const ODISHA_DISTRICT_ALIASES = {
  "Angul": ["Angul", "Anugul"],
  "Balangir": ["Balangir", "Bolangir"],
  "Balasore": ["Balasore", "Baleswar", "Baleshwar"],
  "Bargarh": ["Bargarh", "Baragarh"],
  "Bhadrak": ["Bhadrak", "Bhadrakh"],
  "Boudh": ["Boudh", "Baudh", "Boudh (Bauda)"],
  "Deogarh": ["Deogarh", "Debagarh"],
  "Jagatsinghpur": ["Jagatsinghpur", "Jagatsinghapur"],
  "Jajpur": ["Jajpur", "Jajapur"],
  "Kandhamal": ["Kandhamal", "Phulbani", "Kandhamal (Phulbani)"],
  "Kendrapara": ["Kendrapara", "Kendrapada"],
  "Kendujhar": ["Kendujhar", "Keonjhar"],
  "Khordha": ["Khordha", "Khurda"],
  "Malkangiri": ["Malkangiri", "Malkanagiri"],
  "Mayurbhanj": ["Mayurbhanj", "Mayurbhanja"],
  "Nabarangpur": ["Nabarangpur", "Nabarangapur", "Nowarangpur", "Nawarangpur"],
  "Nuapada": ["Nuapada", "Nuapara"],
  "Subarnapur": ["Subarnapur", "Sonepur", "Sonapur"],
  "Sundargarh": ["Sundargarh", "Sundergarh"],
};

// Preferred Data.gov.in Historical District strings when Agmarknet stores legacy spellings
const ODISHA_DATAGOV_DISTRICT_QUERIES = {
  "Balangir": ["Bolangir", "Balangir"],
  "Kendujhar": ["Keonjhar", "Kendujhar"],
  "Khordha": ["Khurda", "Khordha"],
  "Mayurbhanj": ["Mayurbhanja", "Mayurbhanj"],
  "Nabarangpur": ["Nowarangpur", "Nabarangpur", "Nawarangpur"],
  "Subarnapur": ["Sonepur", "Subarnapur"],
  "Sundargarh": ["Sundergarh", "Sundargarh"],
};

// Cross-district Data.gov.in Historical misfilings
const ODISHA_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Barikpur": ["Balasore", "Bhadrak"],
  "Jhumpura": ["Keonjhar", "Jajpur", "Kendujhar"],
  "Rairangpur": ["Cuttack", "Mayurbhanja", "Mayurbhanj"],
};

// Legacy/misfiled districts queried in MongoDB when searching split/reassigned markets
const ODISHA_MARKET_QUERY_DISTRICTS = {
  "Barikpur": ["Balasore"],
  "Jhumpura": ["Jajpur"],
  "Rairangpur": ["Cuttack"],
};

// Districts where district === market ONLY reflects blank-market CSV placeholders
const OD_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "cuttack",
  "gajapati",
  "ganjam",
  "kalahandi",
  "khordha",
  "mayurbhanj",
  "nayagarh",
  "nuapada",
  "puri",
  "subarnapur",
  "sundargarh",
]);

/**
 * Verified Odisha markets accounting for all 2,616,096 Data.gov.in Historical rows
 * across all 30 official districts plus MongoDB MandiCatalog/MarketPrice and Kaggle.
 */
const ODISHA_DISTRICT_MARKETS = {
  "Angul": {
    "Angaura": ["Angaura", "Angaura APMC"],
    "Angul": ["Angul", "Angul APMC"],
    "Angul (Atthamallick)": [
      "Angul (Atthamallick)",
      "Angul(Atthamallick)",
      "Angul(atthamallick)",
      "Angul(Atthamallick) APMC",
      "Athmallik",
    ],
    "Angul (Jarapada)": [
      "Angul (Jarapada)",
      "Angul(Jarapada)",
      "Angul(jarapada)",
      "Jarapada",
    ],
    "Pallahara": ["Pallahara", "Pallahara APMC"],
    "Talcher": ["Talcher", "Talcher APMC"],
  },
  "Balangir": {
    "Balangir": ["Balangir", "Balangir APMC", "Bolangir", "Bolangir APMC"],
    "Balangir (Patnagarh)": [
      "Balangir (Patnagarh)",
      "Balangir(Patnagarh)",
      "Bolangir (Patnagarh)",
      "Bolangir(Patnagarh)",
      "Bolangir(Patnagarh) APMC",
      "Patnagarh",
    ],
    "Kantabaji": ["Kantabaji", "Kantabaji APMC", "Kantabanji"],
    "Tusura": ["Tusura", "Tusura APMC"],
  },
  "Balasore": {
    "Balasore": ["Balasore", "Balasore APMC", "Baleswar"],
    "Bampada": ["Bampada", "Bampada APMC", "Bamapada"],
    "Jaleswar": ["Jaleswar", "Jaleswar APMC"],
    "Nilagiri": ["Nilagiri", "Nilagiri APMC", "Nilgiri"],
  },
  "Bargarh": {
    "Attabira": ["Attabira", "Attabira APMC"],
    "Bargarh": ["Bargarh", "Bargarh APMC"],
    "Bargarh (Barapalli)": [
      "Bargarh (Barapalli)",
      "Bargarh(Barapalli)",
      "Bargarh(barapalli)",
      "Bargarh(Barapalli) APMC",
      "Barapali",
    ],
    "Godabhaga": ["Godabhaga", "Godabhaga APMC", "Godbhaga", "Godbhaga APMC"],
    "Padampur": ["Padampur", "Padampur APMC"],
    "Sohela": ["Sohela", "Sohela APMC"],
  },
  "Bhadrak": {
    "Barikpur": ["Barikpur", "Barikpur APMC"],
    "Bhadrak": ["Bhadrak", "Bhadrak APMC"],
    "Chandabali": ["Chandabali", "Chandabali APMC"],
    "Sahidnagar": [
      "Sahidnagar",
      "Sahidnagar APMC",
      "Sahidngar",
      "Sahidngar APMC",
      "Saheed Nagar",
    ],
  },
  "Boudh": {
    "Boudh": ["Boudh", "Boudh APMC", "Baudh"],
    "Khunthabandha": ["Khunthabandha", "Khunthabandha APMC", "Khuntabandha"],
  },
  "Cuttack": {
    "Athagarh": ["Athagarh", "Athagarh APMC"],
    "Banki": ["Banki", "Banki APMC"],
    "Kendupatna": ["Kendupatna", "Kendupatna APMC"],
    "Kendupatna (Niali)": [
      "Kendupatna (Niali)",
      "Kendupatna(Niali)",
      "Kendupatna(Niali) APMC",
      "Niali",
    ],
    "Narasinghpur": ["Narasinghpur", "Narasinghpur APMC", "Narsinghpur"],
  },
  "Deogarh": {
    "Deogarh": ["Deogarh", "Deogarh APMC", "Debagarh"],
    "Tileibani": ["Tileibani", "Tileibani APMC"],
  },
  "Dhenkanal": {
    "Dhenkanal": ["Dhenkanal", "Dhenkanal APMC"],
    "Hindol": ["Hindol", "Hindol APMC"],
    "Kamakhyanagar": ["Kamakhyanagar", "Kamakhyanagar APMC"],
    "Mottagaon": ["Mottagaon", "Mottagaon APMC"],
  },
  "Gajapati": {
    "Kasinagar": ["Kasinagar", "Kasinagar APMC"],
    "Paralakhemundi": [
      "Paralakhemundi",
      "Paralakhemundi APMC",
      "Parlakhemundi",
      "Parlakhemundi APMC",
    ],
  },
  "Ganjam": {
    "Bhanjanagar": ["Bhanjanagar", "Bhanjanagar APMC"],
    "Digapahandi": ["Digapahandi", "Digapahandi APMC"],
    "Hinjilicut": ["Hinjilicut", "Hinjilicut APMC"],
  },
  "Jagatsinghpur": {
    "Jagatsinghpur": ["Jagatsinghpur", "Jagatsinghpur APMC", "Jagatsinghapur"],
    "Rahama": ["Rahama", "Rahama APMC"],
  },
  "Jajpur": {
    "Jajpur": ["Jajpur", "Jajpur APMC", "Jajapur"],
  },
  "Jharsuguda": {
    "Jharsuguda": ["Jharsuguda", "Jharsuguda APMC"],
  },
  "Kalahandi": {
    "Bhawanipatna": ["Bhawanipatna", "Bhawanipatna APMC"],
    "Junagarh": ["Junagarh", "Junagarh APMC"],
    "Kalahandi (Dharmagarh)": [
      "Kalahandi (Dharmagarh)",
      "Kalahandi(Dharmagarh)",
      "Kalahandi (Dharamagarh)",
      "Kalahandi(Dharamagarh)",
      "Kalahandi(dharamagarh)",
      "Kalahandi(Dharamagarh) APMC",
      "Dharmagarh",
      "Dharamagarh",
    ],
    "Kesinga": ["Kesinga", "Kesinga APMC"],
    "Mukhiguda": ["Mukhiguda", "Mukhiguda APMC"],
  },
  "Kandhamal": {
    "Kandhamal": ["Kandhamal", "Kandhamal APMC", "Phulbani"],
    "Tikabali": ["Tikabali", "Tikabali APMC"],
  },
  "Kendrapara": {
    "Chatta Krushak Bazar": [
      "Chatta Krushak Bazar",
      "Chatta Krushak Bazar APMC",
    ],
    "Gopa": ["Gopa", "Gopa APMC"],
    "Kendrapara": ["Kendrapara", "Kendrapara APMC", "Kendrapada"],
    "Kendrapara (Marshaghai)": [
      "Kendrapara (Marshaghai)",
      "Kendrapara(Marshaghai)",
      "Kendrapara(marshaghai)",
      "Kendrapara(Marshaghai) APMC",
      "Marshaghai",
    ],
    "Pattamundai": ["Pattamundai", "Pattamundai APMC"],
  },
  "Kendujhar": {
    "Anandapur": ["Anandapur", "Anandapur APMC"],
    "Champua": ["Champua", "Champua APMC"],
    "Jhumpura": [
      "Jhumpura",
      "Jhumpura APMC",
      "Keonjhar (Jhumpura)",
      "Keonjhar(Jhumpura)",
      "Keonjhar(jhumpura)",
      "Champua (Jhumpura)",
      "Champua(Jhumpura)",
      "Champua(Jhumpura) APMC",
    ],
    "Keonjhar": ["Keonjhar", "Keonjhar APMC", "Kendujhar"],
    "Keonjhar (Dhekikote)": [
      "Keonjhar (Dhekikote)",
      "Keonjhar(Dhekikote)",
      "Keonjhar(dhekikote)",
      "Keonjhar(Dhekikote) APMC",
      "Dhekikote",
    ],
    "Saharpada": ["Saharpada", "Saharpada APMC"],
  },
  "Khordha": {
    "Aiginia Mandi": ["Aiginia Mandi"],
    "Balugaon": ["Balugaon", "Balugaon APMC"],
    "Damana Hat": ["Damana Hat", "Damana Hat APMC"],
    "Jatni": ["Jatni", "Jatni APMC"],
  },
  "Koraput": {
    "Jeypore": ["Jeypore", "Jeypore APMC"],
    "Jeypore (Kotpad)": [
      "Jeypore (Kotpad)",
      "Jeypore(Kotpad)",
      "Jeypore(Kotpad) APMC",
      "Kotpad",
    ],
    "Koraput": ["Koraput", "Koraput APMC"],
    "Koraput (Semiliguda)": [
      "Koraput (Semiliguda)",
      "Koraput(Semiliguda)",
      "Koraput (Semilguda)",
      "Koraput(Semilguda)",
      "Koraput(semilguda)",
      "Koraput(Semilguda) APMC",
      "Semiliguda",
      "Semilguda",
    ],
  },
  "Malkangiri": {
    "Malkangiri": [
      "Malkangiri",
      "Malkangiri APMC",
      "Malkanagiri",
      "Malkanagiri APMC",
    ],
    "Malkangiri (Korakunda)": [
      "Malkangiri (Korakunda)",
      "Malkangiri(Korakunda)",
      "Malkangiri(Korakunda) APMC",
      "Korakunda",
    ],
  },
  "Mayurbhanj": {
    "Baripada": ["Baripada", "Baripada APMC"],
    "Betnoti": ["Betnoti", "Betnoti APMC"],
    "Chuliaposi": ["Chuliaposi", "Chuliaposi APMC"],
    "Karanjia": ["Karanjia", "Karanjia APMC"],
    "Narasinghpur": ["Narasinghpur", "Narasinghpur APMC", "Narsinghpur"],
    "Rairangpur": ["Rairangpur", "Rairangpur APMC"],
    "Saraskana": ["Saraskana", "Saraskana APMC"],
    "Udala": ["Udala", "Udala APMC"],
  },
  "Nabarangpur": {
    "Nabarangpur": [
      "Nabarangpur",
      "Nabarangpur APMC",
      "Nawarangpur",
      "Nawarangpur APMC",
      "Nowarangpur",
    ],
    "Nabarangpur (Umerkote)": [
      "Nabarangpur (Umerkote)",
      "Nabarangpur(Umerkote)",
      "Nabarangpur(Umerkote) APMC",
      "Umerkote",
    ],
  },
  "Nayagarh": {
    "Bahadajholla": ["Bahadajholla", "Bahadajholla APMC"],
    "Sarankul": ["Sarankul", "Sarankul APMC"],
  },
  "Nuapada": {
    "Khariar": ["Khariar", "Khariar APMC"],
    "Khariar Road": ["Khariar Road", "Khariar Road APMC"],
  },
  "Puri": {
    "Dumal": ["Dumal", "Dumal APMC"],
    "Gabadkunda": ["Gabadkunda", "Gabakunda", "Gabadkunda APMC"],
    "Nimapara": ["Nimapara", "Nimapara APMC", "Nimapada"],
    "Puri (Brahmagiri)": [
      "Puri (Brahmagiri)",
      "Puri(Brahmagiri)",
      "Brahmagiri",
    ],
    "Sakhigopal": ["Sakhigopal", "Sakhigopal APMC"],
  },
  "Rayagada": {
    "Gunupur": ["Gunupur", "Gunupur APMC", "Gunpur", "Gunpur APMC"],
    "Rayagada": ["Rayagada", "Rayagada APMC"],
    "Rayagada (Muniguda)": [
      "Rayagada (Muniguda)",
      "Rayagada(Muniguda)",
      "Rayagada(Muniguda) APMC",
      "Muniguda",
    ],
  },
  "Sambalpur": {
    "Gosala": ["Gosala", "Gosala APMC"],
    "Kuchinda": ["Kuchinda", "Kuchinda APMC"],
    "Rairakhol": ["Rairakhol", "Rairakhol APMC", "Redhakhol"],
    "Sahaspur": ["Sahaspur", "Sahaspur APMC"],
    "Sambalpur": ["Sambalpur", "Sambalpur APMC"],
  },
  "Subarnapur": {
    "Birmaharajpur": ["Birmaharajpur", "Birmaharajpur APMC"],
    "Dungurapalli": [
      "Dungurapalli",
      "Dungurapalli APMC",
      "Dunguripali",
    ],
    "Pandkital": ["Pandkital", "Pandkital APMC"],
  },
  "Sundargarh": {
    "Bonai": ["Bonai", "Bonai APMC"],
    "Panposh": ["Panposh", "Panposh APMC"],
    "Sargipali": ["Sargipali", "Sargipali APMC"],
  },
};

// Preferred Data.gov.in Market query strings matching Agmarknet exact spelling/parens/APMC suffix
const ODISHA_DATAGOV_MARKET_EXACT = {
  "Angul (Atthamallick)": "Angul(Atthamallick)",
  "Angul (Jarapada)": "Angul(Jarapada)",
  "Balangir": "Bolangir",
  "Balangir (Patnagarh)": "Bolangir(Patnagarh)",
  "Balasore": "Balasore APMC",
  "Bargarh (Barapalli)": "Bargarh(Barapalli)",
  "Gunupur": "Gunpur",
  "Jeypore (Kotpad)": "Jeypore(Kotpad)",
  "Jhumpura": "Keonjhar(Jhumpura)",
  "Kalahandi (Dharmagarh)": "Kalahandi(Dharamagarh)",
  "Kendrapara (Marshaghai)": "Kendrapara(Marshaghai)",
  "Kendupatna (Niali)": "Kendupatna(Niali)",
  "Keonjhar (Dhekikote)": "Keonjhar(Dhekikote)",
  "Koraput (Semiliguda)": "Koraput(Semilguda)",
  "Malkangiri": "Malkanagiri",
  "Malkangiri (Korakunda)": "Malkangiri(Korakunda)",
  "Nabarangpur": "Nawarangpur",
  "Nabarangpur (Umerkote)": "Nabarangpur(Umerkote)",
  "Narasinghpur": "Narasinghpur APMC",
  "Paralakhemundi": "Parlakhemundi",
  "Puri (Brahmagiri)": "Puri(Brahmagiri)",
  "Rairangpur": "Rairangpur APMC",
  "Rayagada (Muniguda)": "Rayagada(Muniguda)",
  "Sahidnagar": "Sahidngar",
};

const stripOdApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const OD_BY_DISTRICT_KEY = new Map();
const OD_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(ODISHA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeOdKey(a);
      const ks = normalizeOdKey(stripOdApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!OD_OWNER_BY_MARKET_KEY.has(kk)) OD_OWNER_BY_MARKET_KEY.set(kk, new Set());
        OD_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  OD_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredOdishaMarket = (rawMarket, canonDist = "") => {
  const k = normalizeOdKey(rawMarket);
  if (!k) return true;
  if (canonDist && OD_BLANK_PLACEHOLDER_DISTRICTS.has(normalizeOdKey(canonDist))) {
    const distAliases = [canonDist, ...(ODISHA_DISTRICT_ALIASES[canonDist] || [])];
    if (distAliases.some((a) => normalizeOdKey(a) === k)) return true;
  }
  return false;
};

const canonicalizeOdishaMarket = (canonDist, rawMarket) => {
  if (isIgnoredOdishaMarket(rawMarket, canonDist)) return "";
  const stripped = stripOdApmc(rawMarket);
  const fullKey = normalizeOdKey(rawMarket);
  const strippedKey = normalizeOdKey(stripped);

  const distEntry = OD_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    OD_OWNER_BY_MARKET_KEY.get(fullKey) ||
    OD_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = OD_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveOdishaOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredOdishaMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeOdKey(rawMarket);
  const strippedKey = normalizeOdKey(stripOdApmc(rawMarket));
  const owners =
    OD_OWNER_BY_MARKET_KEY.get(fullKey) ||
    OD_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToOdishaDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredOdishaMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeOdKey(rawMarket);
  const strippedKey = normalizeOdKey(stripOdApmc(rawMarket));
  const distEntry = OD_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    OD_OWNER_BY_MARKET_KEY.get(fullKey) ||
    OD_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getOdishaMarketsForDistrict = (canonDist) => {
  const distEntry = OD_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getOdishaMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeOdishaMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = OD_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getOdishaQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeOdishaMarket(canonDist, rawMarket) : "";
  const extraMkt = canonMkt ? ODISHA_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraMkt].filter(Boolean))];
};

const getOdishaDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && ODISHA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return ODISHA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return ODISHA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getOdishaDataGovMarket = (_canonDist, canonMarket) =>
  ODISHA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  ODISHA_CANONICAL_DISTRICTS,
  ODISHA_DISTRICT_ALIASES,
  ODISHA_DISTRICT_MARKETS,
  isIgnoredOdishaMarket,
  canonicalizeOdishaMarket,
  resolveOdishaOwnerDistrict,
  belongsToOdishaDistrict,
  getOdishaMarketsForDistrict,
  getOdishaMarketAliases,
  getOdishaQueryDistrictsForMarket,
  getOdishaDataGovDistricts,
  getOdishaDataGovMarket,
};
