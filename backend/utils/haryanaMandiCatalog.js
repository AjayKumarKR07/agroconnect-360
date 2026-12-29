// Authoritative Haryana (23 Districts including Hansi notified as 23rd district)
// District & Market catalog, Data.gov.in legacy district/market queries, and Agmarknet aliases.

const normalizeHrKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const HARYANA_CANONICAL_DISTRICTS = [
  "Ambala",
  "Bhiwani",
  "Charkhi Dadri",
  "Faridabad",
  "Fatehabad",
  "Gurugram",
  "Hansi",
  "Hisar",
  "Jhajjar",
  "Jind",
  "Kaithal",
  "Karnal",
  "Kurukshetra",
  "Mahendragarh",
  "Nuh",
  "Palwal",
  "Panchkula",
  "Panipat",
  "Rewari",
  "Rohtak",
  "Sirsa",
  "Sonipat",
  "Yamunanagar",
];

const HARYANA_DISTRICT_ALIASES = {
  "Charkhi Dadri": ["Charkhi Dadri", "Ch. Dadri", "Charki Dadri"],
  "Gurugram": ["Gurugram", "Gurgaon"],
  "Hisar": ["Hisar", "Hissar"],
  "Jhajjar": ["Jhajjar", "Jhajar"],
  "Mahendragarh": ["Mahendragarh", "Mahendragarh-Narnaul", "Mohindergarh", "Mahendergarh", "Narnaul"],
  "Nuh": ["Nuh", "Mewat"],
  "Sonipat": ["Sonipat", "Sonepat"],
  "Yamunanagar": ["Yamunanagar", "Yamuna Nagar"],
};

const HARYANA_DATAGOV_DISTRICT_QUERIES = {
  "Charkhi Dadri": ["Bhiwani", "Charkhi Dadri"],
  "Gurugram": ["Gurgaon", "Gurugram"],
  "Hansi": ["Hissar", "Hansi"],
  "Hisar": ["Hissar", "Hisar"],
  "Jhajjar": ["Jhajar", "Jhajjar"],
  "Mahendragarh": ["Mahendragarh-Narnaul", "Mahendragarh"],
  "Nuh": ["Mewat", "Nuh"],
  "Yamunanagar": ["Yamuna Nagar", "Yamunanagar"],
};

const HARYANA_LEGACY_PARENT_DISTRICTS = {
  "Charkhi Dadri": ["Bhiwani"],
  "Hansi": ["Hissar", "Hisar"],
};

/**
 * Verified Haryana markets across all 23 districts covering Data.gov.in Live/Historical,
 * MongoDB MandiCatalog/MarketPrice, and Kaggle: fixes severe Agmarknet typos (Khanina,
 * Iamailabad, Panchkul, Raipur Rai, Ellanabad, FerozpurZirkha), splits Charkhi Dadri from
 * Bhiwani and Hansi/Narnaund from Hisar, disambiguates Barwala (Hisar vs Panchkula), and
 * removes blank-market district placeholders.
 */
const HARYANA_DISTRICT_MARKETS = {
  "Ambala": {
    "Ambala Cantt.": ["Ambala Cantt.", "Ambala Cantt"],
    "Ambala City": ["Ambala City", "Ambala City APMC"],
    "Ambala City (Sabzi Mandi)": [
      "Ambala City (Sabzi Mandi)",
      "Ambala City (Subji Mandi)",
      "Ambala City(Subji Mandi)",
      "Ambala City(subji Mandi)",
    ],
    "Barara": ["Barara", "Barara APMC"],
    "Mullana": ["Mullana", "Mullana APMC"],
    "Naneola": ["Naneola", "Naneola APMC"],
    "Naraingarh": ["Naraingarh", "Naraingarh APMC"],
    "Shahzadpur": ["Shahzadpur", "Shahzadpur APMC"],
  },
  "Bhiwani": {
    "Behal": ["Behal", "Behal APMC"],
    "Bhiwani": ["Bhiwani", "Bhiwani APMC"],
    "Jui": ["Jui", "Jui APMC"],
    "Loharu": ["Loharu", "Loharu APMC"],
    "Siwani": ["Siwani", "Siwani APMC"],
    "Tosham": ["Tosham", "Tosham APMC"],
  },
  "Charkhi Dadri": {
    "Charkhi Dadri": ["Charkhi Dadri", "Ch. Dadri", "Ch. Dadri APMC", "Charki Dadri"],
  },
  "Faridabad": {
    "Ballabgarh": ["Ballabgarh", "Ballabhgarh", "Ballabhgarh APMC"],
    "Faridabad": ["Faridabad", "Faridabad APMC"],
    "Faridabad (New Grain Market)": [
      "Faridabad (New Grain Market)",
      "New Grain Market, Faridabad",
      "New Grain Market , Faridabad",
    ],
  },
  "Fatehabad": {
    "Bhattu Kalan": ["Bhattu Kalan", "Bhattu Kalan APMC"],
    "Bhuna": ["Bhuna", "Bhuna APMC"],
    "Dharsul": ["Dharsul", "Dharsul APMC"],
    "Fatehabad": ["Fatehabad", "Fatehabad APMC"],
    "Jakhal": ["Jakhal", "Jakhal APMC"],
    "Ratia": ["Ratia", "Ratia APMC"],
    "Tohana": ["Tohana", "Tohana APMC"],
    "Tohana (New Veg Market)": ["Tohana (New Veg Market)", "Tohana(New Veg Market)", "Tohana(new Veg Market)"],
  },
  "Gurugram": {
    "Farrukhnagar": ["Farrukhnagar", "Farukh Nagar", "Farukh Nagar APMC"],
    "Gurugram": ["Gurugram", "Gurgaon", "Gurgaon APMC"],
    "Pataudi": ["Pataudi", "Pataudi APMC"],
    "Sohna": ["Sohna", "Sohna APMC"],
  },
  "Hansi": {
    "Hansi": ["Hansi", "Hansi APMC"],
    "Narnaund": ["Narnaund", "Narnaund APMC"],
  },
  "Hisar": {
    "Adampur": ["Adampur", "Adampur APMC"],
    "Barwala (Hisar)": ["Barwala (Hisar)", "Barwala(Hisar)", "Barwala(Hisar) APMC", "Barwala"],
    "Hisar": ["Hisar", "Hissar", "Hisar APMC", "Hissar APMC"],
    "Uklana": ["Uklana", "Uklana APMC"],
  },
  "Jhajjar": {
    "Bahadurgarh": ["Bahadurgarh", "Bahadurgarh APMC"],
    "Jhajjar": ["Jhajjar", "Jhajar", "Jhajjar APMC"],
  },
  "Jind": {
    "Jind": ["Jind", "Jind APMC"],
    "Jind (New Grain Market)": ["Jind (New Grain Market)", "New Grain Market , Jind", "New Grain Market, Jind"],
    "Julana": ["Julana", "Jullana", "Julana APMC"],
    "Narwana": ["Narwana", "Narwana APMC"],
    "Pillukhera": ["Pillukhera", "Pillukhera APMC"],
    "Safidon": ["Safidon", "Safidon APMC"],
    "Uchana": ["Uchana", "Uchana APMC"],
  },
  "Kaithal": {
    "Cheeka": ["Cheeka", "Cheeka APMC"],
    "Dhand": ["Dhand", "Dhand APMC"],
    "Kaithal": ["Kaithal", "Kaithal APMC"],
    "Kalayat": ["Kalayat", "Kalayat APMC"],
    "Pai": ["Pai", "Pai APMC"],
    "Pai (Rajaund)": ["Pai (Rajaund)", "Pai(Rajaund)"],
    "Pundri": ["Pundri", "Pundri APMC"],
    "Siwan": ["Siwan", "Siwan APMC"],
  },
  "Karnal": {
    "Asandh": ["Asandh", "Asandh APMC", "Assandh"],
    "Gharaunda": ["Gharaunda", "Gharaunda APMC"],
    "Indri": ["Indri", "Indri APMC"],
    "Jundla": ["Jundla", "Jundla APMC"],
    "Karnal (New Grain Market)": [
      "Karnal (New Grain Market)",
      "New Grain Market (Main), Karnal",
      "New Grain Market(main), Karnal",
      "New Grain Market(Main), Karnal",
    ],
    "Kunjpura": ["Kunjpura", "Kunjpura APMC"],
    "Nigdu": ["Nigdu", "Nigdu APMC"],
    "Nilokheri": ["Nilokheri", "Nilokheri APMC"],
    "Nissing": ["Nissing", "Nissing APMC"],
    "Taraori": ["Taraori", "Tarori", "Tarori APMC"],
  },
  "Kurukshetra": {
    "Babain": ["Babain", "Babain APMC"],
    "Ismailabad": ["Ismailabad", "Iamailabad", "Ismailabad APMC"],
    "Ladwa": ["Ladwa", "Ladwa APMC"],
    "Pehowa": ["Pehowa", "Pehowa APMC"],
    "Pipli": ["Pipli", "Pipli APMC"],
    "Shahabad": ["Shahabad", "Shahabad APMC"],
    "Thanesar": ["Thanesar", "Thanesar APMC"],
  },
  "Mahendragarh": {
    "Ateli": ["Ateli", "Ateli APMC"],
    "Kanina": ["Kanina", "Khanina", "Khanina APMC"],
    "Mahendragarh": ["Mahendragarh", "Mohindergarh", "Mohindergarh APMC"],
    "Narnaul": ["Narnaul", "Narnaul APMC"],
  },
  "Nuh": {
    "Ferozepur Jhirka (Nagina)": [
      "Ferozepur Jhirka (Nagina)",
      "Ferozpurzirkha (Nagina)",
      "FerozpurZirkha(Nagina)",
      "Ferozpurzirkha(nagina)",
    ],
    "Nuh": ["Nuh", "Nuh APMC"],
    "Punhana": ["Punhana", "Punhana APMC"],
    "Tauru": ["Tauru", "Tauru APMC"],
  },
  "Palwal": {
    "Hasanpur": ["Hasanpur", "Hassanpur", "Hassanpur APMC"],
    "Hodal": ["Hodal", "Hodal APMC"],
    "Palwal": ["Palwal", "Palwal APMC"],
  },
  "Panchkula": {
    "Barwala (Panchkula)": ["Barwala (Panchkula)", "Barwala", "Barwala APMC"],
    "Panchkula (Kalka)": ["Panchkula (Kalka)", "Panchkul (Kalka)", "Panchkul(Kalka)", "Panchkul(kalka)", "Kalka"],
    "Panchkula (New Grain Market)": [
      "Panchkula (New Grain Market)",
      "New Grain Market, Panchkula",
      "New Grain Market , Panchkula",
    ],
    "Raipur Rani": ["Raipur Rani", "Raipur Rai", "Raipur Rai APMC"],
  },
  "Panipat": {
    "Bapauli": ["Bapauli", "Bapauli APMC"],
    "Madlauda": ["Madlauda", "Madlauda APMC"],
    "Panipat": ["Panipat", "Panipat APMC"],
    "Panipat (Baharpur)": ["Panipat (Baharpur)", "Panipat(Baharpur)"],
    "Panipat (Fish Market)": ["Panipat (Fish Market)", "Panipat(Fish Market)"],
    "Samalkha": ["Samalkha", "Samalkha APMC"],
  },
  "Rewari": {
    "Kosli": ["Kosli", "Kosli APMC"],
    "Rewari": ["Rewari", "Rewari APMC"],
  },
  "Rohtak": {
    "Meham": ["Meham", "Meham APMC"],
    "Rohtak": ["Rohtak", "Rohtak APMC"],
    "Rohtak (Kalanaur)": ["Rohtak (Kalanaur)", "Rohtak(Kalanaur)", "Kalanaur"],
    "Sampla": ["Sampla", "Sampla APMC"],
  },
  "Sirsa": {
    "Dabwali": ["Dabwali", "Dabwali APMC"],
    "Ding": ["Ding", "Ding APMC"],
    "Ellenabad": ["Ellenabad", "Ellanabad", "Ellanabad APMC"],
    "Kalanwali": ["Kalanwali", "kalanwali", "Kalanwali APMC"],
    "Rania": ["Rania", "Rania APMC"],
    "Rania (Jiwan Nagar)": ["Rania (Jiwan Nagar)", "Rania(Jiwan Nagar)", "Rania(jiwan Nagar)"],
    "Sirsa": ["Sirsa", "Sirsa APMC"],
    "Sirsa (New Grain Market)": ["Sirsa (New Grain Market)", "New Grain Market , Sirsa", "New Grain Market, Sirsa"],
  },
  "Sonipat": {
    "Ganaur": ["Ganaur", "Ganaur APMC"],
    "Gohana": ["Gohana", "Gohana APMC"],
    "Sonipat": ["Sonipat", "Sonepat", "Sonepat APMC", "Sonipat APMC"],
    "Sonipat (Kharkhoda)": ["Sonipat (Kharkhoda)", "Sonepat (Kharkhoda)", "Sonepat(Kharkhoda)", "Sonepat(kharkhoda)"],
    "Sonipat (New Grain Market)": ["Sonipat (New Grain Market)", "New Grain Market , Sonipat", "New Grain Market, Sonipat"],
  },
  "Yamunanagar": {
    "Bilaspur": ["Bilaspur", "Bilaspur APMC"],
    "Chhachhrauli": ["Chhachhrauli", "Chhachrauli", "Chhachrauli APMC"],
    "Chhachhrauli (Khizrabad)": ["Chhachhrauli (Khizrabad)", "Chhachhrauli(Khizrabad)"],
    "Jagadhri": ["Jagadhri", "Jagadhri APMC"],
    "Mustafabad": ["Mustafabad", "Mustafabad APMC"],
    "Radaur": ["Radaur", "Radaur APMC"],
    "Sadhaura": ["Sadhaura", "Sadhaura APMC"],
    "Yamunanagar": ["Yamunanagar", "Yamuna Nagar", "Yamuna Nagar APMC"],
  },
};

const HARYANA_DATAGOV_MARKET_EXACT = {
  "Ambala City (Sabzi Mandi)": "Ambala City(Subji Mandi)",
  "Ballabgarh": "Ballabhgarh",
  "Barwala (Hisar)": "Barwala(Hisar)",
  "Barwala (Panchkula)": "Barwala",
  "Charkhi Dadri": "Ch. Dadri",
  "Chhachhrauli": "Chhachrauli",
  "Chhachhrauli (Khizrabad)": "Chhachhrauli(Khizrabad)",
  "Ellenabad": "Ellanabad",
  "Faridabad (New Grain Market)": "New Grain Market , Faridabad",
  "Farrukhnagar": "Farukh Nagar",
  "Ferozepur Jhirka (Nagina)": "FerozpurZirkha(Nagina)",
  "Gurugram": "Gurgaon",
  "Hasanpur": "Hassanpur",
  "Hisar": "Hissar",
  "Ismailabad": "Iamailabad",
  "Jind (New Grain Market)": "New Grain Market , Jind",
  "Julana": "Jullana",
  "Kalanwali": "kalanwali",
  "Kanina": "Khanina",
  "Karnal (New Grain Market)": "New Grain Market(main), Karnal",
  "Mahendragarh": "Mohindergarh",
  "Pai (Rajaund)": "Pai(Rajaund)",
  "Panchkula (Kalka)": "Panchkul(Kalka)",
  "Panchkula (New Grain Market)": "New Grain Market , Panchkula",
  "Panipat (Baharpur)": "Panipat(Baharpur)",
  "Panipat (Fish Market)": "Panipat(Fish Market)",
  "Raipur Rani": "Raipur Rai",
  "Rania (Jiwan Nagar)": "Rania(Jiwan Nagar)",
  "Rohtak (Kalanaur)": "Rohtak(Kalanaur)",
  "Sirsa (New Grain Market)": "New Grain Market , Sirsa",
  "Sonipat": "Sonepat",
  "Sonipat (Kharkhoda)": "Sonepat(Kharkhoda)",
  "Sonipat (New Grain Market)": "New Grain Market , Sonipat",
  "Taraori": "Tarori",
  "Tohana (New Veg Market)": "Tohana(New Veg Market)",
  "Yamunanagar": "Yamuna Nagar",
};

const HARYANA_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "ambala",
  "karnal",
  "kurukshetra",
  "nuh",
  "panchkula",
]);

const HR_BY_DISTRICT_KEY = new Map();
const HR_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(HARYANA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeHrKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!HR_OWNER_BY_MARKET_KEY.has(ak)) {
        HR_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      HR_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  HR_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripHrApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredHaryanaMarket = (rawMarket, canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  const distKey = normalizeHrKey(canonDist);
  const mktKey = normalizeHrKey(stripHrApmc(s));
  if (canonDist === "Nuh" && (mktKey === "mewat" || mktKey === "nuh")) {
    return mktKey === "mewat";
  }
  if (HARYANA_BLANK_PLACEHOLDER_DISTRICTS.has(distKey) && mktKey === distKey) {
    return true;
  }
  return false;
};

const canonicalizeHaryanaMarket = (canonDist, rawMarket) => {
  if (isIgnoredHaryanaMarket(rawMarket, canonDist)) return "";
  const stripped = stripHrApmc(rawMarket);
  const fullKey = normalizeHrKey(rawMarket);
  const strippedKey = normalizeHrKey(stripped);

  const distEntry = HR_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    HR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    HR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = HR_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveHaryanaOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredHaryanaMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeHrKey(rawMarket);
  const strippedKey = normalizeHrKey(stripHrApmc(rawMarket));
  const owners =
    HR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    HR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToHaryanaDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredHaryanaMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeHrKey(rawMarket);
  const strippedKey = normalizeHrKey(stripHrApmc(rawMarket));
  const distEntry = HR_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    HR_OWNER_BY_MARKET_KEY.get(fullKey) ||
    HR_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getHaryanaMarketsForDistrict = (canonDist) => {
  const distEntry = HR_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getHaryanaMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeHaryanaMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = HR_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getHaryanaQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = HARYANA_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getHaryanaDataGovDistricts = (canonDist, _canonMarket = "") =>
  HARYANA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

const getHaryanaDataGovMarket = (_canonDist, canonMarket) =>
  HARYANA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  HARYANA_CANONICAL_DISTRICTS,
  HARYANA_DISTRICT_ALIASES,
  HARYANA_DISTRICT_MARKETS,
  isIgnoredHaryanaMarket,
  canonicalizeHaryanaMarket,
  resolveHaryanaOwnerDistrict,
  belongsToHaryanaDistrict,
  getHaryanaMarketsForDistrict,
  getHaryanaMarketAliases,
  getHaryanaQueryDistrictsForMarket,
  getHaryanaDataGovDistricts,
  getHaryanaDataGovMarket,
};
