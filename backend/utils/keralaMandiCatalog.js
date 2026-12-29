// Authoritative Kerala (14 Official Districts)
// District & Market catalog, Data.gov.in legacy/misspelled district & market queries,
// VFPCK / EEC / Agmarknet market normalizations, and blank-placeholder stripping.

const normalizeKlKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const KERALA_CANONICAL_DISTRICTS = [
  "Alappuzha",
  "Ernakulam",
  "Idukki",
  "Kannur",
  "Kasaragod",
  "Kollam",
  "Kottayam",
  "Kozhikode",
  "Malappuram",
  "Palakkad",
  "Pathanamthitta",
  "Thiruvananthapuram",
  "Thrissur",
  "Wayanad",
];

const KERALA_DISTRICT_ALIASES = {
  "Alappuzha": ["Alappuzha", "Alleppey"],
  "Ernakulam": ["Ernakulam", "Kochi", "Cochin"],
  "Kannur": ["Kannur", "Cannanore"],
  "Kasaragod": ["Kasaragod", "Kasargod"],
  "Kollam": ["Kollam", "Quilon"],
  "Kozhikode": ["Kozhikode", "Kozhikode(Calicut)", "Kozhikode (Calicut)", "Calicut"],
  "Palakkad": ["Palakkad", "Palakad", "Palghat"],
  "Thiruvananthapuram": ["Thiruvananthapuram", "Trivandrum"],
  "Thrissur": ["Thrissur", "Thirssur", "Trichur"],
  "Wayanad": ["Wayanad", "Wynad"],
};

const KERALA_DATAGOV_DISTRICT_QUERIES = {
  "Alappuzha": ["Alappuzha", "Alleppey"],
  "Kasaragod": ["Kasargod", "Kasaragod"],
  "Kozhikode": ["Kozhikode(Calicut)", "Kozhikode"],
  "Palakkad": ["Palakad", "Palakkad"],
  "Thrissur": ["Thirssur", "Thrissur"],
};

// Districts where district-name == market-name was ONLY synthesized from blank CSV rows
const KERALA_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "idukki",
  "malappuram",
  "thiruvananthapuram",
]);

/**
 * Verified Kerala markets across all 14 districts combining Data.gov.in Historical
 * (4.6M+ records), MongoDB MandiCatalog/MarketPrice, Kaggle, and VFPCK/Agmarknet directories.
 */
const KERALA_DISTRICT_MARKETS = {
  "Alappuzha": {
    "Alappuzha": ["Alappuzha", "Alleppey"],
    "Aroor": ["Aroor"],
    "Chanthroor": ["Chanthroor", "Chandiroor"],
    "Chengannur": ["Chengannur"],
    "Cherthala": ["Cherthala"],
    "Dhara": ["Dhara"],
    "Haripad": ["Haripad", "Harippad"],
    "Kayamkulam": ["Kayamkulam", "Kayamkulam(Alleppey)", "Kayamkulam (Alleppey)"],
    "Madhavapuram": ["Madhavapuram"],
    "Mannar": ["Mannar"],
  },
  "Ernakulam": {
    "Aluva": ["Aluva", "Alwaye"],
    "Angamaly": ["Angamaly"],
    "Broadway Market": ["Broadway Market", "Broadway market"],
    "Ernakulam": ["Ernakulam"],
    "Keezhampara VFPCK": ["Keezhampara VFPCK", "Keezhampara  VFPCK"],
    "Koovappady VFPCK": ["Koovappady VFPCK", "Koovapadi VFPCK"],
    "Kothamangalam": ["Kothamangalam"],
    "Muvattupuzha": ["Muvattupuzha", "Moovattupuzha"],
    "North Paravur": ["North Paravur", "N. Paravur", "Paravur"],
    "Perumbavoor": ["Perumbavoor"],
    "Piravom": ["Piravom", "Piravam"],
    "Tripunithura": ["Tripunithura", "Thrippunithura"],
  },
  "Idukki": {
    "Adimali": ["Adimali"],
    "Kattappana": ["Kattappana"],
    "Munnar": ["Munnar"],
    "Nedumkandam": ["Nedumkandam"],
    "Thodupuzha": ["Thodupuzha"],
    "Vandiperiyar": ["Vandiperiyar"],
  },
  "Kannur": {
    "Chavassery VFPCK": ["Chavassery VFPCK"],
    "Irikkur": ["Irikkur"],
    "Iritty": ["Iritty", "Irityy"],
    "Kannur": ["Kannur", "Cannanore"],
    "Kolayad VFPCK": ["Kolayad VFPCK", "KOLAYAD VFPCK"],
    "Koodali VFPCK": ["Koodali VFPCK", "Koodali  VFPCK"],
    "Kuthuparamba": ["Kuthuparamba", "Kuthuparambu"],
    "Maloor VFPCK": ["Maloor VFPCK"],
    "Mangattidom VFPCK": ["Mangattidom VFPCK", "MANGATTIDOM VFPCK"],
    "Mattannur VFPCK": ["Mattannur VFPCK", "Mattannur  VFPCK"],
    "Pattiyam VFPCK": ["Pattiyam VFPCK", "Pattiyam  VFPCK"],
    "Payam VFPCK": ["Payam VFPCK", "PAYAM VFPCK"],
    "Payyannur": ["Payyannur", "Payyanur"],
    "Peravoor VFPCK": ["Peravoor VFPCK", "PERAVOOR VFPCK"],
    "Sreekandapuram VFPCK": ["Sreekandapuram VFPCK", "SREEKANDAPURAM VFPCK"],
    "Taliparamba": ["Taliparamba"],
    "Thalassery": ["Thalassery", "Thalasserry", "Tellicherry"],
  },
  "Kasaragod": {
    "Kanhangad": ["Kanhangad", "Kanjangadu"],
    "Kasaragod": ["Kasaragod", "Kasargod"],
    "Madikai VFPCK": ["Madikai VFPCK", "Madikai  VFPCK"],
    "Manjeshwaram": ["Manjeshwaram", "Manjeswaram"],
    "Nileshwar": ["Nileshwar", "Neeleswaram", "Nileshwaram"],
    "Pullur Periya VFPCK": ["Pullur Periya VFPCK", "Pullur Periya  VFPCK"],
  },
  "Kollam": {
    "Anchal": ["Anchal"],
    "Chathannoor": ["Chathannoor", "Chathanoor"],
    "Kollam": ["Kollam", "Quilon"],
    "Kottarakkara": ["Kottarakkara"],
    "Punalur": ["Punalur"],
    "Sasthamkotta": ["Sasthamkotta"],
  },
  "Kottayam": {
    "Athirampuzha": ["Athirampuzha"],
    "Ettumanoor": ["Ettumanoor"],
    "Kanjirappally": ["Kanjirappally"],
    "Kottayam": ["Kottayam"],
    "Kuruppanthura": ["Kuruppanthura", "Kuruppamthara"],
    "Pala": ["Pala", "Palai"],
    "Pampady": ["Pampady"],
    "Thalayolaparambu": ["Thalayolaparambu"],
  },
  "Kozhikode": {
    "Kallachi": ["Kallachi"],
    "Koyilandy": ["Koyilandy", "Quilandy"],
    "Mukkom": ["Mukkom", "Mukkam"],
    "Palayam": ["Palayam"],
    "Perambra": ["Perambra"],
    "Thamarassery": ["Thamarassery"],
    "Vengeri (Kozhikode)": ["Vengeri (Kozhikode)", "Vengeri(Kozhikode)", "Vengeri"],
  },
  "Malappuram": {
    "Kondotty": ["Kondotty"],
    "Kottakkal": ["Kottakkal"],
    "Manjeri": ["Manjeri"],
    "Parappanangadi": ["Parappanangadi"],
    "Perinthalmanna": ["Perinthalmanna"],
    "Tirurangadi": ["Tirurangadi", "Thirurrangadi"],
  },
  "Palakkad": {
    "Koduvayur": ["Koduvayur", "Koduvayoor"],
    "Kollengode": ["Kollengode"],
    "Palakkad": ["Palakkad", "Palakad", "Palghat"],
    "Pattambi": ["Pattambi"],
    "Vadakarapathy": ["Vadakarapathy", "vadakarapathy"],
    "Vadakkenchery": ["Vadakkenchery", "Vadakkanchery"],
    "Vithanassery VFPCK": ["Vithanassery VFPCK", "Vithinasserri VFPCK", "Vithinassery VFPCK"],
  },
  "Pathanamthitta": {
    "Ezhamkulam": ["Ezhamkulam"],
    "Kuttoor": ["Kuttoor"],
    "Omalloor": ["Omalloor"],
    "Pandalam": ["Pandalam"],
    "Parakode": ["Parakode", "Parakkodu"],
    "Ranniangadi": ["Ranniangadi", "Ranni Angadi"],
  },
  "Thiruvananthapuram": {
    "Anayara (EEC)": ["Anayara (EEC)", "Anyara(EEC)", "Anyara (Eec)", "Anyara(eec)", "Anayara"],
    "Aralummoodu": ["Aralummoodu", "Aralamoodu"],
    "Attingal": ["Attingal"],
    "Balaramapuram": ["Balaramapuram", "Balarampuram"],
    "Chalai": ["Chalai", "Chala"],
    "Kattakada": ["Kattakada"],
    "Maranelloor VFPCK": ["Maranelloor VFPCK"],
    "Nedumangad": ["Nedumangad", "Nedumangadu"],
    "Neyyattinkara": ["Neyyattinkara", "Neyyatinkara"],
    "Parassala": ["Parassala"],
    "Pothencode": ["Pothencode"],
    "Vamanapuram": ["Vamanapuram"],
  },
  "Thrissur": {
    "Chalakudy": ["Chalakudy"],
    "Chavakkad": ["Chavakkad"],
    "Chelakkara": ["Chelakkara"],
    "Irinjalakuda": ["Irinjalakuda", "Irinjalakkuda"],
    "Kodungallur": ["Kodungallur", "Kodungalloor", "Kodumgalloor"],
    "Thrissur": ["Thrissur", "Trichur", "Thirssur"],
    "Wadakkanchery": ["Wadakkanchery", "Wadakkancherry"],
  },
  "Wayanad": {
    "Cheeral VFPCK": ["Cheeral VFPCK", "CHEERAL VFPCK"],
    "Kalpetta": ["Kalpetta"],
    "Mananthavady": ["Mananthavady", "Manathavady"],
    "Muttil VFPCK": ["Muttil VFPCK", "MUTTIL VFPCK"],
    "Neervaram VFPCK": ["Neervaram VFPCK", "Neervaram  VFPCK"],
    "Padinjarathara VFPCK": ["Padinjarathara VFPCK", "Padinjarathara  VFPCK"],
    "Peria VFPCK": ["Peria VFPCK", "PERIA VFPCK"],
    "Poothadi VFPCK": ["Poothadi VFPCK", "POOTHADI VFPCK"],
    "Pulpally": ["Pulpally"],
    "Sulthan Bathery": ["Sulthan Bathery", "Sultan bathery", "Sultan Bathery"],
    "Sulthan Bathery VFPCK": [
      "Sulthan Bathery VFPCK",
      "Sulthanbathery  VFPCK",
      "Sulthanbathery VFPCK",
    ],
    "Thariyode VFPCK": ["Thariyode VFPCK", "THARIYODE VFPCK"],
    "Thavinjal VFPCK": ["Thavinjal VFPCK", "THAVINJAL VFPCK"],
    "Thondernad VFPCK": ["Thondernad VFPCK", "Thondernad  VFPCK"],
  },
};

const KERALA_DATAGOV_MARKET_EXACT = {
  "Anayara (EEC)": "Anyara(EEC)",
  "Aralummoodu": "Aralamoodu",
  "Chalai": "Chala",
  "Chathannoor": "Chathanoor",
  "Cheeral VFPCK": "CHEERAL VFPCK",
  "Haripad": "Harippad",
  "Irinjalakuda": "Irinjalakkuda",
  "Iritty": "Irityy",
  "Kanhangad": "Kanjangadu",
  "Kasaragod": "Kasargod",
  "Kodungallur": "Kodungalloor",
  "Koduvayur": "Koduvayoor",
  "Kolayad VFPCK": "KOLAYAD VFPCK",
  "Koodali VFPCK": "Koodali  VFPCK",
  "Koovappady VFPCK": "Koovapadi VFPCK",
  "Koyilandy": "Quilandy",
  "Kuthuparamba": "Kuthuparambu",
  "Madikai VFPCK": "Madikai  VFPCK",
  "Mananthavady": "Manathavady",
  "Mangattidom VFPCK": "MANGATTIDOM VFPCK",
  "Manjeshwaram": "Manjeswaram",
  "Mattannur VFPCK": "Mattannur  VFPCK",
  "Muttil VFPCK": "MUTTIL VFPCK",
  "Muvattupuzha": "Moovattupuzha",
  "Nedumangad": "Nedumangadu",
  "Neervaram VFPCK": "Neervaram  VFPCK",
  "Neyyattinkara": "Neyyatinkara",
  "Nileshwar": "Neeleswaram",
  "Padinjarathara VFPCK": "Padinjarathara  VFPCK",
  "Parakode": "Parakkodu",
  "Pattiyam VFPCK": "Pattiyam  VFPCK",
  "Payam VFPCK": "PAYAM VFPCK",
  "Peravoor VFPCK": "PERAVOOR VFPCK",
  "Peria VFPCK": "PERIA VFPCK",
  "Piravom": "Piravam",
  "Poothadi VFPCK": "POOTHADI VFPCK",
  "Pullur Periya VFPCK": "Pullur Periya  VFPCK",
  "Sreekandapuram VFPCK": "SREEKANDAPURAM VFPCK",
  "Sulthan Bathery": "Sultan bathery",
  "Sulthan Bathery VFPCK": "Sulthanbathery  VFPCK",
  "Thalassery": "Thalasserry",
  "Thariyode VFPCK": "THARIYODE VFPCK",
  "Thavinjal VFPCK": "THAVINJAL VFPCK",
  "Thondernad VFPCK": "Thondernad  VFPCK",
  "Tirurangadi": "Thirurrangadi",
  "Tripunithura": "Thrippunithura",
  "Vengeri (Kozhikode)": "Vengeri(Kozhikode)",
  "Vithanassery VFPCK": "Vithinasserri VFPCK",
};

const KL_BY_DISTRICT_KEY = new Map();
const KL_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(KERALA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeKlKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!KL_OWNER_BY_MARKET_KEY.has(ak)) {
        KL_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      KL_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  KL_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripKlApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\bVfpck\b/gi, "VFPCK")
    .replace(/\bEec\b/gi, "EEC")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredKeralaMarket = (rawMarket, canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  const distKey = normalizeKlKey(canonDist);
  const mktKey = normalizeKlKey(stripKlApmc(s));
  if (KERALA_BLANK_PLACEHOLDER_DISTRICTS.has(distKey) && mktKey === distKey) {
    return true;
  }
  return false;
};

const canonicalizeKeralaMarket = (canonDist, rawMarket) => {
  if (isIgnoredKeralaMarket(rawMarket, canonDist)) return "";
  const stripped = stripKlApmc(rawMarket);
  const fullKey = normalizeKlKey(rawMarket);
  const strippedKey = normalizeKlKey(stripped);

  const distEntry = KL_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    KL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    KL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = KL_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveKeralaOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredKeralaMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeKlKey(rawMarket);
  const strippedKey = normalizeKlKey(stripKlApmc(rawMarket));
  const owners =
    KL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    KL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToKeralaDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredKeralaMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeKlKey(rawMarket);
  const strippedKey = normalizeKlKey(stripKlApmc(rawMarket));
  const distEntry = KL_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    KL_OWNER_BY_MARKET_KEY.get(fullKey) ||
    KL_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getKeralaMarketsForDistrict = (canonDist) => {
  const distEntry = KL_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getKeralaMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeKeralaMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = KL_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getKeralaQueryDistrictsForMarket = (_canonDist, _canonMarket, baseDistrictAliases = []) =>
  [...new Set(baseDistrictAliases.filter(Boolean))];

const getKeralaDataGovDistricts = (canonDist, _canonMarket = "") =>
  KERALA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getKeralaDataGovMarket = (_canonDist, canonMarket) =>
  KERALA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  KERALA_CANONICAL_DISTRICTS,
  KERALA_DISTRICT_ALIASES,
  KERALA_DISTRICT_MARKETS,
  isIgnoredKeralaMarket,
  canonicalizeKeralaMarket,
  resolveKeralaOwnerDistrict,
  belongsToKeralaDistrict,
  getKeralaMarketsForDistrict,
  getKeralaMarketAliases,
  getKeralaQueryDistrictsForMarket,
  getKeralaDataGovDistricts,
  getKeralaDataGovMarket,
};
