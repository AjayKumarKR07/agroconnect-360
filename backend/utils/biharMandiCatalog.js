// Authoritative Bihar (38 Districts)
// District & Market catalog, Data.gov.in slash/typo district queries, and Agmarknet market aliases.

const normalizeBiharKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const BIHAR_CANONICAL_DISTRICTS = [
  "Araria",
  "Arwal",
  "Aurangabad",
  "Banka",
  "Begusarai",
  "Bhagalpur",
  "Bhojpur",
  "Buxar",
  "Darbhanga",
  "East Champaran",
  "Gaya",
  "Gopalganj",
  "Jamui",
  "Jehanabad",
  "Kaimur",
  "Katihar",
  "Khagaria",
  "Kishanganj",
  "Lakhisarai",
  "Madhepura",
  "Madhubani",
  "Munger",
  "Muzaffarpur",
  "Nalanda",
  "Nawada",
  "Patna",
  "Purnia",
  "Rohtas",
  "Saharsa",
  "Samastipur",
  "Saran",
  "Sheikhpura",
  "Sheohar",
  "Sitamarhi",
  "Siwan",
  "Supaul",
  "Vaishali",
  "West Champaran",
];

const BIHAR_DISTRICT_ALIASES = {
  "Aurangabad": ["Aurangabad", "Aurangabad(BH)", "Aurangabad (BH)"],
  "East Champaran": [
    "East Champaran",
    "East Champaran/ Motihari",
    "East Champaran/Motihari",
    "East Champaran (Motihari)",
    "Purbi Champaran",
    "Purba Champaran",
    "Motihari",
  ],
  "Kaimur": [
    "Kaimur",
    "Kaimur/Bhabhua",
    "Kaimur/ Bhabhua",
    "Kaimur/Bhabua",
    "Kaimur/ Bhabua",
    "Kaimur (Bhabua)",
    "Kaimur (Bhabhua)",
    "Bhabhua",
    "Bhabua",
  ],
  "Munger": ["Munger", "Monghyr", "Munger/Monghyr"],
  "Purnia": ["Purnia", "Purnea"],
  "Saran": ["Saran", "Chhapra", "Chapra"],
  "Vaishali": ["Vaishali", "Hajipur"],
  "West Champaran": [
    "West Champaran",
    "Pashchim Champaran",
    "Paschim Champaran",
    "West Champaran/ Bettiah",
    "West Champaran/Bettiah",
    "Bettiah",
  ],
};

// Preferred district strings when querying Data.gov.in APIs
const BIHAR_DATAGOV_DISTRICT_QUERIES = {
  "East Champaran": ["East Champaran/ Motihari", "East Champaran"],
  "Kaimur": ["Kaimur/Bhabhua", "Kaimur", "Kaimur (Bhabua)"],
  "Munger": ["Munger", "Monghyr"],
  "Purnia": ["Purnea", "Purnia"],
  "Saran": ["Saran", "Chhapra"],
  "West Champaran": ["West Champaran/ Bettiah", "West Champaran", "Pashchim Champaran"],
};

const BIHAR_LEGACY_PARENT_DISTRICTS = {
  "Saran": ["Chhapra"],
};

/**
 * Verified clean markets per Bihar district across Data.gov.in Live/Historical, MongoDB, and Kaggle,
 * fixing severe Agmarknet/Kaggle typos (Arreria, Aarah, Buxur, Dumarao, Jahajharpur, Shekhpura,
 * Kaswa, Maharjganj, Jaitipir, Saidpurhat, Balliah, Naugachiya, Biharsharif), merging APMC suffixes,
 * moving Chhapra under Saran, and ignoring fake blank-market district placeholders.
 */
const BIHAR_DISTRICT_MARKETS = {
  "Araria": {
    "Araria": ["Araria", "Araria APMC", "Arreria", "Arreria APMC"],
    "Forbesganj": ["Forbesganj", "Forbesganj APMC"],
    "Raniganj": ["Raniganj", "Raniganj APMC"],
  },
  "Arwal": {
    "Arwal": ["Arwal", "Arwal APMC"],
  },
  "Aurangabad": {
    "Aurangabad": ["Aurangabad", "Aurangabad APMC"],
  },
  "Banka": {
    "Amarpur": ["Amarpur", "Amarpur APMC"],
    "Barahat": ["Barahat", "Barahat APMC"],
    "Rajaun": ["Rajaun", "Rajaun APMC"],
  },
  "Begusarai": {
    "Ballia": ["Ballia", "Ballia APMC", "Balliah", "Balliah APMC"],
    "Begusarai": ["Begusarai", "Begusarai APMC"],
    "Teghra": ["Teghra", "Teghra APMC"],
  },
  "Bhagalpur": {
    "Bhagalpur": ["Bhagalpur", "Bhagalpur APMC"],
    "Naugachhia": ["Naugachhia", "Naugachhia APMC", "Naugachiya", "Naugachiya APMC"],
  },
  "Bhojpur": {
    "Arrah": ["Arrah", "Arrah APMC", "Aarah", "Aarah APMC"],
    "Piro": ["Piro", "Piro APMC"],
  },
  "Buxar": {
    "Brahmpur": ["Brahmpur", "Brahmpur APMC"],
    "Buxar": ["Buxar", "Buxar APMC", "Buxur", "Buxur APMC"],
    "Dumraon": ["Dumraon", "Dumraon APMC", "Dumarao", "Dumarao APMC"],
  },
  "Darbhanga": {
    "Bahadurpur (Ekmi Ghat)": ["Bahadurpur (Ekmi Ghat)", "Bahadurpur (Ekmi Ghat) APMC"],
    "Biraul": ["Biraul", "Biraul APMC"],
    "Darbhanga": ["Darbhanga", "Darbhanga APMC"],
  },
  "East Champaran": {
    "Chakia": ["Chakia", "Chakia APMC"],
    "Madhuban": ["Madhuban", "Madhuban APMC"],
    "Motihari": ["Motihari", "Motihari APMC"],
    "Raxaul": ["Raxaul", "Raxaul APMC"],
  },
  "Gaya": {
    "Gaya": ["Gaya", "Gaya APMC"],
  },
  "Jamui": {
    "Jamui": ["Jamui", "Jamui APMC"],
    "Sikandara": ["Sikandara", "Sikandara APMC", "Sikandra"],
  },
  "Jehanabad": {
    "Jehanabad": ["Jehanabad", "Jehanabad APMC"],
  },
  "Kaimur": {
    "Mohania": ["Mohania", "Mohania APMC", "Mohana", "Mohana APMC"],
  },
  "Khagaria": {
    "Khagaria": ["Khagaria", "Khagaria APMC"],
    "Mansi Mandi": ["Mansi Mandi", "Mansi Mandi APMC"],
  },
  "Kishanganj": {
    "Bahadurganj": ["Bahadurganj", "Bahadurganj APMC"],
    "Kishanganj": ["Kishanganj", "Kishanganj APMC"],
    "Thakurganj": ["Thakurganj", "Thakurganj APMC"],
  },
  "Madhepura": {
    "Bihariganj": ["Bihariganj", "Bihariganj APMC"],
    "Madhepura": ["Madhepura", "Madhepura APMC"],
    "Murliganj": ["Murliganj", "Murliganj APMC"],
    "Singheshwar": ["Singheshwar", "Singheshwar APMC", "Singheswarsthan"],
  },
  "Madhubani": {
    "Benipatti": ["Benipatti", "Benipatti APMC"],
    "Jainagar": ["Jainagar", "Jainagar APMC", "Jaynagar"],
    "Jhanjharpur": ["Jhanjharpur", "Jhanjharpur APMC", "Jahajharpur", "Jahajharpur APMC"],
    "Madhubani": ["Madhubani", "Madhubani APMC"],
  },
  "Muzaffarpur": {
    "Bhagwanpur Mandi": ["Bhagwanpur Mandi", "Bhagwanpur Mandi APMC"],
    "Muzaffarpur": ["Muzaffarpur", "Muzaffarpur APMC"],
  },
  "Nalanda": {
    "Bihar Sharif": ["Bihar Sharif", "Bihar Sharif APMC", "Biharsharif", "Biharsharif APMC"],
    "Harnaut": ["Harnaut", "Harnaut APMC"],
  },
  "Nawada": {
    "Nawada": ["Nawada", "Nawada APMC"],
  },
  "Patna": {
    "Bihta": ["Bihta", "Bihta APMC"],
    "Danapur": ["Danapur", "Danapur APMC"],
    "Mokama": ["Mokama", "Mokama APMC"],
    "Patna (Musallahpur)": ["Patna (Musallahpur)", "Patna (Musallahpur) APMC"],
    "Patna City": ["Patna City", "Patna City APMC"],
  },
  "Purnia": {
    "Gulabbagh": ["Gulabbagh", "Gulabbagh APMC"],
    "Kasba": ["Kasba", "Kasba APMC", "Kaswa", "Kaswa APMC"],
  },
  "Rohtas": {
    "Kochas (Balthari)": ["Kochas (Balthari)", "Kochas (Balthari) APMC"],
    "Natwar": ["Natwar", "Natwar APMC"],
    "Nokha": ["Nokha", "Nokha APMC"],
    "Sasaram": ["Sasaram", "Sasaram APMC"],
    "Vikramganj": ["Vikramganj", "Vikramganj APMC", "Bikramganj"],
  },
  "Saharsa": {
    "Saharsa": ["Saharsa", "Saharsa APMC"],
  },
  "Samastipur": {
    "Saidpur Hat": ["Saidpur Hat", "Saidpur Hat APMC", "Saidpurhat", "Saidpurhat APMC"],
    "Samastipur": ["Samastipur", "Samastipur APMC"],
    "Tajpur": ["Tajpur", "Tajpur APMC"],
  },
  "Saran": {
    "Chhapra": ["Chhapra", "Chhapra APMC", "Chapra"],
    "Sonpur": ["Sonpur", "Sonpur APMC"],
  },
  "Sheikhpura": {
    "Barbigha": ["Barbigha", "Barbigha APMC"],
    "Sheikhpura": ["Sheikhpura", "Sheikhpura APMC", "Shekhpura", "Shekhpura APMC"],
  },
  "Sheohar": {
    "Sheohar": ["Sheohar", "Sheohar APMC"],
  },
  "Sitamarhi": {
    "Sitamarhi": ["Sitamarhi", "Sitamarhi APMC"],
  },
  "Siwan": {
    "Maharajganj": ["Maharajganj", "Maharajganj APMC", "Maharjganj", "Maharjganj APMC"],
    "Siwan": ["Siwan", "Siwan APMC"],
  },
  "Supaul": {
    "Birpur": ["Birpur", "Birpur APMC"],
    "Supaul": ["Supaul", "Supaul APMC"],
    "Triveniganj": ["Triveniganj", "Triveniganj APMC"],
  },
  "Vaishali": {
    "Hajipur": ["Hajipur", "Hajipur APMC"],
    "Jaitipur Mandi (Lalganj)": [
      "Jaitipur Mandi (Lalganj)",
      "Jaitipir Mandi, Lalganj block",
      "Jaitipir Mandi, Lalganj Block",
      "Jaitipur Mandi, Lalganj Block",
    ],
    "Parsoniya Mandi (Mahua)": [
      "Parsoniya Mandi (Mahua)",
      "Parsoniya Mandi, Mahua block",
      "Parsoniya Mandi, Mahua Block",
    ],
  },
};

const BIHAR_DATAGOV_MARKET_EXACT = {
  "Araria": "Arreria",
  "Arrah": "Aarah",
  "Ballia": "Balliah",
  "Bihar Sharif": "Biharsharif",
  "Buxar": "Buxur",
  "Dumraon": "Dumarao",
  "Jaitipur Mandi (Lalganj)": "Jaitipir Mandi, Lalganj block",
  "Jhanjharpur": "Jahajharpur",
  "Kasba": "Kaswa",
  "Maharajganj": "Maharjganj",
  "Mohania": "Mohana",
  "Naugachhia": "Naugachiya",
  "Parsoniya Mandi (Mahua)": "Parsoniya Mandi, Mahua block",
  "Saidpur Hat": "Saidpurhat",
  "Sheikhpura": "Shekhpura",
  "Singheshwar": "Singheswarsthan",
};

// Districts where the bare district name is ONLY a Kaggle blank-market placeholder (not a real APMC name)
const BIHAR_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "banka",
  "bhojpur",
  "patna",
  "rohtas",
  "vaishali",
]);

const BIHAR_BY_DISTRICT_KEY = new Map();
const BIHAR_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(BIHAR_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeBiharKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!BIHAR_OWNER_BY_MARKET_KEY.has(ak)) {
        BIHAR_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      BIHAR_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  BIHAR_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripBiharApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredBiharMarket = (rawMarket, canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  const distKey = normalizeBiharKey(canonDist);
  const mktKey = normalizeBiharKey(stripBiharApmc(s));
  if (BIHAR_BLANK_PLACEHOLDER_DISTRICTS.has(distKey) && mktKey === distKey) {
    return true;
  }
  return false;
};

const canonicalizeBiharMarket = (canonDist, rawMarket) => {
  if (isIgnoredBiharMarket(rawMarket, canonDist)) return "";
  const stripped = stripBiharApmc(rawMarket);
  const fullKey = normalizeBiharKey(rawMarket);
  const strippedKey = normalizeBiharKey(stripped);

  const distEntry = BIHAR_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    BIHAR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    BIHAR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = BIHAR_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveBiharOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredBiharMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeBiharKey(rawMarket);
  const strippedKey = normalizeBiharKey(stripBiharApmc(rawMarket));
  const owners =
    BIHAR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    BIHAR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToBiharDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredBiharMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeBiharKey(rawMarket);
  const strippedKey = normalizeBiharKey(stripBiharApmc(rawMarket));
  const distEntry = BIHAR_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    BIHAR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    BIHAR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getBiharMarketsForDistrict = (canonDist) => {
  const distEntry = BIHAR_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getBiharMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeBiharMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = BIHAR_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getBiharQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = BIHAR_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getBiharDataGovDistricts = (canonDist) =>
  BIHAR_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getBiharDataGovMarket = (_canonDist, canonMarket) =>
  BIHAR_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  BIHAR_CANONICAL_DISTRICTS,
  BIHAR_DISTRICT_ALIASES,
  BIHAR_DISTRICT_MARKETS,
  isIgnoredBiharMarket,
  canonicalizeBiharMarket,
  resolveBiharOwnerDistrict,
  belongsToBiharDistrict,
  getBiharMarketsForDistrict,
  getBiharMarketAliases,
  getBiharQueryDistrictsForMarket,
  getBiharDataGovDistricts,
  getBiharDataGovMarket,
};
