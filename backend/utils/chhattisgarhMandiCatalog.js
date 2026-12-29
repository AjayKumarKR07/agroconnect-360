// Authoritative Chhattisgarh (33 Districts including 2020/2022 reorganizations)
// District & Market catalog, legacy parent-district / typo resolution, and Data.gov.in query tables.

const normalizeCgKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const CHHATTISGARH_CANONICAL_DISTRICTS = [
  "Balod",
  "Baloda Bazar",
  "Balrampur",
  "Bastar",
  "Bemetara",
  "Bijapur",
  "Bilaspur",
  "Dantewada",
  "Dhamtari",
  "Durg",
  "Gariaband",
  "Gaurela-Pendra-Marwahi",
  "Janjgir-Champa",
  "Jashpur",
  "Kabirdham",
  "Kanker",
  "Khairagarh-Chhuikhadan-Gandai",
  "Kondagaon",
  "Korba",
  "Koriya",
  "Mahasamund",
  "Manendragarh-Chirmiri-Bharatpur",
  "Mohla-Manpur-Ambagarh Chowki",
  "Mungeli",
  "Narayanpur",
  "Raigarh",
  "Raipur",
  "Rajnandgaon",
  "Sakti",
  "Sarangarh-Bilaigarh",
  "Sukma",
  "Surajpur",
  "Surguja",
];

const CHHATTISGARH_DISTRICT_ALIASES = {
  "Baloda Bazar": [
    "Baloda Bazar",
    "Balodabazar",
    "Balodabazar-Bhatapara",
    "Baloda Bazar-Bhatapara",
  ],
  "Balrampur": [
    "Balrampur",
    "Balrampur-Ramanujganj",
    "Balrampur Ramanujganj",
  ],
  "Dantewada": ["Dantewada", "Dakshin Bastar Dantewada"],
  "Gariaband": ["Gariaband", "Gariyaband"],
  "Gaurela-Pendra-Marwahi": [
    "Gaurela-Pendra-Marwahi",
    "Gourela-Pendra-Marwahi",
    "Gaurela Pendra Marwahi",
    "GPM",
  ],
  "Janjgir-Champa": ["Janjgir-Champa", "Janjgir", "Janjgir Champa"],
  "Jashpur": ["Jashpur", "Jaspur"],
  "Kabirdham": ["Kabirdham", "Kawardha", "Kabirdham (Kawardha)"],
  "Kanker": ["Kanker", "Uttar Bastar Kanker"],
  "Khairagarh-Chhuikhadan-Gandai": [
    "Khairagarh-Chhuikhadan-Gandai",
    "Khairagarh Chhuikhadan Gandai",
    "Khairagarh",
  ],
  "Kondagaon": ["Kondagaon", "Kondagoan"],
  "Koriya": ["Koriya", "Koria", "Korea"],
  "Manendragarh-Chirmiri-Bharatpur": [
    "Manendragarh-Chirmiri-Bharatpur",
    "Manendragarh Chirmiri Bharatpur",
    "MCB",
  ],
  "Mohla-Manpur-Ambagarh Chowki": [
    "Mohla-Manpur-Ambagarh Chowki",
    "Mohla Manpur Ambagarh Chowki",
    "Mohla-Manpur",
  ],
  "Mungeli": ["Mungeli", "Munguli"],
  "Surguja": ["Surguja", "Sarguja", "Ambikapur"],
};

// Preferred district strings when querying Data.gov.in APIs
const CHHATTISGARH_DATAGOV_DISTRICT_QUERIES = {
  "Baloda Bazar": ["Balodabazar", "Baloda Bazar"],
  "Gariaband": ["Gariyaband", "Gariaband"],
  "Gaurela-Pendra-Marwahi": ["Bilaspur", "Gaurela-Pendra-Marwahi"],
  "Janjgir-Champa": ["Janjgir", "Janjgir-Champa"],
  "Khairagarh-Chhuikhadan-Gandai": ["Rajnandgaon", "Khairagarh-Chhuikhadan-Gandai"],
  "Koriya": ["Koria", "Koriya"],
  "Manendragarh-Chirmiri-Bharatpur": ["Koria", "Koriya", "Manendragarh-Chirmiri-Bharatpur"],
  "Mohla-Manpur-Ambagarh Chowki": ["Rajnandgaon", "Mohla-Manpur-Ambagarh Chowki"],
  "Sakti": ["Sakti", "Janjgir"],
  "Sarangarh-Bilaigarh": ["Raigarh", "Balodabazar", "Sarangarh-Bilaigarh"],
};

// Markets carved out from a different historical parent district within split districts
const CHHATTISGARH_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Bhatgaon": ["Balodabazar", "Sarangarh-Bilaigarh"],
  "Baramkela": ["Raigarh", "Sarangarh-Bilaigarh"],
  "Kedar": ["Raigarh", "Sarangarh-Bilaigarh"],
  "Sarangarh": ["Raigarh", "Sarangarh-Bilaigarh"],
};

const CHHATTISGARH_LEGACY_PARENT_DISTRICTS = {
  "Gaurela-Pendra-Marwahi": ["Bilaspur"],
  "Khairagarh-Chhuikhadan-Gandai": ["Rajnandgaon"],
  "Manendragarh-Chirmiri-Bharatpur": ["Koria", "Koriya"],
  "Mohla-Manpur-Ambagarh Chowki": ["Rajnandgaon"],
  "Sakti": ["Janjgir", "Janjgir-Champa"],
  "Sarangarh-Bilaigarh": ["Raigarh", "Balodabazar", "Baloda Bazar"],
};

/**
 * Verified clean markets across Data.gov.in Historical/Live, MongoDB MandiCatalog/MarketPrice,
 * and Kaggle, fixing Agmarknet typos, merging APMC duplicates, reassigning markets to the
 * 2020/2022 split districts (Gaurela-Pendra-Marwahi, Sakti, Sarangarh-Bilaigarh,
 * Khairagarh-Chhuikhadan-Gandai, Mohla-Manpur-Ambagarh Chowki, Manendragarh-Chirmiri-Bharatpur),
 * and rescuing Chhattisgarh Balrampur markets mislabeled under Uttar Pradesh.
 */
const CHHATTISGARH_DISTRICT_MARKETS = {
  "Balod": {
    "Balod": ["Balod", "Balod APMC"],
    "Dondi": ["Dondi", "Dondi APMC"],
    "Dondi Lohara": ["Dondi Lohara", "Dondilohara", "Dondilohara APMC"],
    "Gurur": ["Gurur", "Gurur APMC"],
  },
  "Baloda Bazar": {
    "Baloda Bazar": ["Baloda Bazar", "Balodabazar", "Balodabazar APMC"],
    "Bhatapara": ["Bhatapara", "Bhatapara APMC"],
    "Kasdol": ["Kasdol", "Kasdol APMC"],
  },
  "Balrampur": {
    "Bariya": ["Bariya", "Bariya APMC"],
    "Kusmi": ["Kusmi", "Kusmee", "Kusmee APMC"],
    "Rajpur": ["Rajpur", "Rajpur APMC"],
    "Ramanujganj": ["Ramanujganj", "Ramanujganj APMC"],
  },
  "Bastar": {
    "Bastar": ["Bastar", "Bastar APMC"],
    "Devda": ["Devda", "Devda APMC"],
    "Jagdalpur": ["Jagdalpur", "Jagdalpur APMC"],
    "Jaitgiri": ["Jaitgiri", "Jaitgiri APMC"],
    "Karpawand": ["Karpawand", "Karpawand APMC"],
    "Lohandiguda": ["Lohandiguda", "Lohandiguda APMC"],
    "Muli": ["Muli", "Muli APMC"],
    "Tokapal": ["Tokapal", "Tokapal APMC"],
  },
  "Bemetara": {
    "Bemetara": ["Bemetara", "Bemetara APMC"],
    "Berla": ["Berla", "Berla APMC"],
    "Dadhi": ["Dadhi", "Dadhi APMC"],
    "Saja": ["Saja", "Saja APMC"],
    "Sambalpur (Bemetara)": ["Sambalpur (Bemetara)", "Sambalpur (Bemetra)"],
  },
  "Bijapur": {
    "Bharamgarh": ["Bharamgarh", "Bharamgarh APMC"],
    "Bhopalpattnam": ["Bhopalpattnam", "Bhopalpattnam APMC"],
    "Bijapur": ["Bijapur", "Bijapur APMC"],
  },
  "Bilaspur": {
    "Bilaspur": ["Bilaspur", "Bilaspur APMC"],
    "Bilha": ["Bilha", "Bilha APMC"],
    "Jairamnagar": ["Jairamnagar", "Jairamnagar APMC"],
    "Kota": ["Kota", "Kota APMC"],
    "Ratanpur": ["Ratanpur", "Ratanpur APMC"],
    "Sakri": ["Sakri", "Sakri APMC"],
    "Takhatpur": ["Takhatpur", "Takhatpur APMC"],
    "Tiphra": ["Tiphra", "Tiphra APMC"],
  },
  "Dantewada": {
    "Gidam": ["Gidam", "Gidam APMC"],
  },
  "Dhamtari": {
    "Belargaon": ["Belargaon", "Belargaon APMC"],
    "Boraee": ["Boraee", "Boraee APMC"],
    "Dhamtari": ["Dhamtari", "Dhamtari APMC"],
    "Gattasilli": ["Gattasilli", "Gattasilli APMC"],
    "Kurud": ["Kurud", "Kurud APMC"],
    "Nagari": ["Nagari", "Nagari APMC"],
    "Risgaon": ["Risgaon", "Risgaon APMC"],
  },
  "Durg": {
    "Ahivara": ["Ahivara", "Ahivara APMC"],
    "Dhamdha": ["Dhamdha", "Dhamdha APMC"],
    "Durg": ["Durg", "Durg APMC"],
    "Khamhariya": ["Khamhariya", "Khamhariya APMC"],
    "Patan": ["Patan", "Patan APMC"],
  },
  "Gariaband": {
    "Chhura": ["Chhura", "Chura", "Chura APMC"],
    "Devbhog": ["Devbhog", "Devbhog APMC", "Deobhog"],
    "Gariaband": ["Gariaband", "Gariyaband", "Gariyaband APMC"],
    "Rajim": ["Rajim", "Rajim APMC"],
  },
  "Gaurela-Pendra-Marwahi": {
    "Gaurela": ["Gaurela", "Gaurella", "Gaurella APMC"],
    "Pendra Road": ["Pendra Road", "Pendraroad", "Pendraroad APMC"],
  },
  "Janjgir-Champa": {
    "Akaltara": ["Akaltara", "Akaltara APMC"],
    "Baloda (Janjgir Campus)": ["Baloda (Janjgir Campus)", "Baloda(Janjgir Campus)"],
    "Birra": ["Birra", "Birra APMC"],
    "Champa": ["Champa", "Champa APMC"],
    "Janjgir": ["Janjgir", "Janjgir APMC"],
    "Naila": ["Naila", "Naila APMC"],
    "Shivrinarayanpur": ["Shivrinarayanpur", "Shivrinarayanpur APMC"],
  },
  "Jashpur": {
    "Bagicha": ["Bagicha", "Bageecha", "Bageecha APMC"],
    "Jashpur": ["Jashpur", "Jaspur", "Jaspur APMC"],
    "Kotba": ["Kotba", "Kotba APMC"],
    "Kunkuri": ["Kunkuri", "Kunkuri APMC"],
    "Pathalgaon": ["Pathalgaon", "Pathalgaon APMC"],
  },
  "Kabirdham": {
    "Kawardha": ["Kawardha", "Kawardha APMC"],
    "Pandariya": ["Pandariya", "Pandariya APMC"],
    "Pipriya": ["Pipriya", "Pipriya APMC"],
  },
  "Kanker": {
    "Amoda": ["Amoda", "Amoda APMC"],
    "Antagarh": ["Antagarh", "Antagarh APMC"],
    "Bardewri": ["Bardewri", "Bardewri APMC"],
    "Bhanupratappur": ["Bhanupratappur", "Bhanupratappur APMC"],
    "Charama": ["Charama", "Charama APMC"],
    "Dudhawa": ["Dudhawa", "Dudhawa APMC"],
    "Kanker": ["Kanker", "Kanker APMC"],
    "Korar": ["Korar", "Korar APMC"],
    "Lakhanpuri": ["Lakhanpuri", "Lakhanpuri APMC"],
    "Narharpur": ["Narharpur", "Narharpur APMC"],
    "Pakhanjur": ["Pakhanjur", "Pakhanjur APMC"],
    "Sambalpur": ["Sambalpur", "Sambalpur APMC"],
    "Sarona": ["Sarona", "Sarona APMC"],
  },
  "Khairagarh-Chhuikhadan-Gandai": {
    "Bazar Atriya": ["Bazar Atriya", "Bazar Atriya ", "Bazar Ataria"],
    "Gandai": ["Gandai", "Gandai APMC"],
    "Khairagarh": ["Khairagarh", "Kheragarh", "Kheragarh APMC"],
  },
  "Kondagaon": {
    "Bade Dongar": ["Bade Dongar", "Bededonger", "Bededonger APMC", "Bededongar"],
    "Chhinari": ["Chhinari", "Chhinari APMC"],
    "Dhanora": ["Dhanora", "Dhanora APMC"],
    "Gamhari": ["Gamhari", "Gamhari APMC"],
    "Hirapur": ["Hirapur", "Hirapur APMC"],
    "Keshkal": ["Keshkal", "Keshkal APMC"],
    "Kondagaon": ["Kondagaon", "Kondagoan", "Kondagoan APMC"],
    "Makdi": ["Makdi", "Makdi APMC"],
    "Mardapal": ["Mardapal", "Mardapal APMC"],
    "Pharasgaon": ["Pharasgaon", "Pharasgaon APMC"],
    "Vishrampur": ["Vishrampur", "Vishrampur APMC"],
  },
  "Korba": {
    "Bhaisma": ["Bhaisma", "Bhaisma APMC"],
    "Katghora": ["Katghora", "Katghora APMC"],
  },
  "Koriya": {
    "Baikunthpur": ["Baikunthpur", "Baikunthpur APMC"],
  },
  "Mahasamund": {
    "Bagbahara": ["Bagbahara", "Bagbahra", "Bagbahra APMC"],
    "Basna": ["Basna", "Basana", "Basana APMC"],
    "Bhavarpur": ["Bhavarpur", "Bhavarpur APMC"],
    "Bheemkhoj": ["Bheemkhoj", "Bheemkhoj APMC"],
    "Bhoring": ["Bhoring", "Bhoring APMC"],
    "Bhurkoni": ["Bhurkoni", "Bhurkoni APMC"],
    "Jhalap": ["Jhalap", "Jhalap APMC"],
    "Komakhan": ["Komakhan", "Komakhan APMC"],
    "Mahasamund": ["Mahasamund", "Mahasamund APMC"],
    "Pirda": ["Pirda", "Pirda APMC"],
    "Pithora": ["Pithora", "Pithoura", "Pithoura APMC"],
    "Sakra": ["Sakra", "Sakra APMC"],
    "Saraipali": ["Saraipali", "Sarayapali", "Sarayapali APMC"],
    "Sindhanpur": ["Sindhanpur", "Sindhanpur APMC"],
    "Tendukona": ["Tendukona", "Tendukona APMC"],
  },
  "Manendragarh-Chirmiri-Bharatpur": {
    "Manendragarh": ["Manendragarh", "Manendragarh APMC"],
  },
  "Mohla-Manpur-Ambagarh Chowki": {
    "Ambagarh Chowki": ["Ambagarh Chowki", "Ambagarh Chowki APMC"],
    "Bandhabazar": ["Bandhabazar", "Bandha Bazar"],
  },
  "Mungeli": {
    "Lormi": ["Lormi", "Lormi APMC"],
    "Mungeli": ["Mungeli", "Munguli", "Munguli APMC"],
    "Pathariya": ["Pathariya", "Pathriya APMC", "Pathriya"],
    "Sargaon": ["Sargaon", "Sargaon APMC"],
  },
  "Narayanpur": {
    "Narayanpur": ["Narayanpur", "Narayanpur APMC"],
  },
  "Raigarh": {
    "Gharghoda": ["Gharghoda", "Gharghoda APMC"],
    "Kharsia": ["Kharsia", "Kharsiya", "Kharsiya APMC"],
    "Raigarh": ["Raigarh", "Raigarh APMC"],
  },
  "Raipur": {
    "Abhanpur": ["Abhanpur", "Abhanpur APMC"],
    "Anand Nagar": ["Anand Nagar", "Anand Nagar APMC"],
    "Arang": ["Arang", "Arang APMC"],
    "Kharora": ["Kharora", "Kharora APMC"],
    "Navagaon": ["Navagaon", "Navagaon APMC"],
    "Navapara": ["Navapara", "Navapara APMC"],
    "Neora": ["Neora", "Neora APMC"],
    "Raipur": ["Raipur", "Raipur APMC"],
  },
  "Rajnandgaon": {
    "Chhuria": ["Chhuria", "Chhuria APMC"],
    "Dongargaon": ["Dongargaon", "Dongargaon APMC"],
    "Dongargarh": ["Dongargarh", "Dongargarh APMC"],
    "Rajnandgaon": ["Rajnandgaon", "Rajnandgaon APMC"],
  },
  "Sakti": {
    "Amandula": ["Amandula", "Amandula APMC", "Amadula", "Amadula APMC"],
    "Baradwar": ["Baradwar", "Baradwar APMC"],
    "Chandrapur": ["Chandrapur", "Chandrapur APMC"],
    "Hasaud": ["Hasaud", "Hasoad APMC", "Hasoad"],
    "Jaijaipur": ["Jaijaipur", "Jaijaipur APMC"],
    "Kotmi": ["Kotmi", "Kotmi APMC"],
    "Sakti": ["Sakti", "Sakti APMC", "Shakti", "Shakti APMC"],
  },
  "Sarangarh-Bilaigarh": {
    "Baramkela": ["Baramkela", "Baramkela APMC"],
    "Bhatgaon": ["Bhatgaon", "Bhatgaon APMC"],
    "Kedar": ["Kedar", "Kedar APMC"],
    "Sarangarh": ["Sarangarh", "Sarangarh APMC"],
  },
  "Sukma": {
    "Doranpal": ["Doranpal", "Doranpal APMC"],
    "Konta": ["Konta", "Konta APMC"],
    "Kukanar": ["Kukanar", "Kukanar APMC"],
    "Sukma": ["Sukma", "Sukma APMC"],
  },
  "Surajpur": {
    "Pratappur": ["Pratappur", "Pratappur APMC"],
    "Surajpur": ["Surajpur", "Surajpur APMC"],
  },
  "Surguja": {
    "Ambikapur": ["Ambikapur", "Ambikapur APMC"],
    "Kakni": ["Kakni", "Kakni APMC"],
    "Raghunathpur": ["Raghunathpur", "Raghunathpur APMC"],
    "Sitapur": ["Sitapur", "Sitapur APMC"],
    "Udaipur": ["Udaipur", "Udaypur", "Udaypur APMC"],
  },
};

const CHHATTISGARH_DATAGOV_MARKET_EXACT = {
  "Amandula": "Amandula APMC",
  "Bade Dongar": "Bededonger",
  "Bagbahara": "Bagbahra",
  "Bagicha": "Bageecha",
  "Baloda (Janjgir Campus)": "Baloda(Janjgir Campus)",
  "Baloda Bazar": "Balodabazar",
  "Basna": "Basana",
  "Bazar Atriya": "Bazar Atriya ",
  "Chhura": "Chura",
  "Dondi Lohara": "Dondilohara",
  "Gariaband": "Gariyaband",
  "Gaurela": "Gaurella",
  "Hasaud": "Hasoad APMC",
  "Jashpur": "Jaspur",
  "Khairagarh": "Kheragarh",
  "Kharsia": "Kharsiya",
  "Kondagaon": "Kondagoan",
  "Kusmi": "Kusmee",
  "Mungeli": "Munguli",
  "Pathariya": "Pathriya APMC",
  "Pendra Road": "Pendraroad",
  "Pithora": "Pithoura",
  "Sakti": "Sakti APMC",
  "Sambalpur (Bemetara)": "Sambalpur (Bemetra)",
  "Saraipali": "Sarayapali",
  "Udaipur": "Udaypur",
};

const CG_BY_DISTRICT_KEY = new Map();
const CG_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(CHHATTISGARH_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeCgKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!CG_OWNER_BY_MARKET_KEY.has(ak)) {
        CG_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      CG_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  CG_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripCgApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredChhattisgarhMarket = (rawMarket, _canonDist = "") => {
  return !String(rawMarket || "").trim();
};

const canonicalizeChhattisgarhMarket = (canonDist, rawMarket) => {
  if (isIgnoredChhattisgarhMarket(rawMarket, canonDist)) return "";
  const stripped = stripCgApmc(rawMarket);
  const fullKey = normalizeCgKey(rawMarket);
  const strippedKey = normalizeCgKey(stripped);

  const distEntry = CG_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    CG_OWNER_BY_MARKET_KEY.get(fullKey) ||
    CG_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = CG_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveChhattisgarhOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredChhattisgarhMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeCgKey(rawMarket);
  const strippedKey = normalizeCgKey(stripCgApmc(rawMarket));
  const owners =
    CG_OWNER_BY_MARKET_KEY.get(fullKey) ||
    CG_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToChhattisgarhDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredChhattisgarhMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeCgKey(rawMarket);
  const strippedKey = normalizeCgKey(stripCgApmc(rawMarket));
  const distEntry = CG_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    CG_OWNER_BY_MARKET_KEY.get(fullKey) ||
    CG_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getChhattisgarhMarketsForDistrict = (canonDist) => {
  const distEntry = CG_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getChhattisgarhMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeChhattisgarhMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = CG_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getChhattisgarhQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = CHHATTISGARH_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getChhattisgarhDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && CHHATTISGARH_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return CHHATTISGARH_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return CHHATTISGARH_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getChhattisgarhDataGovMarket = (_canonDist, canonMarket) =>
  CHHATTISGARH_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  CHHATTISGARH_CANONICAL_DISTRICTS,
  CHHATTISGARH_DISTRICT_ALIASES,
  CHHATTISGARH_DISTRICT_MARKETS,
  isIgnoredChhattisgarhMarket,
  canonicalizeChhattisgarhMarket,
  resolveChhattisgarhOwnerDistrict,
  belongsToChhattisgarhDistrict,
  getChhattisgarhMarketsForDistrict,
  getChhattisgarhMarketAliases,
  getChhattisgarhQueryDistrictsForMarket,
  getChhattisgarhDataGovDistricts,
  getChhattisgarhDataGovMarket,
};
