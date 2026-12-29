// Authoritative Punjab (23 Official Districts including Malerkotla carved from Sangrur in 2021)
// District & Market catalog, Data.gov.in Live/Historical query mappings
// (Bhatinda -> Bathinda, Fatehgarh -> Fatehgarh Sahib, Ferozpur -> Firozpur, kapurthala/Kapurthala -> Kapurthala,
// Mohali -> SAS Nagar (Mohali), Nawanshahr -> SBS Nagar (Nawanshahr), Ropar (Rupnagar) -> Rupnagar, Tarntaran -> Tarn Taran),
// Malerkotla/Sangrur ownership split (Ahmedgarh, Amargarh, Malerkotla, Sandaur),
// typo normalizations (Ibrahimaaaaval, Fetehabad, Quadian, Lonogal, Shakot, Budalada, Dhanula, Mehal Kallan, Malaoud),
// and blank-market placeholder cleanup.

const normalizePbKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const PUNJAB_CANONICAL_DISTRICTS = [
  "Amritsar",
  "Barnala",
  "Bathinda",
  "Faridkot",
  "Fatehgarh Sahib",
  "Fazilka",
  "Firozpur",
  "Gurdaspur",
  "Hoshiarpur",
  "Jalandhar",
  "Kapurthala",
  "Ludhiana",
  "Malerkotla",
  "Mansa",
  "Moga",
  "Muktsar",
  "Pathankot",
  "Patiala",
  "Rupnagar",
  "Sangrur",
  "SAS Nagar (Mohali)",
  "SBS Nagar (Nawanshahr)",
  "Tarn Taran",
];

const PUNJAB_DISTRICT_ALIASES = {
  "Bathinda": ["Bathinda", "Bhatinda"],
  "Fatehgarh Sahib": ["Fatehgarh Sahib", "Fatehgarh"],
  "Firozpur": ["Firozpur", "Ferozepur", "Ferozpur"],
  "Kapurthala": ["Kapurthala", "kapurthala", "Kapoorthala"],
  "Muktsar": ["Muktsar", "Sri Muktsar Sahib"],
  "Rupnagar": ["Rupnagar", "Ropar", "Ropar (Rupnagar)"],
  "SAS Nagar (Mohali)": [
    "SAS Nagar (Mohali)",
    "SAS Nagar",
    "S.A.S Nagar",
    "Mohali",
    "Sahibzada Ajit Singh Nagar",
  ],
  "SBS Nagar (Nawanshahr)": [
    "SBS Nagar (Nawanshahr)",
    "SBS Nagar",
    "Nawanshahr",
    "Nawanshahar",
    "Shaheed Bhagat Singh Nagar",
    "Shahid Bhagat Singh Nagar",
  ],
  "Tarn Taran": ["Tarn Taran", "Tarntaran", "Tarantaran"],
};

// Preferred Data.gov.in District query strings (Live is case-insensitive; Historical Kapurthala uses lowercase)
const PUNJAB_DATAGOV_DISTRICT_QUERIES = {
  "Bathinda": ["Bhatinda", "Bathinda"],
  "Fatehgarh Sahib": ["Fatehgarh", "Fatehgarh Sahib"],
  "Firozpur": ["Ferozpur", "Firozpur", "Ferozepur"],
  "Kapurthala": ["kapurthala", "Kapurthala"],
  "Malerkotla": ["Sangrur", "Malerkotla"],
  "Rupnagar": ["Ropar (Rupnagar)", "Rupnagar", "Ropar"],
  "SAS Nagar (Mohali)": ["Mohali", "SAS Nagar (Mohali)"],
  "SBS Nagar (Nawanshahr)": ["Nawanshahr", "SBS Nagar (Nawanshahr)"],
  "Tarn Taran": ["Tarntaran", "Tarn Taran"],
};

const PUNJAB_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Ahmedgarh": ["Sangrur", "Malerkotla"],
  "Amargarh": ["Sangrur", "Malerkotla"],
  "Malerkotla": ["Sangrur", "Malerkotla"],
  "Sandaur": ["Sangrur", "Malerkotla"],
};

const PUNJAB_LEGACY_PARENT_DISTRICTS = {
  "Malerkotla": ["Sangrur"],
};

// Districts where district === market ONLY reflects blank-market CSV seeding placeholders
const PB_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "fatehgarhsahib",
  "firozpur",
  "jalandhar",
  "sasnagarmohali",
  "sbsnagarnawanshahr",
]);

/**
 * Verified Punjab markets accounting for all 6,425,679 Data.gov.in Historical rows
 * across all 23 official districts plus Live API, MongoDB MandiCatalog/MarketPrice, and Kaggle.
 */
const PUNJAB_DISTRICT_MARKETS = {
  "Amritsar": {
    "Ajnala": ["Ajnala", "Ajnala APMC"],
    "Ajnala (Sudhar)": ["Ajnala (Sudhar)", "Ajnala(Sudhar)"],
    "Amritsar": ["Amritsar", "Amritsar APMC"],
    "Amritsar (Amritsar Mewa Mandi)": [
      "Amritsar (Amritsar Mewa Mandi)",
      "Amritsar(Amritsar Mewa Mandi)",
      "Amritsar(amritsar Mewa Mandi)",
    ],
    "Attari": ["Attari", "Atari"],
    "Chogawan": ["Chogawan", "Chaugawan"],
    "Gehri": ["Gehri", "Gehri APMC"],
    "Gehri (Jandiala Mandi)": [
      "Gehri (Jandiala Mandi)",
      "Gehri(Jandiala mandi)",
      "Gehri(jandiala Mandi)",
      "Jandiala Mandi",
    ],
    "Majitha": ["Majitha"],
    "Mehta": ["Mehta"],
    "Rayya": ["Rayya", "Rayya APMC"],
    "Rayya (Sathiala)": ["Rayya (Sathiala)", "Rayya(Sathiala)"],
  },
  "Barnala": {
    "Barnala": ["Barnala", "Barnala APMC"],
    "Bhadaur": ["Bhadaur", "Bhadaur APMC"],
    "Bhadaur (Sehna)": ["Bhadaur (Sehna)", "Bhadaur(Sehna)"],
    "Dhanaula": ["Dhanaula", "Dhanaula APMC"],
    "Dhanaula (Kaleke)": ["Dhanaula (Kaleke)", "Dhanula (Kaleke)", "Dhanaula(Kaleke)"],
    "Mehal Kalan": ["Mehal Kalan", "Mehal Kalan APMC"],
    "Mehal Kalan (Chananwal)": [
      "Mehal Kalan (Chananwal)",
      "Mehal Kallan (ChananWal)",
      "Mehal Kalan(Chananwal)",
    ],
    "Tapa": ["Tapa", "Tapa APMC"],
    "Tapa (Sadar Bazar)": ["Tapa (Sadar Bazar)", "Tapa(Sadar Bazar)"],
    "Tapa (Tapa Mandi)": ["Tapa (Tapa Mandi)", "Tapa(Tapa Mandi)"],
  },
  "Bathinda": {
    "Bathinda": ["Bathinda", "Bathinda APMC"],
    "Bhagta Bhai Ka": ["Bhagta Bhai Ka", "Bhagta Bhaika", "Bhagta Bhai Ka APMC"],
    "Bhagta Bhai Ka (Jalal)": [
      "Bhagta Bhai Ka (Jalal)",
      "Bhagta Bhai Ka (Jalal) APMC",
    ],
    "Bhagta Bhai Ka (Kotha Guru Ka)": [
      "Bhagta Bhai Ka (Kotha Guru Ka)",
      "Bhagta Bhai Ka(Kotha Guru Ka)",
    ],
    "Bhucho": ["Bhucho", "Bhucho Mandi", "Bhucho APMC"],
    "Goniana": ["Goniana"],
    "Goniana (Mehma Sarja)": [
      "Goniana (Mehma Sarja)",
      "Goniana(Mehma Sarja)",
    ],
    "Maur": ["Maur", "Maur APMC"],
    "Raman": ["Raman", "Raman APMC"],
    "Rampura Phul": ["Rampura Phul", "Rampura Phul APMC", "Rampuraphul"],
    "Rampura Phul (Bhai Rupan)": [
      "Rampura Phul (Bhai Rupan)",
      "Rampuraphul(Bhai Rupan)",
      "Rampuraphul(Bhai Rupan) APMC",
    ],
    "Rampura Phul (Chowke)": [
      "Rampura Phul (Chowke)",
      "Rampuraphul(Chowke)",
      "Rampuraphul(Chowke) APMC",
    ],
    "Rampura Phul (Dhapali)": [
      "Rampura Phul (Dhapali)",
      "Rampuraphul(Dhapali)",
      "Rampuraphul(Dhapali) APMC",
    ],
    "Rampura Phul (Mehraj)": [
      "Rampura Phul (Mehraj)",
      "Rampuraphul(Mehraj)",
      "Rampuraphul(Mehraj) APMC",
    ],
    "Rampura Phul (Nabha Mandi)": [
      "Rampura Phul (Nabha Mandi)",
      "Rampuraphul(Nabha Mandi)",
      "Rampuraphul(Nabha Mandi) APMC",
    ],
    "Sangat": ["Sangat", "Sangat APMC"],
    "Talwandi Sabo": ["Talwandi Sabo", "Talwandi Sabo APMC"],
    "Talwandi Sabo (Kot Fatta)": [
      "Talwandi Sabo (Kot Fatta)",
      "Talwandi Sabo(Kot Fatta)",
    ],
    "Talwandi Sabo (Shekhupura)": [
      "Talwandi Sabo (Shekhupura)",
      "Talwandi Sabo(Shekhupura)",
    ],
  },
  "Faridkot": {
    "Faridkot": ["Faridkot", "Faridkot APMC"],
    "Faridkot (Machaki Kalan)": [
      "Faridkot (Machaki Kalan)",
      "Faridkot (Machakikalan)",
    ],
    "Jaitu": ["Jaitu", "Jaito", "Jaitu APMC"],
    "Jaitu (Bajakhana)": [
      "Jaitu (Bajakhana)",
      "Jaitu(Bajakhana)",
      "Jaitu(Bajakhana) APMC",
    ],
    "Kotkapura": ["Kotkapura", "Kot Kapura", "Kotkapura APMC"],
    "Sadiq": ["Sadiq", "Sadiq APMC"],
  },
  "Fatehgarh Sahib": {
    "Amloh": ["Amloh", "Amloh APMC"],
    "Amloh (Gobindgarh Mandi)": [
      "Amloh (Gobindgarh Mandi)",
      "Amloh(Gobind Garh Mandi)",
      "Amloh(Gobind Garh Mandi) APMC",
      "Mandi Gobindgarh",
    ],
    "Bassi Pathana": ["Bassi Pathana", "Bassi Pathana APMC"],
    "Chanarthal": ["Chanarthal", "Chanarthal APMC"],
    "Khamano": ["Khamano", "Khamanon", "Khamano APMC"],
    "Khamano (Sanghol)": [
      "Khamano (Sanghol)",
      "Khamano (Sanghol) APMC",
    ],
    "Sirhind": ["Sirhind", "Sirhind APMC"],
  },
  "Fazilka": {
    "Abohar": ["Abohar", "Abohar APMC"],
    "Fazilka": ["Fazilka", "Fazilka APMC"],
    "Fazilka (Ladhuka)": ["Fazilka (Ladhuka)", "Fazilka(Ladhuka)"],
    "Jalalabad": ["Jalalabad", "Jalalabad APMC"],
  },
  "Firozpur": {
    "Ferozepur Cantt": [
      "Ferozepur Cantt",
      "Ferozepur Cantt.",
      "Ferozepur Cantt. APMC",
      "Firozpur Cantt",
    ],
    "Ferozepur Cantt (Jhok Harihar)": [
      "Ferozepur Cantt (Jhok Harihar)",
      "Ferozepur Cantt(Jhok Harihar)",
    ],
    "Ferozepur Cantt (Sade Hasham)": [
      "Ferozepur Cantt (Sade Hasham)",
      "Ferozepur Cantt, (Sadehasham)",
    ],
    "Firozpur City": [
      "Firozpur City",
      "Firozepur City",
      "Firozepur City APMC",
      "Ferozpur City",
    ],
    "Guru Har Sahai": ["Guru Har Sahai", "Guruharsahai"],
    "Makhu": ["Makhu"],
    "Mallanwala": ["Mallanwala"],
    "Mallanwala (Khosa Dal Singhwala)": [
      "Mallanwala (Khosa Dal Singhwala)",
      "Mallanwala (KhosaDalSinghwala)",
    ],
    "Mamdot": ["Mamdot", "Mamdot APMC"],
    "Mamdot (Tibbi Khurd)": [
      "Mamdot (Tibbi Khurd)",
      "Mamdot(Tibbi Khurd)",
    ],
    "Talwandi Bhai": ["Talwandi Bhai", "Talwandi Bhai APMC"],
    "Talwandi Bhai (Mudki)": [
      "Talwandi Bhai (Mudki)",
      "Talwandi Bhai(Mudki)",
      "Talwandi Bhai(Mudki) APMC",
    ],
    "Zira": ["Zira", "Zira APMC"],
  },
  "Gurdaspur": {
    "Batala": ["Batala", "Batala APMC"],
    "Dera Baba Nanak": ["Dera Baba Nanak", "Dera Baba Nanak APMC"],
    "Dhariwal": ["Dhariwal", "Dhariwal APMC"],
    "Dinanagar": ["Dinanagar", "Dina Nagar", "Dinanagar APMC"],
    "Fatehgarh Churian": [
      "Fatehgarh Churian",
      "F.G.Churian",
      "F.G. Churian",
      "F. G. Churian",
      "F.g.churian",
      "F.G.Churian APMC",
    ],
    "Gurdaspur": ["Gurdaspur", "Gurdaspur APMC"],
    "Kahnuwan": ["Kahnuwan", "Kahnuwan APMC"],
    "Kalanaur": ["Kalanaur", "Kalanaur APMC"],
    "Qadian": ["Qadian", "Quadian", "Quadian APMC"],
    "Sri Hargobindpur": [
      "Sri Hargobindpur",
      "Sri Har Gobindpur",
      "Sri Har Gobindpur APMC",
    ],
    "Sri Hargobindpur (Harechowal)": [
      "Sri Hargobindpur (Harechowal)",
      "Sri Har Gobindpur(Harechowal)",
      "Sri Har Gobindpur (Harechowal)",
      "Sri Har Gobindpur(harechowal)",
      "Sri Har Gobindpur(Harechowal) APMC",
    ],
  },
  "Hoshiarpur": {
    "Dasuya": ["Dasuya", "Dasua", "Dasuya APMC"],
    "Garhshankar": [
      "Garhshankar",
      "Garh Shankar",
      "Garh Shankar APMC",
      "Garhshankar APMC",
    ],
    "Garhshankar (Kotfatuhi)": [
      "Garhshankar (Kotfatuhi)",
      "GarhShankar (Kotfatuhi)",
      "GarhShankar (Kotfatuhi) APMC",
      "Garhshankar (Kotfatuhi) APMC",
    ],
    "Garhshankar (Mahalpur)": [
      "Garhshankar (Mahalpur)",
      "Garh Shankar(Mahalpur)",
      "Garh Shankar (Mahalpur)",
      "Garh Shankar(mahalpur)",
      "Garh Shankar(Mahalpur) APMC",
      "Mahilpur",
    ],
    "Garhshankar (Saila Khurd)": [
      "Garhshankar (Saila Khurd)",
      "Garhshankar(Saila Khurd)",
    ],
    "Hoshiarpur": ["Hoshiarpur", "Hoshiarpur APMC"],
    "Hoshiarpur (Chara Mandi)": [
      "Hoshiarpur (Chara Mandi)",
      "Hoshiarpur(Chara Mandi)",
    ],
    "Hoshiarpur (Sham Churasi)": [
      "Hoshiarpur (Sham Churasi)",
      "Hoshiarpur(Sham Churasi)",
      "Hoshiarpur(sham Churasi)",
    ],
    "Mukerian": ["Mukerian", "Mukerian APMC"],
    "Mukerian (Talwara)": [
      "Mukerian (Talwara)",
      "Mukerian(Talwara)",
      "Mukerian(talwara)",
      "Mukerian(Talwara) APMC",
    ],
    "Tanda Urmur": ["Tanda Urmur", "Urmar Tanda", "Tanda Urmur APMC"],
  },
  "Jalandhar": {
    "Adampur": ["Adampur", "Adampur APMC"],
    "Bhogpur": ["Bhogpur", "Bhogpur APMC"],
    "Bilga": ["Bilga", "Bilga APMC"],
    "Bilga (Talwan)": [
      "Bilga (Talwan)",
      "Bilga (Talwan )",
      "Bilga (Talwan ) APMC",
    ],
    "Goraya": ["Goraya", "Goraya APMC"],
    "Jalandhar Cantt": ["Jalandhar Cantt", "Jalandhar Cantt.", "Jalandhar Cantt. APMC"],
    "Jalandhar Cantt (Jamshedpur Dana Mandi)": [
      "Jalandhar Cantt (Jamshedpur Dana Mandi)",
      "Jalandhar Cantt (Jamshedpur Dana Mandi) APMC",
    ],
    "Jalandhar City": ["Jalandhar City", "Jalandhar City APMC"],
    "Jalandhar City (Faintan Ganj)": [
      "Jalandhar City (Faintan Ganj)",
      "Jalandhar City(Faintan Ganj)",
    ],
    "Jalandhar City (Jalandhar)": [
      "Jalandhar City (Jalandhar)",
      "Jalandhar City(Jalandhar)",
      "Jalandhar City(jalandhar)",
      "Jalandhar City(Jalandhar) APMC",
    ],
    "Jalandhar City (Kartarpur Dana Mandi)": [
      "Jalandhar City (Kartarpur Dana Mandi)",
      "Jalandhar City(Kartar Pur Dana mandi)",
      "Jalandhar City(Kartar Pur Dana mandi) APMC",
    ],
    "Lohian Khas": ["Lohian Khas", "Lohian", "Lohian Khas APMC"],
    "Mehatpur": ["Mehatpur", "Mehatpur APMC"],
    "Nakodar": ["Nakodar", "Nakodar APMC"],
    "Nakodar (Sarih)": [
      "Nakodar (Sarih)",
      "Nakodar(Sarih)",
      "Nakodar(Sarih) APMC",
    ],
    "Noor Mehal": ["Noor Mehal", "Nurmahal", "Noor Mehal APMC"],
    "Noor Mehal (Kot Badal Khan)": [
      "Noor Mehal (Kot Badal Khan)",
      "Noor Mehal(Kot Badal Khan)",
    ],
    "Phillaur": ["Phillaur", "Phillaur APMC"],
    "Phillaur (Apra Mandi)": [
      "Phillaur (Apra Mandi)",
      "Phillaur(Apra Mandi)",
      "Phillaur(apra Mandi)",
      "Phillaur(Apra Mandi) APMC",
    ],
    "Shahkot": ["Shahkot", "Shahkot APMC"],
    "Shahkot (Malsian)": [
      "Shahkot (Malsian)",
      "Shakot (Malsian)",
      "Shakot (Malsian) APMC",
    ],
  },
  "Kapurthala": {
    "Bhulath": ["Bhulath", "Bhulath APMC"],
    "Bhulath (Ibrahimwal)": [
      "Bhulath (Ibrahimwal)",
      "Bhulath (Ibrahimaaaaval)",
      "Bhulath (Ibrahimaaaaval) APMC",
    ],
    "Bhulath (Nadala)": [
      "Bhulath (Nadala)",
      "Bhulath (Nadala) APMC",
    ],
    "Dhilwan": ["Dhilwan", "Dhilwan APMC"],
    "Kapurthala": ["Kapurthala", "Kapurthala APMC"],
    "Phagwara": ["Phagwara", "Phagwara APMC"],
    "Sultanpur Lodhi": ["Sultanpur Lodhi", "Sultanpur", "Sultanpur APMC"],
    "Sultanpur Lodhi (Tibba)": [
      "Sultanpur Lodhi (Tibba)",
      "Sultanpur Lodhi (Tibba) APMC",
    ],
  },
  "Ludhiana": {
    "Doraha": ["Doraha", "Doraha APMC"],
    "Hathur": ["Hathur", "Hathur APMC"],
    "Jagraon": ["Jagraon", "Jagraon APMC"],
    "Khanna": ["Khanna", "Khanna APMC"],
    "Kila Raipur": ["Kila Raipur", "Killa Raipur"],
    "Kila Raipur (Jodhan)": ["Kila Raipur (Jodhan)", "Killa Raipur (Jodhan)"],
    "Kum Kalan": ["Kum Kalan", "kum Kalan", "kum Kalan APMC"],
    "Lakhowal": ["Lakhowal", "lakhowal"],
    "Ludhiana": ["Ludhiana", "Ludhiana APMC"],
    "Ludhiana (Mandi Gill Road)": [
      "Ludhiana (Mandi Gill Road)",
      "Ludhiana(Mandi gill Road)",
    ],
    "Ludhiana (Salem Tabri)": [
      "Ludhiana (Salem Tabri)",
      "Ludhiana(Salem Tabri)",
    ],
    "Machhiwara": ["Machhiwara", "Machhiwara APMC"],
    "Maloud": ["Maloud", "Malaud", "Maloud APMC"],
    "Maloud (Siar)": ["Maloud (Siar)", "Malaoud (Siar)", "Malaoud (Siar) APMC"],
    "Mansura": ["Mansura"],
    "Mullanpur": ["Mullanpur", "Mullanpur APMC"],
    "Mullanpur Dakha (Sawadi)": [
      "Mullanpur Dakha (Sawadi)",
      "Mullanpur Dakha (Sawadi) APMC",
    ],
    "Nurpur Bet": ["Nurpur Bet", "Nurpurbet"],
    "Purain": ["Purain"],
    "Raikot": ["Raikot", "Raikot APMC"],
    "Raikot (Talwandi Rai)": [
      "Raikot (Talwandi Rai)",
      "Raikot (Talwandi rai) APMC",
    ],
    "Sahnewal": ["Sahnewal", "Sahnewal APMC"],
    "Samrala": ["Samrala", "Samrala APMC"],
    "Sidhwan Bet": ["Sidhwan Bet", "Sidhwan Bet APMC"],
    "Sidhwan Bet (Lodhiwala)": [
      "Sidhwan Bet (Lodhiwala)",
      "Sidhwan Bet (Lodhiwala) APMC",
    ],
  },
  "Malerkotla": {
    "Ahmedgarh": ["Ahmedgarh", "Ahmedgarh APMC"],
    "Amargarh": ["Amargarh", "Amargarh APMC"],
    "Malerkotla": ["Malerkotla", "Malerkotla APMC"],
    "Sandaur": ["Sandaur", "Sandaur APMC"],
  },
  "Mansa": {
    "Bareta": ["Bareta", "Bareta APMC"],
    "Bhikhi": ["Bhikhi", "Bhikhi APMC"],
    "Boha": ["Boha", "Boha APMC"],
    "Budhlada": ["Budhlada", "Budalada", "Budalada APMC"],
    "Budhlada (Phaphre Bhaike)": [
      "Budhlada (Phaphre Bhaike)",
      "Budhlada (Phaphre Bhaike) APMC",
    ],
    "Kankwal Chahlan": ["Kankwal Chahlan", "Kankwal Chahlan APMC"],
    "Mansa": ["Mansa", "Mansa APMC"],
    "Mansa (Bhame Kalan)": [
      "Mansa (Bhame Kalan)",
      "Mansa (Bhamekalan)",
      "Mansa (Bhamekalan) APMC",
    ],
    "Mansa (Khiala Kalan)": [
      "Mansa (Khiala Kalan)",
      "Mansa (Khiala kalan)",
      "Mansa (Khiala kalan) APMC",
    ],
    "Mansa (Ubha Buraj Dhilwan)": [
      "Mansa (Ubha Buraj Dhilwan)",
      "Mansa(Ubha Buraj Dhilwan)",
      "Mansa(Ubha Buraj Dhilwan) APMC",
    ],
    "Sardulgarh": ["Sardulgarh", "Sardulgarh APMC"],
  },
  "Moga": {
    "Ajitwal": ["Ajitwal", "Ajitwal APMC"],
    "Ajitwal (Chogawan)": [
      "Ajitwal (Chogawan)",
      "Ajitwal (Chogawan) APMC",
    ],
    "Ajitwal (Dala)": ["Ajitwal (Dala)", "Ajitwal (Dala) APMC"],
    "Badhni Kalan": ["Badhni Kalan", "Badhni Kalan APMC"],
    "Badhni Kalan (Bilaspur)": [
      "Badhni Kalan (Bilaspur)",
      "Badhni Kallan (Bilaspur)",
      "Badhni Kallan (Bilaspur) APMC",
    ],
    "Baghapurana": ["Baghapurana", "Bagha Purana", "Baghapurana APMC"],
    "Dharamkot": ["Dharamkot", "Dharamkot APMC"],
    "Kot Ise Khan": ["Kot Ise Khan", "Kot ise Khan", "Kot ise Khan APMC"],
    "Moga": ["Moga", "Moga APMC"],
    "Nihal Singh Wala": ["Nihal Singh Wala", "Nihal Singh Wala APMC"],
    "Nihal Singh Wala (Himmatpura)": [
      "Nihal Singh Wala (Himmatpura)",
      "Nihal Singh Wala(Himmatpura)",
    ],
    "Nihal Singh Wala (Rautan)": [
      "Nihal Singh Wala (Rautan)",
      "Nihal Singh Wala(Rautan)",
    ],
  },
  "Muktsar": {
    "Bariwala": ["Bariwala", "Bariwala APMC"],
    "Giddarbaha": ["Giddarbaha", "Gidderbaha", "Giddarbaha APMC"],
    "Malout": ["Malout", "Malout APMC"],
    "Malout (Panniwala)": [
      "Malout (Panniwala)",
      "Malout (Panniwala) APMC",
    ],
    "Muktsar": ["Muktsar", "Muktsar APMC", "Sri Muktsar Sahib"],
  },
  "Pathankot": {
    "Narot Jaimal Singh": [
      "Narot Jaimal Singh",
      "Narot J Singh",
      "Narot J Singh APMC",
    ],
    "Pathankot": ["Pathankot", "Pathankot APMC"],
    "Pathankot (Kanwa)": [
      "Pathankot (Kanwa)",
      "Pathankot (Kanwa) APMC",
    ],
  },
  "Patiala": {
    "Bhadson": ["Bhadson", "Bhadson APMC"],
    "Dakala": ["Dakala", "Dakala APMC"],
    "Dudhansadhan": ["Dudhansadhan", "Dudhan Sadhan", "Dudhansadhan APMC"],
    "Ghanaur": ["Ghanaur", "Ghanaur APMC"],
    "Nabha": ["Nabha", "Nabha APMC"],
    "Patiala": ["Patiala", "Patiala APMC"],
    "Patiala (Anaj Mandi Sanaur Road)": [
      "Patiala (Anaj Mandi Sanaur Road)",
      "Patiala(Anaj Mandi Sanaur Road)",
    ],
    "Patiala (New Anaj Mandi)": [
      "Patiala (New Anaj Mandi)",
      "Patiala(New Anaj Mandi)",
      "Patiala(New Anaj Mandi) APMC",
    ],
    "Patran": ["Patran", "Patran APMC"],
    "Patran (Ghagga Mandi)": [
      "Patran (Ghagga Mandi)",
      "Patran(Ghagga Mandi)",
      "Patran(Ghagga Mandi) APMC",
    ],
    "Rajpura": ["Rajpura", "Rajpura APMC"],
    "Samana": ["Samana", "Samana APMC"],
    "Samana (Gajewas)": [
      "Samana (Gajewas)",
      "Samana(Gajewas)",
      "Samana(Gajewas) APMC",
    ],
    "Samana (Kakrala)": [
      "Samana (Kakrala)",
      "Samana(Kakrala)",
      "Samana(Kakrala) APMC",
    ],
  },
  "Rupnagar": {
    "Anandpur Sahib": ["Anandpur Sahib", "Anandpur Sahib APMC"],
    "Chamkaur Sahib": ["Chamkaur Sahib", "Chamkaur Sahib APMC"],
    "Morinda": ["Morinda", "Morinda APMC"],
    "Rupnagar": ["Rupnagar", "Ropar", "Ropar APMC"],
  },
  "Sangrur": {
    "Bhawanigarh": ["Bhawanigarh", "Bhawanigarh APMC"],
    "Cheema": ["Cheema", "Cheema APMC"],
    "Cheema (Longowal)": [
      "Cheema (Longowal)",
      "Cheema (Lonogal)",
      "Cheema (Lonogal) APMC",
      "Longowal",
    ],
    "Dhuri": ["Dhuri", "Dhuri APMC"],
    "Dirba": ["Dirba", "Dirba APMC"],
    "Khanauri": ["Khanauri", "Khanauri APMC"],
    "Lehra Gaga": ["Lehra Gaga", "Lehragaga", "Lehra Gaga APMC"],
    "Moonak": ["Moonak", "Moonak APMC"],
    "Sangrur": ["Sangrur", "Sangrur APMC"],
    "Sherpur": ["Sherpur", "Sherpur APMC"],
    "Sular Gharat": ["Sular Gharat", "Sulargharat", "Sulargharat APMC"],
    "Sunam": ["Sunam", "Sunam APMC"],
  },
  "SAS Nagar (Mohali)": {
    "Banur": ["Banur", "Banur APMC"],
    "Banur (Kheragaju)": ["Banur (Kheragaju)"],
    "Dera Bassi": ["Dera Bassi", "Dera Bassi APMC"],
    "Kharar": ["Kharar", "Kharar APMC"],
    "Kurali": ["Kurali", "Kurali APMC"],
    "Lalru": ["Lalru", "Lalru APMC"],
  },
  "SBS Nagar (Nawanshahr)": {
    "Balachaur": ["Balachaur", "Balachaur APMC"],
    "Banga": ["Banga", "Banga APMC"],
    "Banga (Kataria)": ["Banga (Kataria)"],
    "Nawanshahr": ["Nawanshahr", "Nawanshahar", "Nawanshahar APMC"],
    "Nawanshahr (Mandi Aur)": [
      "Nawanshahr (Mandi Aur)",
      "Nawan Shahar(Mandi Aur)",
      "Nawan Shahar(Mandi Aur) APMC",
    ],
    "Nawanshahr (Mandi Jadla)": [
      "Nawanshahr (Mandi Jadla)",
      "Nawan Shahar(Mandi Jadla)",
      "Nawan Shahar(Mandi Jadla) APMC",
    ],
    "Nawanshahr (Mandi Rahon)": [
      "Nawanshahr (Mandi Rahon)",
      "Nawan Shahar(MandiRaho)",
      "Nawan Shahar(MandiRaho) APMC",
    ],
    "Nawanshahr (Subzi Mandi)": [
      "Nawanshahr (Subzi Mandi)",
      "Nawan Shahar(Subzi Mandi)",
      "Nawan Shahar(subzi Mandi)",
      "Nawan Shahar(Subzi Mandi) APMC",
    ],
  },
  "Tarn Taran": {
    "Bhikhiwind": ["Bhikhiwind", "Bhikhiwind APMC"],
    "Bhikhiwind (Algo)": ["Bhikhiwind (Algo)", "Bhikhiwind (Algo) APMC"],
    "Bhikhiwind (Basarke)": [
      "Bhikhiwind (Basarke)",
      "Bhikhiwind (Basarke) APMC",
    ],
    "Bhikhiwind (Khalra)": [
      "Bhikhiwind (Khalra)",
      "Bhikhiwind(Khalra)",
      "Bhikhiwind(Khalra) APMC",
    ],
    "Bhikhiwind (Marrimegha)": [
      "Bhikhiwind (Marrimegha)",
      "Bhikhiwind (Marrimegha) APMC",
    ],
    "Bhikhiwind (Sursingh)": [
      "Bhikhiwind (Sursingh)",
      "Bhikhiwind (Sursingh) APMC",
    ],
    "Chabhal": ["Chabhal", "Chabhal APMC"],
    "Harike": ["Harike", "Harike APMC"],
    "Khadur Sahib": ["Khadur Sahib", "Khadur Sahib APMC"],
    "Khadur Sahib (Fatehabad)": [
      "Khadur Sahib (Fatehabad)",
      "Khadur Sahib(Fetehabad)",
      "Khadur Sahib(Fetehabad) APMC",
    ],
    "Khem Karan": ["Khem Karan", "Khem karan", "Khem karan APMC"],
    "Khem Karan (Amarkot)": [
      "Khem Karan (Amarkot)",
      "Khemkaran (Amarkot)",
      "Khemkaran (Amarkot) APMC",
    ],
    "Naushera Pannuan": [
      "Naushera Pannuan",
      "Naushehra Pannuan",
      "Naushera Pannuan APMC",
    ],
    "Naushera Pannuan (Dhotian)": [
      "Naushera Pannuan (Dhotian)",
      "Naushera Pannua (Dhotian)",
    ],
    "Patti": ["Patti", "Patti APMC"],
    "Tarn Taran": ["Tarn Taran", "Tarantaran", "Tarantaran APMC", "Tarntaran"],
  },
};

const PUNJAB_DATAGOV_MARKET_EXACT = {
  "Amloh (Gobindgarh Mandi)": "Amloh(Gobind Garh Mandi)",
  "Amritsar (Amritsar Mewa Mandi)": "Amritsar(Amritsar Mewa Mandi)",
  "Badhni Kalan (Bilaspur)": "Badhni Kallan (Bilaspur)",
  "Bhagta Bhai Ka (Kotha Guru Ka)": "Bhagta Bhai Ka(Kotha Guru Ka)",
  "Bhulath (Ibrahimwal)": "Bhulath (Ibrahimaaaaval)",
  "Bilga (Talwan)": "Bilga (Talwan )",
  "Budhlada": "Budalada",
  "Cheema (Longowal)": "Cheema (Lonogal) APMC",
  "Dhanaula (Kaleke)": "Dhanula (Kaleke)",
  "Faridkot (Machaki Kalan)": "Faridkot (Machakikalan)",
  "Fatehgarh Churian": "F.G.Churian",
  "Ferozepur Cantt": "Ferozepur Cantt.",
  "Ferozepur Cantt (Jhok Harihar)": "Ferozepur Cantt(Jhok Harihar)",
  "Ferozepur Cantt (Sade Hasham)": "Ferozepur Cantt, (Sadehasham)",
  "Firozpur City": "Firozepur City",
  "Garhshankar": "Garh Shankar",
  "Garhshankar (Kotfatuhi)": "GarhShankar (Kotfatuhi)",
  "Garhshankar (Mahalpur)": "Garh Shankar(Mahalpur)",
  "Garhshankar (Saila Khurd)": "Garhshankar(Saila Khurd)",
  "Gehri (Jandiala Mandi)": "Gehri(Jandiala mandi)",
  "Goniana (Mehma Sarja)": "Goniana(Mehma Sarja)",
  "Hoshiarpur (Chara Mandi)": "Hoshiarpur(Chara Mandi)",
  "Hoshiarpur (Sham Churasi)": "Hoshiarpur(Sham Churasi)",
  "Jaitu (Bajakhana)": "Jaitu(Bajakhana)",
  "Jalandhar Cantt": "Jalandhar Cantt.",
  "Jalandhar City (Faintan Ganj)": "Jalandhar City(Faintan Ganj)",
  "Jalandhar City (Jalandhar)": "Jalandhar City(Jalandhar)",
  "Jalandhar City (Kartarpur Dana Mandi)": "Jalandhar City(Kartar Pur Dana mandi)",
  "Kankwal Chahlan": "Kankwal Chahlan APMC",
  "Khadur Sahib (Fatehabad)": "Khadur Sahib(Fetehabad)",
  "Khem Karan": "Khem karan",
  "Khem Karan (Amarkot)": "Khemkaran (Amarkot)",
  "Kila Raipur (Jodhan)": "Killa Raipur (Jodhan)",
  "Kot Ise Khan": "Kot ise Khan",
  "Kum Kalan": "kum Kalan",
  "Lakhowal": "lakhowal",
  "Ludhiana (Mandi Gill Road)": "Ludhiana(Mandi gill Road)",
  "Ludhiana (Salem Tabri)": "Ludhiana(Salem Tabri)",
  "Mallanwala (Khosa Dal Singhwala)": "Mallanwala (KhosaDalSinghwala)",
  "Maloud (Siar)": "Malaoud (Siar) APMC",
  "Mamdot (Tibbi Khurd)": "Mamdot(Tibbi Khurd)",
  "Mansa (Bhame Kalan)": "Mansa (Bhamekalan)",
  "Mansa (Khiala Kalan)": "Mansa (Khiala kalan)",
  "Mansa (Ubha Buraj Dhilwan)": "Mansa(Ubha Buraj Dhilwan)",
  "Mehal Kalan (Chananwal)": "Mehal Kallan (ChananWal)",
  "Mukerian (Talwara)": "Mukerian(Talwara)",
  "Nakodar (Sarih)": "Nakodar(Sarih)",
  "Narot Jaimal Singh": "Narot J Singh",
  "Naushera Pannuan (Dhotian)": "Naushera Pannua (Dhotian)",
  "Nawanshahr": "Nawanshahar",
  "Nawanshahr (Mandi Aur)": "Nawan Shahar(Mandi Aur)",
  "Nawanshahr (Mandi Jadla)": "Nawan Shahar(Mandi Jadla)",
  "Nawanshahr (Mandi Rahon)": "Nawan Shahar(MandiRaho)",
  "Nawanshahr (Subzi Mandi)": "Nawan Shahar(Subzi Mandi)",
  "Noor Mehal (Kot Badal Khan)": "Noor Mehal(Kot Badal Khan)",
  "Nurpur Bet": "Nurpurbet",
  "Patiala (Anaj Mandi Sanaur Road)": "Patiala(Anaj Mandi Sanaur Road)",
  "Patiala (New Anaj Mandi)": "Patiala(New Anaj Mandi)",
  "Patran (Ghagga Mandi)": "Patran(Ghagga Mandi)",
  "Phillaur (Apra Mandi)": "Phillaur(Apra Mandi)",
  "Qadian": "Quadian",
  "Raikot (Talwandi Rai)": "Raikot (Talwandi rai) APMC",
  "Rampura Phul (Bhai Rupan)": "Rampuraphul(Bhai Rupan)",
  "Rampura Phul (Chowke)": "Rampuraphul(Chowke)",
  "Rampura Phul (Dhapali)": "Rampuraphul(Dhapali)",
  "Rampura Phul (Mehraj)": "Rampuraphul(Mehraj)",
  "Rampura Phul (Nabha Mandi)": "Rampuraphul(Nabha Mandi)",
  "Rayya (Sathiala)": "Rayya(Sathiala)",
  "Rupnagar": "Ropar",
  "Samana (Gajewas)": "Samana(Gajewas)",
  "Samana (Kakrala)": "Samana(Kakrala)",
  "Shahkot (Malsian)": "Shakot (Malsian)",
  "Sri Hargobindpur": "Sri Har Gobindpur",
  "Sri Hargobindpur (Harechowal)": "Sri Har Gobindpur(Harechowal)",
  "Sular Gharat": "Sulargharat",
  "Sultanpur Lodhi": "Sultanpur",
  "Talwandi Bhai (Mudki)": "Talwandi Bhai(Mudki)",
  "Talwandi Sabo (Kot Fatta)": "Talwandi Sabo(Kot Fatta)",
  "Talwandi Sabo (Shekhupura)": "Talwandi Sabo(Shekhupura)",
  "Tapa (Sadar Bazar)": "Tapa(Sadar Bazar)",
  "Tapa (Tapa Mandi)": "Tapa(Tapa Mandi)",
  "Tarn Taran": "Tarantaran",
};

const stripPbApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const PB_BY_DISTRICT_KEY = new Map();
const PB_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(PUNJAB_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizePbKey(a);
      const ks = normalizePbKey(stripPbApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!PB_OWNER_BY_MARKET_KEY.has(kk)) PB_OWNER_BY_MARKET_KEY.set(kk, new Set());
        PB_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  PB_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredPunjabMarket = (rawMarket, canonDist = "") => {
  const k = normalizePbKey(rawMarket);
  if (!k) return true;
  if (canonDist === "Bathinda" && k === "bhatinda") return true;
  if (canonDist && PB_BLANK_PLACEHOLDER_DISTRICTS.has(normalizePbKey(canonDist))) {
    const distAliases = [canonDist, ...(PUNJAB_DISTRICT_ALIASES[canonDist] || [])];
    // Preserve Nawanshahr HQ market while still ignoring generic SBS Nagar placeholders
    if (canonDist === "SBS Nagar (Nawanshahr)" && (k === "nawanshahr" || k === "nawanshahar")) {
      return false;
    }
    if (distAliases.some((a) => normalizePbKey(a) === k)) return true;
  }
  return false;
};

const canonicalizePunjabMarket = (canonDist, rawMarket) => {
  if (isIgnoredPunjabMarket(rawMarket, canonDist)) return "";
  const stripped = stripPbApmc(rawMarket);
  const fullKey = normalizePbKey(rawMarket);
  const strippedKey = normalizePbKey(stripped);

  const distEntry = PB_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    PB_OWNER_BY_MARKET_KEY.get(fullKey) ||
    PB_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = PB_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolvePunjabOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredPunjabMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizePbKey(rawMarket);
  const strippedKey = normalizePbKey(stripPbApmc(rawMarket));
  const owners =
    PB_OWNER_BY_MARKET_KEY.get(fullKey) ||
    PB_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToPunjabDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredPunjabMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizePbKey(rawMarket);
  const strippedKey = normalizePbKey(stripPbApmc(rawMarket));
  const distEntry = PB_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    PB_OWNER_BY_MARKET_KEY.get(fullKey) ||
    PB_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getPunjabMarketsForDistrict = (canonDist) => {
  const distEntry = PB_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getPunjabMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizePunjabMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = PB_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getPunjabQueryDistrictsForMarket = (canonDist, _rawMarket = "", baseDistrictAliases = []) => {
  const extraDist = PUNJAB_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extraDist].filter(Boolean))];
};

const getPunjabDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && PUNJAB_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return PUNJAB_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return PUNJAB_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getPunjabDataGovMarket = (_canonDist, canonMarket) =>
  PUNJAB_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  PUNJAB_CANONICAL_DISTRICTS,
  PUNJAB_DISTRICT_ALIASES,
  PUNJAB_DISTRICT_MARKETS,
  isIgnoredPunjabMarket,
  canonicalizePunjabMarket,
  resolvePunjabOwnerDistrict,
  belongsToPunjabDistrict,
  getPunjabMarketsForDistrict,
  getPunjabMarketAliases,
  getPunjabQueryDistrictsForMarket,
  getPunjabDataGovDistricts,
  getPunjabDataGovMarket,
};
