// Authoritative Rajasthan (41 Official Districts post-Dec 28, 2024 reorganization:
// 33 original + 8 retained districts: Balotra, Beawar, Deeg, Didwana-Kuchaman, Khairthal-Tijara, Kotputli-Behror, Phalodi, Salumbar;
// abolished 9 rolled back into parent districts: Anupgarh, Dudu, Gangapur City, Jaipur Rural, Jodhpur Rural, Kekri, Neem Ka Thana, Sanchore, Shahpura)
// Covers all 4,187,103 Data.gov.in Historical rows (including "Jhunjunu", " Jhunjhunu", "Rajasamand",
// "Swai Madhopur", "Deedwana Kuchaman", "Khairthal Tijara", "Kotputli- Behror", "Ganganagar"),
// Live API, MongoDB MandiCatalog/MarketPrice, and Kaggle.

const normalizeRjKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const RAJASTHAN_CANONICAL_DISTRICTS = [
  "Ajmer",
  "Alwar",
  "Balotra",
  "Banswara",
  "Baran",
  "Barmer",
  "Beawar",
  "Bharatpur",
  "Bhilwara",
  "Bikaner",
  "Bundi",
  "Chittorgarh",
  "Churu",
  "Dausa",
  "Deeg",
  "Dholpur",
  "Didwana-Kuchaman",
  "Dungarpur",
  "Hanumangarh",
  "Jaipur",
  "Jaisalmer",
  "Jalore",
  "Jhalawar",
  "Jhunjhunu",
  "Jodhpur",
  "Karauli",
  "Khairthal-Tijara",
  "Kota",
  "Kotputli-Behror",
  "Nagaur",
  "Pali",
  "Phalodi",
  "Pratapgarh",
  "Rajsamand",
  "Salumbar",
  "Sawai Madhopur",
  "Sikar",
  "Sirohi",
  "Sri Ganganagar",
  "Tonk",
  "Udaipur",
];

const RAJASTHAN_DISTRICT_ALIASES = {
  "Ajmer": ["Ajmer", "Kekri"],
  "Bhilwara": ["Bhilwara", "Shahpura", "Shahpura (Bhilwara)"],
  "Chittorgarh": ["Chittorgarh", "Chittaurgarh"],
  "Dholpur": ["Dholpur", "Dhaulpur"],
  "Didwana-Kuchaman": ["Didwana-Kuchaman", "Didwana Kuchaman", "Deedwana Kuchaman", "Didwana", "Deedwana"],
  "Jaipur": ["Jaipur", "Jaipur Rural", "Dudu"],
  "Jalore": ["Jalore", "Jalor", "Sanchore"],
  "Jhunjhunu": ["Jhunjhunu", "Jhunjhunun", "Jhunjunu", " Jhunjhunu"],
  "Jodhpur": ["Jodhpur", "Jodhpur Rural"],
  "Khairthal-Tijara": ["Khairthal-Tijara", "Khairthal Tijara", "Khairthal"],
  "Kotputli-Behror": ["Kotputli-Behror", "Kotputli- Behror", "Kotputli Behror", "Kotputli"],
  "Nagaur": ["Nagaur", "Nagour"],
  "Rajsamand": ["Rajsamand", "Rajasamand"],
  "Salumbar": ["Salumbar", "Salumber"],
  "Sawai Madhopur": ["Sawai Madhopur", "Swai Madhopur", "Gangapur City"],
  "Sikar": ["Sikar", "Neem Ka Thana", "Neem ka Thana"],
  "Sri Ganganagar": ["Sri Ganganagar", "Ganganagar", "Sriganganagar", "Anupgarh"],
};

const RAJASTHAN_DATAGOV_DISTRICT_QUERIES = {
  "Ajmer": ["Ajmer", "Kekri"],
  "Balotra": ["Barmer", "Balotra"],
  "Beawar": ["Beawar", "Ajmer", "Pali"],
  "Bhilwara": ["Bhilwara", "Ajmer"],
  "Deeg": ["Deeg", "Bharatpur", "Alwar"],
  "Didwana-Kuchaman": ["Nagaur", "Deedwana Kuchaman"],
  "Jaipur": ["Jaipur", "Jaipur Rural", "Dudu"],
  "Jalore": ["Jalore", "Sanchore"],
  "Jhalawar": ["Jhalawar", "Kota"],
  "Jhunjhunu": ["Jhunjunu", "Jhunjhunu", " Jhunjhunu", "Sikar"],
  "Jodhpur": ["Jodhpur", "Jodhpur Rural"],
  "Khairthal-Tijara": ["Khairthal Tijara", "Alwar"],
  "Kotputli-Behror": ["Kotputli- Behror", "Alwar", "Jaipur"],
  "Phalodi": ["Phalodi", "Jodhpur"],
  "Pratapgarh": ["Pratapgarh", "Chittorgarh"],
  "Rajsamand": ["Rajasamand", "Rajsamand"],
  "Sawai Madhopur": ["Swai Madhopur", "Gangapur City", "Kota"],
  "Sikar": ["Sikar", "Neem Ka Thana"],
  "Sri Ganganagar": ["Ganganagar", "Anupgarh", "Hanumangarh"],
  "Udaipur": ["Udaipur", "Chittorgarh"],
};

// Specific markets whose Data.gov.in / MongoDB parent district differs from current official district
const RAJASTHAN_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Anupgarh": ["Anupgarh", "Ganganagar"],
  "Balotra": ["Barmer", "Balotra"],
  "Bansur": ["Kotputli- Behror"],
  "Beawar": ["Beawar", "Ajmer"],
  "Behror": ["Kotputli- Behror", "Alwar"],
  "Bijainagar": ["Beawar", "Ajmer"],
  "Bonli": ["Kota", "Swai Madhopur"],
  "Deeg": ["Bharatpur", "Deeg"],
  "Dhorimanna": ["Barmer", "Balotra"],
  "Didwana": ["Nagaur", "Deedwana Kuchaman"],
  "Didwana (Choti Khatu)": ["Nagaur", "Deedwana Kuchaman"],
  "Dudu": ["Dudu", "Jaipur"],
  "Fatehnagar": ["Chittorgarh", "Udaipur"],
  "Gangapur City": ["Swai Madhopur", "Gangapur City"],
  "Gharsana": ["Anupgarh", "Ganganagar"],
  "Gulabpura": ["Ajmer", "Bhilwara"],
  "Jaitaran": ["Pali", "Beawar"],
  "Jaitsar": ["Anupgarh", "Ganganagar"],
  "Kaman": ["Bharatpur", "Deeg"],
  "Kekri": ["Kekri", "Ajmer"],
  "Khairthal": ["Khairthal Tijara", "Alwar"],
  "Kishangarh Bas": ["Khairthal Tijara"],
  "Kotputli": ["Kotputli- Behror", "Jaipur"],
  "Kotputli (Pawla)": ["Jaipur", "Kotputli- Behror"],
  "Kuchaman City": ["Deedwana Kuchaman", "Nagaur"],
  "Kumher": ["Deeg", "Bharatpur"],
  "Manohar Thana": ["Jhalawar", "Kota"],
  "Nagar": ["Bharatpur", "Deeg"],
  "Neem Ka Thana": ["Sikar", "Neem Ka Thana"],
  "Pahari": ["Deeg", "Alwar", "Bharatpur"],
  "Phalodi": ["Phalodi", "Jodhpur"],
  "Pratapgarh": ["Pratapgarh", "Chittorgarh"],
  "Raisingh Nagar": ["Anupgarh", "Ganganagar"],
  "Raniwara": ["Sanchore", "Jalore"],
  "Rawla": ["Anupgarh", "Ganganagar"],
  "Sanchore": ["Sanchore", "Jalore"],
  "Sikri": ["Deeg"],
  "Sri Madhopur": ["Neem Ka Thana", "Sikar"],
  "Sri Vijayanagar": ["Anupgarh", "Ganganagar"],
  "Surajgarh": [" Jhunjhunu", "Jhunjhunu", "Sikar"],
  "Suratgarh": ["Hanumangarh", "Ganganagar"],
  "Tijara": ["Khairthal Tijara"],
};

const RAJASTHAN_LEGACY_PARENT_DISTRICTS = {
  "Balotra": ["Barmer"],
  "Beawar": ["Ajmer", "Pali"],
  "Deeg": ["Bharatpur", "Alwar"],
  "Didwana-Kuchaman": ["Nagaur"],
  "Khairthal-Tijara": ["Alwar"],
  "Kotputli-Behror": ["Alwar", "Jaipur"],
  "Phalodi": ["Jodhpur"],
  "Pratapgarh": ["Chittorgarh"],
};

const RAJASTHAN_MARKET_QUERY_DISTRICTS = {
  "Bonli": ["Kota"],
  "Fatehnagar": ["Chittorgarh"],
  "Gulabpura": ["Ajmer"],
  "Manohar Thana": ["Kota"],
  "Surajgarh": ["Sikar"],
  "Suratgarh": ["Hanumangarh"],
};

// Districts where district === market ONLY reflects blank-market CSV seeding placeholders
// (excludes merged/abolished sub-markets like Kekri, Dudu, Anupgarh which are genuine markets)
const RJ_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT = {
  ajmer: new Set(["ajmer"]),
  bikaner: new Set(["bikaner"]),
  jaipur: new Set(["jaipur", "jaipurrural"]),
  jhalawar: new Set(["jhalawar"]),
  jodhpur: new Set(["jodhpur", "jodhpurrural"]),
  karauli: new Set(["karauli"]),
  sirohi: new Set(["sirohi"]),
  sriganganagar: new Set(["sriganganagar", "ganganagar"]),
  udaipur: new Set(["udaipur"]),
};

/**
 * Verified Rajasthan markets across 41 official districts accounting for all 4,187,103
 * Data.gov.in Historical records plus Live API, MongoDB MandiCatalog/MarketPrice, and Kaggle.
 */
const RAJASTHAN_DISTRICT_MARKETS = {
  "Ajmer": {
    "Ajmer (F&V)": ["Ajmer (F&V)", "Ajmer(F&V)", "Ajmer(f&v)", "Ajmer(F&V) APMC"],
    "Ajmer (Grain)": ["Ajmer (Grain)", "Ajmer(Grain)"],
    "Kekri": ["Kekri", "Kekri APMC"],
    "Madanganj Kishangarh": ["Madanganj Kishangarh", "Madanganj Kishangarh APMC", "Kishangarh"],
  },
  "Alwar": {
    "Alwar": ["Alwar", "Alwar APMC"],
    "Alwar (F&V)": ["Alwar (F&V)", "Alwar (F&v)", "Alwar(F&V)"],
    "Barodamev": ["Barodamev", "Barodamev APMC"],
    "Govindgarh": ["Govindgarh", "Govindgarh APMC"],
    "Kherli": ["Kherli", "Kherli APMC"],
    "Laxmangarh (Barodamev)": [
      "Laxmangarh (Barodamev)",
      "Laxmangarh - Barodamev  APMC",
      "Laxmangarh - Barodamev APMC",
    ],
  },
  "Balotra": {
    "Balotra": ["Balotra", "Balotra APMC"],
    "Dhorimanna": ["Dhorimanna", "Dhorimanna APMC"],
  },
  "Banswara": {
    "Banswara": ["Banswara", "Banswara APMC"],
  },
  "Baran": {
    "Anta": ["Anta", "Anta APMC"],
    "Atru": ["Atru", "Atru APMC"],
    "Baran": ["Baran", "Baran APMC"],
    "Chhabra": ["Chhabra", "Chhabra APMC"],
    "Chhipabarod (Chhabra)": [
      "Chhipabarod (Chhabra)",
      "Galla Chhipabarod - Chhabra APMC",
    ],
    "Kawai Salpura (Atru)": [
      "Kawai Salpura (Atru)",
      "Kawai Salpura - Atru APMC",
      "Sub yard Kawai Salpura",
    ],
    "Nahargarh": ["Nahargarh", "Nahargarh APMC"],
    "Samraniyan": ["Samraniyan", "Samraniyan APMC"],
  },
  "Barmer": {
    "Barmer": ["Barmer", "Barmer APMC"],
  },
  "Beawar": {
    "Beawar": ["Beawar", "Beawar APMC"],
    "Bijainagar": [
      "Bijainagar",
      "Bijaynagar",
      "Bijaynagar APMC",
      "Vijainagar",
      "Vijaynagar",
      "Vijaynagar APMC",
    ],
    "Jaitaran": ["Jaitaran", "Jaitaran APMC"],
  },
  "Bharatpur": {
    "Bayana": ["Bayana", "Bayana APMC"],
    "Bharatpur": ["Bharatpur", "Bharatpur APMC"],
    "Bhusawar (Weir)": ["Bhusawar (Weir)", "Bhusawar Bair", "Bhusawar Bair APMC"],
    "Nadbai": ["Nadbai", "Nadwai", "Nadwai APMC"],
  },
  "Bhilwara": {
    "Bhilwara": ["Bhilwara", "Bhilwara APMC"],
    "Bijolia": ["Bijolia", "Bijoliya"],
    "Gangapur": ["Gangapur", "Gangapur APMC"],
    "Gulabpura": ["Gulabpura", "Gulabpura APMC"],
    "Mandalgarh": ["Mandalgarh"],
    "Shahpura": ["Shahpura", "Shahpura APMC"],
  },
  "Bikaner": {
    "Bajju": ["Bajju", "Bajju APMC"],
    "Bikaner (F&V)": ["Bikaner (F&V)", "Bikaner (F&v)", "Bikaner (F&V) APMC"],
    "Bikaner (Grain)": ["Bikaner (Grain)", "Bikaner (Grain) APMC"],
    "Khajuwala": ["Khajuwala", "Khajuwala APMC"],
    "Lunkaransar": ["Lunkaransar", "Lunkaransar APMC"],
    "Nokha": ["Nokha", "Nokha APMC"],
    "Pugal Road (Grain)": ["Pugal Road (Grain)", "Pugal Road Grain APMC"],
    "Sridungargarh": ["Sridungargarh", "Sri Dungargarh", "Sridungargarh APMC"],
  },
  "Bundi": {
    "Bundi": ["Bundi", "Bundi APMC"],
    "Dei": ["Dei", "Dei APMC"],
    "Keshoraipatan": ["Keshoraipatan", "Keshoraipatan APMC"],
    "Sumerganj": ["Sumerganj", "Sumerganj APMC"],
  },
  "Chittorgarh": {
    "Bari Sadri": ["Bari Sadri", "Barisadri", "Barisadri APMC"],
    "Begun": ["Begun", "Begu", "Begu APMC"],
    "Chittorgarh": ["Chittorgarh", "Chittorgarh APMC"],
    "Kapasan": ["Kapasan", "Kapasan APMC"],
    "Nimbahera": ["Nimbahera", "Nimbahera APMC"],
  },
  "Churu": {
    "Churu": ["Churu", "Churu APMC"],
    "Sadulpur": ["Sadulpur", "Sadulpur APMC"],
    "Sardarshahar": ["Sardarshahar", "Sardar Shahar", "Sardar Shahar APMC"],
    "Sujangarh": ["Sujangarh", "Sujangarh APMC"],
  },
  "Dausa": {
    "Bandikui": ["Bandikui", "Bandikui APMC"],
    "Bandikui (Geejgarh)": ["Bandikui (Geejgarh)", "Bandikui(Geejgarh)"],
    "Dausa": ["Dausa", "Dausa APMC"],
    "Lalsot": ["Lalsot", "Lalsot APMC"],
    "Mahuwa": ["Mahuwa", "Mahuwa APMC", "Madanganj Mahuwa", "Mahwa"],
    "Mandawar": ["Mandawar", "Mandawar APMC", "Madanganj Mandawar"],
    "Mandawari": ["Mandawari", "Mandawari APMC"],
  },
  "Deeg": {
    "Deeg": ["Deeg", "Deeg APMC"],
    "Kaman": ["Kaman", "Kama", "Kama APMC"],
    "Kumher": ["Kumher", "Kumher APMC"],
    "Nagar": ["Nagar", "Nagar APMC"],
    "Pahari": ["Pahari", "Pahari APMC"],
    "Sikri": ["Sikri", "Sikri APMC"],
  },
  "Dholpur": {
    "Dholpur": ["Dholpur", "Dhaulpur", "Dholpur APMC"],
  },
  "Didwana-Kuchaman": {
    "Didwana": ["Didwana", "Deedwana", "Deedwana APMC"],
    "Didwana (Choti Khatu)": [
      "Didwana (Choti Khatu)",
      "Deedwana(Choti Khatu)",
      "Deedwana (Choti Khatu)",
    ],
    "Kuchaman City": ["Kuchaman City", "Kuchaman City APMC"],
  },
  "Dungarpur": {
    "Dungarpur": ["Dungarpur", "Dungarpur APMC"],
  },
  "Hanumangarh": {
    "Bhadara": ["Bhadara", "Bhadra", "Bhadara APMC"],
    "Dablirathan": ["Dablirathan", "Dablirathan APMC"],
    "Goluwala": ["Goluwala", "Goluwala APMC"],
    "Hanumangarh": ["Hanumangarh", "Hanumangarh APMC"],
    "Hanumangarh (Urlivas)": [
      "Hanumangarh (Urlivas)",
      "Hanumangarh(Urlivas)",
      "Hanumangarh(urlivas)",
      "Hanumangarh(Urlivas) APMC",
      "Urlivas - Hanumangarh",
    ],
    "Hanumangarh Town": ["Hanumangarh Town", "HanumangarhTown APMC"],
    "Nohar": ["Nohar", "Nohar APMC"],
    "Pilibanga": ["Pilibanga", "Pilibanga APMC"],
    "Rawatsar": ["Rawatsar", "Rawatsar APMC"],
    "Sangriya": ["Sangriya", "Sangaria", "Sangriya APMC"],
  },
  "Jaipur": {
    "Bagru": ["Bagru", "Bagru APMC"],
    "Bassi": ["Bassi", "Bassi APMC"],
    "Chaksu": ["Chaksu", "Chaksu APMC"],
    "Chomu (F&V)": ["Chomu (F&V)", "Chomu(F&V)", "Chomu FV APMC"],
    "Chomu (Grain)": ["Chomu (Grain)", "Chomu(Grain)", "Chomu Grain APMC"],
    "Dudu": ["Dudu", "Dudu APMC"],
    "Jaipur (F&V)": ["Jaipur (F&V)", "Jaipur (F&v)", "Jaipur (F&V) APMC"],
    "Jaipur (Grain)": ["Jaipur (Grain)", "Jaipur (Grain) APMC"],
    "Jaipur (Grain) (Chandpole)": [
      "Jaipur (Grain) (Chandpole)",
      "Jaipur(Grain)(Chandpole)",
    ],
    "Jaipur (Grain) (Sodala)": [
      "Jaipur (Grain) (Sodala)",
      "Jaipur(Grain)(Sodala)",
    ],
    "Janta Market": ["Janta Market"],
    "Kishangarh Renwal": [
      "Kishangarh Renwal",
      "Kishangarh Renwal APMC",
      "Kishan Renwal (Fulera)",
      "Kishan Renwal(Fulera)",
    ],
    "Rajdhani Mandi (Kukarkheda)": [
      "Rajdhani Mandi (Kukarkheda)",
      "Rajdhanai Mandi (KukarKheda)",
      "Rajdhanai Mandi KukarKheda APMC",
    ],
    "Sambhar (Kishangarh Renwal)": [
      "Sambhar (Kishangarh Renwal)",
      "Sambhar (Kishangarh renwal)",
      "Sambhar (Kishangarh renwal) APMC",
      "Sambhar - Kishangarh renwal APMC",
    ],
  },
  "Jaisalmer": {
    "Jaisalmer": ["Jaisalmer", "Jaisalmer APMC"],
    "Mohangarh": ["Mohangarh", "Mohangarh APMC"],
  },
  "Jalore": {
    "Bhinmal": ["Bhinmal", "Bhinmal APMC"],
    "Jalore": ["Jalore", "Jalore APMC"],
    "Raniwara": ["Raniwara", "Raniwara APMC"],
    "Sanchore": ["Sanchore", "Sanchore APMC"],
  },
  "Jhalawar": {
    "Bhawani Mandi": ["Bhawani Mandi", "Bhawani Mandi APMC"],
    "Bhawani Mandi (Raipur)": ["Bhawani Mandi (Raipur)", "Bhawani Mandi(Raipur)"],
    "Choumahla": ["Choumahla", "Choumahla APMC"],
    "Dag": ["Dag", "Dag APMC"],
    "Iklera": ["Iklera", "Aklera", "Iklera APMC"],
    "Jhalarapatan": ["Jhalarapatan", "Jhalrapatan", "Jhalarapatan APMC"],
    "Khanpur": ["Khanpur", "Khanpur APMC"],
    "Manohar Thana": ["Manohar Thana", "Manoharthana", "Manohararthana APMC"],
  },
  "Jhunjhunu": {
    "Chirawa": ["Chirawa", "Chirawa APMC"],
    "Gudhagorji": ["Gudhagorji", "Gudhagorji APMC"],
    "Jhunjhunu": ["Jhunjhunu", "Jhunjhunu APMC"],
    "Nawalgarh": ["Nawalgarh", "Nawalgarh APMC"],
    "Surajgarh": ["Surajgarh", "Surajgarh APMC"],
  },
  "Jodhpur": {
    "Bhagat Ki Kothi": ["Bhagat Ki Kothi", "Bhagat Ki Kothi APMC"],
    "Bilara": ["Bilara", "Bilara APMC"],
    "Jodhpur (F&V)": ["Jodhpur (F&V)", "Jodhpur (F&v)", "Jodhpur (F&V) APMC"],
    "Jodhpur (F&V) (Paota)": [
      "Jodhpur (F&V) (Paota)",
      "Jodhpur(F&V)(Paota)",
      "Jodhpur(f&v)(paota)",
    ],
    "Jodhpur (Grain)": ["Jodhpur (Grain)", "Jodhpur (Grain) APMC"],
    "Osiyan Mathania": [
      "Osiyan Mathania",
      "Osiyan Mathania APMC",
      "Ositan Mathania",
      "Ositan Mathania APMC",
    ],
    "Pipar City": ["Pipar City", "Pipar City APMC"],
  },
  "Karauli": {
    "Hindaun": ["Hindaun", "Hindoun", "Hindoun APMC"],
  },
  "Khairthal-Tijara": {
    "Khairthal": ["Khairthal", "Khairthal APMC"],
    "Kishangarh Bas": ["Kishangarh Bas", "Kishangarhbas", "Kishangarhbas APMC"],
    "Tijara": ["Tijara", "Tijara APMC"],
  },
  "Kota": {
    "Bapawar Kalan (Kota) (Grain)": [
      "Bapawar Kalan (Kota) (Grain)",
      "Baparwarkala (Kota) (Grain)",
    ],
    "Chechat": ["Chechat"],
    "Itawa": ["Itawa", "Itawa APMC"],
    "Khatauli": ["Khatauli", "Khatauli APMC"],
    "Kota": ["Kota", "Kota APMC"],
    "Kota (F&V)": ["Kota (F&V)", "Kota (F&v)", "Kota (F&V) APMC"],
    "Ramganj Mandi (Samod)": [
      "Ramganj Mandi (Samod)",
      "Ramgang Mandi(Samod)",
    ],
    "Ramganjmandi": ["Ramganjmandi", "Ramganj Mandi", "Ramganjmandi APMC"],
  },
  "Kotputli-Behror": {
    "Bansur": ["Bansur", "Bansoor", "Bansoor APMC"],
    "Behror": ["Behror", "Behror APMC", "Bahror"],
    "Kotputli": ["Kotputli", "Kotputli APMC"],
    "Kotputli (Pawla)": ["Kotputli (Pawla)", "Kotputli(Pawla)"],
  },
  "Nagaur": {
    "Degana": ["Degana", "Degana APMC"],
    "Jayal": ["Jayal", "Jayal APMC", "Nagaur (Jayal)", "Nagaur(Jayal)"],
    "Merta City": ["Merta City", "Merta City APMC"],
    "Nagaur": ["Nagaur", "Nagaur APMC"],
    "Nagaur (F&V)": ["Nagaur (F&V)", "Nagour(FV)", "Nagour (Fv)", "Nagour(fv)"],
  },
  "Pali": {
    "Bali": ["Bali", "Bali APMC"],
    "Pali": ["Pali", "Pali APMC"],
    "Rani": ["Rani", "Rani APMC"],
    "Sojat City": ["Sojat City", "Sojat City APMC"],
    "Sojat Road": ["Sojat Road", "Sojat Road APMC"],
    "Sumerpur": ["Sumerpur", "Sumerpur APMC"],
  },
  "Phalodi": {
    "Bhagat Ki Phalodi": [
      "Bhagat Ki Phalodi",
      "Bhagat Kii Phalodi",
      "Bhagat Kii Phalodi APMC",
    ],
    "Phalodi": ["Phalodi", "Phalodi APMC"],
  },
  "Pratapgarh": {
    "Arnod": ["Arnod", "Arnod APMC"],
    "Chhotisadri": ["Chhotisadri", "Chhoti Sadri", "Chhotisadri APMC"],
    "Pratapgarh": ["Pratapgarh", "Pratapgarh APMC"],
  },
  "Rajsamand": {
    "Rajsamand": ["Rajsamand", "Rajsamand APMC"],
  },
  "Sawai Madhopur": {
    "Bonli": ["Bonli", "Boli", "Boli APMC"],
    "Gangapur City": ["Gangapur City", "Gangapur City APMC"],
    "Gangapur City (Old Lal Mandi)": [
      "Gangapur City (Old Lal Mandi)",
      "Gangapurcity(Old Lal mandi)",
    ],
    "Khandar": ["Khandar", "Khandar APMC"],
    "Sawai Madhopur": ["Sawai Madhopur", "Sawai Madhopur APMC"],
  },
  "Sikar": {
    "Fatehpur": ["Fatehpur", "Fatehpur APMC"],
    "Neem Ka Thana": ["Neem Ka Thana", "Neem Ka Thana APMC"],
    "Palsana": ["Palsana", "Palsana APMC"],
    "Sikar": ["Sikar", "Sikar APMC"],
    "Sri Madhopur": ["Sri Madhopur", "Sri Madhopur APMC"],
  },
  "Sirohi": {
    "Abu Road": ["Abu Road", "Abu Road APMC"],
  },
  "Sri Ganganagar": {
    "Anupgarh": ["Anupgarh", "Anupgarh APMC"],
    "Gajsinghpur": ["Gajsinghpur", "Gajsinghpur APMC"],
    "Gharsana": ["Gharsana", "Gharsana APMC"],
    "Jaitsar": ["Jaitsar", "Jaitsar APMC"],
    "Kesarisinghpur": ["Kesarisinghpur", "Kesarisinghpur APMC"],
    "Lalgarh Jatan": [
      "Lalgarh Jatan",
      "Lalgarh Jatan - Sri Ganganagar Grain APMC",
    ],
    "Padampur": ["Padampur", "Padampur APMC"],
    "Raisingh Nagar": ["Raisingh Nagar", "Raisingh Nagar APMC"],
    "Rawla": ["Rawla", "Rawla APMC"],
    "Ridmalsar": ["Ridmalsar"],
    "Sadulshahar": ["Sadulshahar", "Sadulshahar APMC"],
    "Sri Ganganagar (F&V)": [
      "Sri Ganganagar (F&V)",
      "Sriganganagar (F&V)",
      "Sriganganagar (F&v)",
      "Sriganganagar (F&V) APMC",
    ],
    "Sri Ganganagar (Grain)": [
      "Sri Ganganagar (Grain)",
      "Sriganganagar (Grain)",
      "Sriganganagar (Grain) APMC",
    ],
    "Sri Karanpur": ["Sri Karanpur", "Sri Karanpur APMC"],
    "Sri Vijayanagar": ["Sri Vijayanagar", "Sri Vijayanagar APMC"],
    "Suratgarh": ["Suratgarh", "Suratgarh APMC"],
  },
  "Tonk": {
    "Deoli": ["Deoli", "Deoli APMC"],
    "Dooni": ["Dooni", "Dooni APMC"],
    "Malpura": ["Malpura", "Malpura APMC"],
    "Niwai": ["Niwai", "Niwai APMC"],
    "Todaraisingh": [
      "Todaraisingh",
      "Todaraisingh APMC",
      "Malpura (Todaraisingh)",
      "Malpura(Todaraisingh)",
      "Malpura(Todaraisingh) APMC",
    ],
    "Tonk": ["Tonk", "Tonk APMC"],
    "Uniyara": ["Uniyara", "Uniyara APMC"],
  },
  "Udaipur": {
    "Fatehnagar": ["Fatehnagar", "Fatehnagar APMC"],
    "Udaipur (F&V)": ["Udaipur (F&V)", "Udaipur (F&v)", "Udaipur (F&V) APMC"],
    "Udaipur (Grain)": ["Udaipur (Grain)", "Udaipur (Grain) APMC"],
  },
};

const RAJASTHAN_DATAGOV_MARKET_EXACT = {
  "Ajmer (F&V)": "Ajmer(F&V)",
  "Bansur": "Bansoor",
  "Bapawar Kalan (Kota) (Grain)": "Baparwarkala (Kota) (Grain)",
  "Bari Sadri": "Barisadri",
  "Begun": "Begu",
  "Behror": "Behror APMC",
  "Bhagat Ki Phalodi": "Bhagat Kii Phalodi",
  "Bhusawar (Weir)": "Bhusawar Bair",
  "Bijainagar": "Vijaynagar",
  "Bonli": "Boli APMC",
  "Didwana": "Deedwana",
  "Didwana (Choti Khatu)": "Deedwana(Choti Khatu)",
  "Gangapur City (Old Lal Mandi)": "Gangapurcity(Old Lal mandi)",
  "Hanumangarh (Urlivas)": "Hanumangarh(Urlivas)",
  "Hindaun": "Hindoun",
  "Jaipur (Grain) (Chandpole)": "Jaipur(Grain)(Chandpole)",
  "Jaipur (Grain) (Sodala)": "Jaipur(Grain)(Sodala)",
  "Jodhpur (F&V) (Paota)": "Jodhpur(F&V)(Paota)",
  "Kaman": "Kama",
  "Kishangarh Bas": "Kishangarhbas",
  "Kotputli (Pawla)": "Kotputli(Pawla)",
  "Mahuwa": "Madanganj Mahuwa",
  "Mandawar": "Madanganj Mandawar",
  "Manohar Thana": "Manohararthana APMC",
  "Nadbai": "Nadwai",
  "Nagaur (F&V)": "Nagour(FV)",
  "Osiyan Mathania": "Ositan Mathania",
  "Phalodi": "Phalodi APMC",
  "Rajdhani Mandi (Kukarkheda)": "Rajdhanai Mandi KukarKheda APMC",
  "Ramganj Mandi (Samod)": "Ramgang Mandi(Samod)",
  "Sambhar (Kishangarh Renwal)": "Sambhar (Kishangarh renwal)",
  "Sardarshahar": "Sardar Shahar",
  "Sri Ganganagar (F&V)": "Sriganganagar (F&V)",
  "Sri Ganganagar (Grain)": "Sriganganagar (Grain)",
  "Todaraisingh": "Malpura(Todaraisingh)",
};

const stripRjApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const RJ_BY_DISTRICT_KEY = new Map();
const RJ_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(RAJASTHAN_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeRjKey(a);
      const ks = normalizeRjKey(stripRjApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!RJ_OWNER_BY_MARKET_KEY.has(kk)) RJ_OWNER_BY_MARKET_KEY.set(kk, new Set());
        RJ_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  RJ_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredRajasthanMarket = (rawMarket, canonDist = "") => {
  const k = normalizeRjKey(rawMarket);
  if (!k) return true;
  const placeholderSet = canonDist
    ? RJ_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT[normalizeRjKey(canonDist)]
    : null;
  if (placeholderSet && placeholderSet.has(k)) return true;
  return false;
};

const canonicalizeRajasthanMarket = (canonDist, rawMarket) => {
  if (isIgnoredRajasthanMarket(rawMarket, canonDist)) return "";
  const stripped = stripRjApmc(rawMarket);
  const fullKey = normalizeRjKey(rawMarket);
  const strippedKey = normalizeRjKey(stripped);

  const distEntry = RJ_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    RJ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    RJ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = RJ_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveRajasthanOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredRajasthanMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeRjKey(rawMarket);
  const strippedKey = normalizeRjKey(stripRjApmc(rawMarket));
  const owners =
    RJ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    RJ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToRajasthanDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredRajasthanMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeRjKey(rawMarket);
  const strippedKey = normalizeRjKey(stripRjApmc(rawMarket));
  const distEntry = RJ_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    RJ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    RJ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getRajasthanMarketsForDistrict = (canonDist) => {
  const distEntry = RJ_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getRajasthanMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeRajasthanMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = RJ_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getRajasthanQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeRajasthanMarket(canonDist, rawMarket) : "";
  const extraDist = RAJASTHAN_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? RAJASTHAN_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getRajasthanDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && RAJASTHAN_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return RAJASTHAN_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return RAJASTHAN_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getRajasthanDataGovMarket = (_canonDist, canonMarket) =>
  RAJASTHAN_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  RAJASTHAN_CANONICAL_DISTRICTS,
  RAJASTHAN_DISTRICT_ALIASES,
  RAJASTHAN_DISTRICT_MARKETS,
  isIgnoredRajasthanMarket,
  canonicalizeRajasthanMarket,
  resolveRajasthanOwnerDistrict,
  belongsToRajasthanDistrict,
  getRajasthanMarketsForDistrict,
  getRajasthanMarketAliases,
  getRajasthanQueryDistrictsForMarket,
  getRajasthanDataGovDistricts,
  getRajasthanDataGovMarket,
};
