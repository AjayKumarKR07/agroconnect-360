// Authoritative Maharashtra (36 Official Districts including Ahilyanagar, Chhatrapati Sambhajinagar, Dharashiv, Palghar)
// District & Market catalog, Data.gov.in Live/Historical query mappings,
// Palghar/Thane & Washim/Hingoli/Yavatmal ownership splits, Murum swapped-district resolution,
// and Agmarknet / MSAMB / Kaggle market normalizations.

const normalizeMhKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const MAHARASHTRA_CANONICAL_DISTRICTS = [
  "Ahilyanagar",
  "Akola",
  "Amravati",
  "Beed",
  "Bhandara",
  "Buldhana",
  "Chandrapur",
  "Chhatrapati Sambhajinagar",
  "Dharashiv",
  "Dhule",
  "Gadchiroli",
  "Gondia",
  "Hingoli",
  "Jalgaon",
  "Jalna",
  "Kolhapur",
  "Latur",
  "Mumbai City",
  "Mumbai Suburban",
  "Nagpur",
  "Nanded",
  "Nandurbar",
  "Nashik",
  "Palghar",
  "Parbhani",
  "Pune",
  "Raigad",
  "Ratnagiri",
  "Sangli",
  "Satara",
  "Sindhudurg",
  "Solapur",
  "Thane",
  "Wardha",
  "Washim",
  "Yavatmal",
];

const MAHARASHTRA_DISTRICT_ALIASES = {
  "Ahilyanagar": ["Ahilyanagar", "Ahmednagar", "Ahmadnagar"],
  "Amravati": ["Amravati", "Amarawati", "Amrawati"],
  "Beed": ["Beed", "Bid"],
  "Buldhana": ["Buldhana", "Buldana"],
  "Chhatrapati Sambhajinagar": [
    "Chhatrapati Sambhajinagar",
    "Chattrapati Sambhajinagar",
    "Chhatrapati Sambhajinagar (Aurangabad)",
    "Aurangabad",
  ],
  "Dharashiv": [
    "Dharashiv",
    "Dharashiv(Usmanabad)",
    "Dharashiv (Usmanabad)",
    "Dharashiv (Osmanabad)",
    "Osmanabad",
    "Usmanabad",
    "Murum",
  ],
  "Gondia": ["Gondia", "Gondiya"],
  "Jalna": ["Jalna", "Jalana"],
  "Mumbai City": ["Mumbai City", "Mumbai"],
  "Mumbai Suburban": ["Mumbai Suburban"],
  "Nashik": ["Nashik", "Nasik"],
  "Palghar": ["Palghar", "Paghar"],
  "Raigad": ["Raigad", "Raigarh"],
  "Solapur": ["Solapur", "Sholapur"],
  "Washim": ["Washim", "Vashim"],
  "Yavatmal": ["Yavatmal", "Yeotmal", "Yevatmal"],
};

const MAHARASHTRA_DATAGOV_DISTRICT_QUERIES = {
  "Ahilyanagar": ["Ahilyanagar", "Ahmednagar"],
  "Amravati": ["Amarawati", "Amravati"],
  "Chhatrapati Sambhajinagar": ["Chattrapati Sambhajinagar", "Chhatrapati Sambhajinagar", "Aurangabad"],
  "Dharashiv": ["Dharashiv(Usmanabad)", "Dharashiv", "Murum"],
  "Gondia": ["Gondiya", "Gondia"],
  "Jalna": ["Jalana", "Jalna"],
  "Mumbai City": ["Mumbai", "Mumbai City"],
  "Mumbai Suburban": ["Mumbai", "Mumbai Suburban"],
  "Palghar": ["Palghar", "Thane"],
  "Solapur": ["Sholapur", "Solapur"],
  "Washim": ["Vashim", "Washim"],
};

// Specific markets whose Data.gov.in parent district differs from their current district
const MAHARASHTRA_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Kalyan": ["Thane", "Palghar"],
  "Murbad": ["Thane", "Palghar"],
  "Palghar": ["Palghar", "Thane"],
  "Ramdev Krushi Bazaar": ["Yavatmal", "Washim"],
  "Shahapur": ["Thane", "Palghar"],
  "Ulhasnagar": ["Thane", "Palghar"],
  "Vasai": ["Palghar", "Thane"],
  "Vitthal Krushi Utpanna Bazar": ["Hingoli", "Washim", "Vashim"],
};

const MAHARASHTRA_LEGACY_PARENT_DISTRICTS = {
  "Palghar": ["Thane"],
};

const MAHARASHTRA_MARKET_QUERY_DISTRICTS = {
  "Kalyan": ["Palghar"],
  "Murbad": ["Palghar"],
  "Ramdev Krushi Bazaar": ["Yavatmal"],
  "Shahapur": ["Palghar"],
  "Ulhasnagar": ["Palghar"],
  "Vitthal Krushi Utpanna Bazar": ["Hingoli"],
};

// Districts where district === market ONLY reflects blank-market CSV placeholders (or zero separate yards)
const MH_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "mumbaisuburban",
  "raigad",
  "ratnagiri",
  "thane",
]);

/**
 * Verified Maharashtra markets across official districts combining Data.gov.in Live & Historical,
 * MSAMB APMC directory, MongoDB MandiCatalog/MarketPrice, and Kaggle.
 */
const MAHARASHTRA_DISTRICT_MARKETS = {
  "Ahilyanagar": {
    "Ahilyanagar": [
      "Ahilyanagar",
      "APMC Ahilyanagar",
      "Ahilyanagar APMC",
      "Ahmednagar",
      "APMC Ahmednagar",
      "Ahmednagar APMC",
    ],
    "Akole": ["Akole", "APMC Akole", "Akole APMC"],
    "Jamkhed": ["Jamkhed", "APMC Jamkhed", "Jamkhed APMC"],
    "Karjat": [
      "Karjat",
      "APMC Karjat",
      "Karjat APMC",
      "Karjat(Rashin)",
      "Karjat (Rashin)",
      "Karjat(Rashin) APMC",
      "Karjat(Nager)",
    ],
    "Kopargaon": ["Kopargaon", "APMC Kopargaon", "Kopargaon APMC"],
    "Newasa": ["Newasa", "APMC Newasa", "Newasa APMC"],
    "Newasa (Ghodegaon)": [
      "Newasa (Ghodegaon)",
      "Newasa(Ghodegaon)",
      "Newasa(ghodegaon)",
      "Newasa(Ghodegaon) APMC",
    ],
    "Om Chaitanya Multistate Agro Purpose Co-op Society": [
      "Om Chaitanya Multistate Agro Purpose Co-op Society",
      "Om Chaitanya Multistate Agro Purpose Coop Society",
      "Om Chaitanya Multistate Agro Purpose CoOp Society",
      "Om Chaitanya Multistate Agro Purpose CoOp Society APMC",
      "Omchatinya Multi State Agro Purpose Co-Op Society, Dist Ahilyanagar",
    ],
    "Parner": ["Parner", "APMC Parner", "Parner APMC"],
    "Pathardi": ["Pathardi", "APMC Pathardi", "Pathardi APMC"],
    "Prasanna Krushi Market (Parner)": [
      "Prasanna Krushi Market (Parner)",
      "Prasanna Krushi Market, Tal Parnet, Dist Ahilyanagar",
    ],
    "Rahata": ["Rahata", "APMC Rahata", "Rahata APMC"],
    "Rahuri": ["Rahuri", "APMC Rahuri", "Rahuri APMC"],
    "Rahuri (Songaon)": ["Rahuri (Songaon)", "Rahuri(Songaon)", "Rahuri(songaon)"],
    "Rahuri (Vambori)": [
      "Rahuri (Vambori)",
      "Rahuri(Vambori)",
      "Rahuri(vambori)",
      "Rahuri(Vambori) APMC",
    ],
    "Sangamner": ["Sangamner", "APMC Sangamner", "Sangamner APMC"],
    "Shevgaon": ["Shevgaon", "APMC Shevgaon", "Shevgaon APMC"],
    "Shevgaon (Bodhegaon)": [
      "Shevgaon (Bodhegaon)",
      "Shevgaon(Bodhegaon)",
      "Shevgaon(bodhegaon)",
      "Shevgaon(Bodhegaon) APMC",
    ],
    "Shree Sairaj Krushi Market": [
      "Shree Sairaj Krushi Market",
      "Shree Sairaj Krushi Market, Dist Ahilyanagar",
    ],
    "Shrigonda": ["Shrigonda", "APMC Shrigonda", "Shrigonda APMC"],
    "Shrigonda (Gogargaon)": [
      "Shrigonda (Gogargaon)",
      "Shrigonda(Gogargaon)",
      "Shrigonda(gogargaon)",
    ],
    "Shrirampur": ["Shrirampur", "APMC Shrirampur", "Shrirampur APMC"],
    "Shrirampur (Belapur)": [
      "Shrirampur (Belapur)",
      "Shrirampur(Belapur)",
      "Shrirampur(belapur)",
      "Shrirampur(Belapur) APMC",
    ],
  },
  "Akola": {
    "Akola": ["Akola", "APMC Akola", "Akola APMC"],
    "Akola (Borgaon Manju)": ["Akola (Borgaon Manju)", "Akola(Borgaon Manju)"],
    "Akot": ["Akot", "APMC Akot", "Akot APMC"],
    "Balapur": ["Balapur", "APMC Balapur", "Balapur APMC"],
    "Barshi Takli": ["Barshi Takli", "APMC Barshi Takli", "Barshi Takli APMC"],
    "Late Vasantraoji Dandale Khajgi Krushi Bazar (Balapur)": [
      "Late Vasantraoji Dandale Khajgi Krushi Bazar (Balapur)",
      "Late Vasantraoji Dandale Khajgi Krushi Bazar, Tal Balapur, Dist Akola",
    ],
    "Murtizapur": ["Murtizapur", "APMC Murtizapur", "Murtizapur APMC"],
    "Patur": ["Patur", "APMC Patur", "Patur APMC"],
    "Shri Gajanan Maharaj Khajgi Krushi Utpanna Bazar": [
      "Shri Gajanan Maharaj Khajgi Krushi Utpanna Bazar",
      "Shri Gajanan Maharaj Khajagi Krushi Utpanna Bazar APMC",
    ],
    "Telhara": ["Telhara", "APMC Telhara", "Telhara APMC"],
  },
  "Amravati": {
    "Achalpur": ["Achalpur", "APMC Achalpur", "Achalpur APMC"],
    "Amravati": [
      "Amravati",
      "APMC Amravati",
      "Amravati APMC",
      "Amarawati",
      "APMC Amarawati",
      "Amarawati APMC",
    ],
    "Amravati (Fruit & Veg. Market)": [
      "Amravati (Fruit & Veg. Market)",
      "Amrawati(Frui & Veg. Market)",
      "Amrawati (Frui & Veg. Market)",
      "Amrawati(frui & Veg. Market)",
    ],
    "Anjangaon Surji": [
      "Anjangaon Surji",
      "Anajngaon",
      "APMC Anajngaon",
      "Anajngaon Surji",
    ],
    "Chandur Bazar": [
      "Chandur Bazar",
      "APMC Chandur Bazar",
      "Chandur Bajar",
    ],
    "Chandur Railway": [
      "Chandur Railway",
      "APMC Chandur Railway",
      "Chandur Railway APMC",
    ],
    "Daryapur": ["Daryapur", "APMC Daryapur", "Daryapur APMC"],
    "Dhamangaon Railway": [
      "Dhamangaon Railway",
      "Dhamngaon-Railway",
      "Dhamngaon-railway",
      "APMC Dhamngaon-Railway",
    ],
    "Dharni": ["Dharni", "APMC Dharni", "Dharni APMC"],
    "Morshi": ["Morshi", "APMC Morshi", "Morshi APMC"],
    "Nandgaon Khandeshwar": [
      "Nandgaon Khandeshwar",
      "APMC Nandgaon Khandeshwar",
    ],
    "Shetkari Krushi Utpanna Bazar (Roshankheda)": [
      "Shetkari Krushi Utpanna Bazar (Roshankheda)",
      "Shetkari Khushi Bazar",
      "Shetkari Krushi Utapanna Bazar Roshankheda Tal Varud Dist Amravati",
    ],
    "Tiwsa": ["Tiwsa", "Tiwasa"],
    "Warud": ["Warud", "Varud", "APMC Varud", "Varud APMC"],
    "Warud (Rajura Bazar)": ["Warud (Rajura Bazar)", "Varud(Rajura Bazar)"],
  },
  "Beed": {
    "Ambajogai": [
      "Ambajogai",
      "Ambejogai",
      "APMC Ambejogai",
      "Ambejogai APMC",
      "Ambejaogai",
      "Ambejaogai APMC",
    ],
    "Beed": ["Beed", "APMC Beed", "Beed APMC"],
    "Gevrai": ["Gevrai", "APMC Gevrai", "Gevrai APMC", "Georai"],
    "Kada": ["Kada", "APMC Kada", "Kada APMC"],
    "Kada (Ashti)": ["Kada (Ashti)", "Kada(Ashti)", "Kada(Ashti) APMC"],
    "Kaij": ["Kaij", "APMC Kaij", "Kaij APMC"],
    "Kille Dharur": [
      "Kille Dharur",
      "APMC Kille Dharur",
      "Kille Dharur APMC",
      "Dharur",
    ],
    "Majalgaon": ["Majalgaon", "APMC Majalgaon", "Majalgaon APMC"],
    "Parli Vaijnath": [
      "Parli Vaijnath",
      "APMC Parli Vaijnath",
      "Parali Vaijyanath",
      "APMC Parali Vaijyanath",
      "Parali Vaijyanath APMC",
    ],
    "Patoda": ["Patoda", "APMC Patoda", "Patoda APMC"],
    "Wadwani": ["Wadwani", "Vadvani", "APMC Vadvani", "Vadvani APMC"],
  },
  "Bhandara": {
    "Bhandara": ["Bhandara", "APMC Bhandara", "Bhandara APMC"],
    "Lakhandur": ["Lakhandur", "APMC Lakhandur", "Lakhandur APMC"],
    "Lakhani": ["Lakhani", "APMC Lakhani", "Lakhani APMC"],
    "Pauni": ["Pauni", "Pavani", "APMC Pavani", "Pavani APMC"],
    "Tumsar": ["Tumsar", "APMC Tumsar", "Tumsar APMC"],
  },
  "Buldhana": {
    "ACF Agro Marketing (Malkapur)": [
      "ACF Agro Marketing (Malkapur)",
      "ACF Agro Marketing",
      "ACF Agro Marketing APMC",
      "Acf Agro Marketing, Malkapur, Dist Buldhana",
    ],
    "BSK Krishi Bazar Pvt. Ltd. (Mehkar)": [
      "BSK Krishi Bazar Pvt. Ltd. (Mehkar)",
      "BSK Krishi Bazar Private Ltd",
      "BSK Krishi Bazar Private Ltd APMC",
      "Bsk Krishi Bazar Private Limited, Mehkar, Dist Buldhana",
    ],
    "Buldhana": ["Buldhana", "APMC Buldhana", "Buldhana APMC"],
    "Buldhana (Dhad)": [
      "Buldhana (Dhad)",
      "Buldhana(Dhad)",
      "Buldhana(Dhad) APMC",
    ],
    "Chikhli": ["Chikhli", "Chikhali", "Chikali", "APMC Chikali", "Chikali APMC"],
    "Deulgaon Raja": [
      "Deulgaon Raja",
      "Deoulgaon Raja",
      "APMC Deoulgaon Raja",
      "Deoulgaon Raja APMC",
    ],
    "Deulgaon Raja Balaji Agro Marketing Pvt. Market": [
      "Deulgaon Raja Balaji Agro Marketing Pvt. Market",
      "Deulgaon Raja Balaji Agro Marketing Private Market",
      "Deulgaon Raja Balaji Agro Marketing Private Market APMC",
      "Deulgaon Raja Balaji Agro Marketing Pvt Market, Deulgaon Raja, Dist Buldhana",
    ],
    "Jalgaon Jamod": [
      "Jalgaon Jamod",
      "Jalgaon(Jamod)",
      "APMC Jalgaon(Jamod)",
      "Jalgaon(Jamod) APMC",
    ],
    "Jalgaon Jamod (Asalgaon)": [
      "Jalgaon Jamod (Asalgaon)",
      "Jalgaon Jamod(Aasalgaon)",
      "Jalgaon Jamod(Aasalgaon) APMC",
    ],
    "Jaykissan Krushi Utpanna Khajgi Bazar (Khamgaon)": [
      "Jaykissan Krushi Utpanna Khajgi Bazar (Khamgaon)",
      "Jaykissan Krushi Uttpan Khajgi Bazar",
      "Jaykissan Krushi Uttpan Khajgi Bazar APMC",
      "Jaykissan Krushi Uttpan Khajgi Bazar, Khamgaon, Dist Buldhana",
    ],
    "Khamgaon": ["Khamgaon", "APMC Khamgaon", "Khamgaon APMC"],
    "Lonar": ["Lonar", "APMC Lonar", "Lonar APMC"],
    "Maharaja Agrasen Pvt. Krushi Utpanna Bazar Samiti": [
      "Maharaja Agrasen Pvt. Krushi Utpanna Bazar Samiti",
      "Maharaja Agresen Private Krushi Utappan Bazar Sama",
      "Maharaja Agresen Private Krushi Utappan Bazar Sama APMC",
      "Maharaja Agresen Pvt Krushi Utappan Bazar Samati, Dist Buldhana",
    ],
    "Malkapur": ["Malkapur", "APMC Malkapur", "Malkapur APMC"],
    "Mehkar": ["Mehkar", "Mehekar", "APMC Mehekar", "Mehekar APMC"],
    "Motala": ["Motala", "APMC Motala", "Motala APMC"],
    "Nandura": ["Nandura", "APMC Nandura", "Nandura APMC"],
    "Sangrampur": ["Sangrampur", "APMC Sangrampur"],
    "Sangrampur (Varvat Bakal)": [
      "Sangrampur (Varvat Bakal)",
      "Sangrampur(Varvatbakal)",
      "Sangrampur (Varvatbakal)",
    ],
    "Shegaon": ["Shegaon", "APMC Shegaon", "Shegaon APMC"],
    "Sindkhed Raja": [
      "Sindkhed Raja",
      "APMC Sindkhed Raja",
      "Sindkhed Raja APMC",
      "Sindkhed raja",
    ],
  },
  "Chandrapur": {
    "Bhadravati": ["Bhadravati", "Bhadrawati", "APMC Bhadrawati", "Bhadrawati APMC"],
    "Brahmapuri": ["Brahmapuri", "Brahmpuri", "APMC Brahmpuri", "Brahmpuri APMC"],
    "Chandrapur": ["Chandrapur", "APMC Chandrapur", "Chandrapur APMC"],
    "Chandrapur (Ganjwad)": [
      "Chandrapur (Ganjwad)",
      "Chandrapur(Ganjwad)",
      "Chandrapur(ganjwad)",
      "Chandrapur(Ganjwad) APMC",
    ],
    "Chimur": ["Chimur", "APMC Chimur", "Chimur APMC"],
    "Gondpipri": ["Gondpipri", "Gondpimpri", "APMC Gondpimpri", "Gondpimpri APMC"],
    "Korpana": ["Korpana", "APMC Korpana", "Korpana APMC"],
    "Mul": ["Mul", "APMC Mul", "Mul APMC"],
    "Nagbhid": ["Nagbhid", "APMC Nagbhid", "Nagbhid APMC"],
    "Pombhurna": [
      "Pombhurna",
      "APMC Pombhurna",
      "Pombhurni",
      "Pombhurni APMC",
    ],
    "Rajura": ["Rajura", "APMC Rajura", "Rajura APMC"],
    "Sawali": ["Sawali", "Savali", "APMC Savali", "Savali APMC"],
    "Sindewahi": ["Sindewahi", "Sindevahi", "APMC Sindevahi", "Sindevahi APMC"],
    "Warora": ["Warora", "Varora", "APMC Varora", "Varora APMC"],
  },
  "Chhatrapati Sambhajinagar": {
    "Chhatrapati Sambhajinagar": [
      "Chhatrapati Sambhajinagar",
      "APMC Chhatrapati Sambhajinagar",
      "Chattrapati Sambhajinagar",
      "APMC Chattrapati Sambhajinagar",
      "Chattrapati Sambhajinagar APMC",
      "Aurangabad",
    ],
    "Gangapur": ["Gangapur", "APMC Gangapur", "Gangapur APMC"],
    "Kannad": ["Kannad", "APMC Kannad", "Kannad APMC"],
    "Khultabad": ["Khultabad", "APMC Khultabad"],
    "Lasur Station": ["Lasur Station", "APMC Lasur Station"],
    "Maharashtra Agriculture Farm Produce Pvt. Market (Sillod)": [
      "Maharashtra Agriculture Farm Produce Pvt. Market (Sillod)",
      "Maharashtra Agriculture Farm Produce Pvt Market Yard, Tal Sillod, Dist Chattrapati Sambhajinagar",
    ],
    "Paithan": ["Paithan", "APMC Paithan"],
    "Phulambri": ["Phulambri", "Fulmbri", "APMC Fulmbri"],
    "Sillod": ["Sillod", "APMC Sillod"],
    "Sillod (Bharadi)": ["Sillod (Bharadi)", "Sillod(Bharadi)"],
    "Soygaon": ["Soygaon"],
    "Vaijapur": ["Vaijapur", "Vaijpur", "APMC Vaijpur"],
  },
  "Dharashiv": {
    "Bhoom": ["Bhoom", "APMC Bhoom", "Bhoom APMC"],
    "Dharashiv": ["Dharashiv", "APMC Dharashiv", "Dharashiv APMC", "Osmanabad"],
    "Kalamb (Dharashiv)": [
      "Kalamb (Dharashiv)",
      "APMC Kalamb (Dharashiv)",
      "Kalamb (Dharashiv) APMC",
    ],
    "Lohara": ["Lohara"],
    "Murum": ["Murum", "APMC Murum", "Murum APMC"],
    "Paranda": ["Paranda", "APMC Paranda", "Paranda APMC"],
    "Tuljapur": ["Tuljapur", "APMC Tuljapur", "Tuljapur APMC"],
    "Umarga": [
      "Umarga",
      "APMC Umarga",
      "Umarga APMC",
      "Agriculture Produce Market Committee Umarga",
    ],
    "Washi (Dharashiv)": [
      "Washi (Dharashiv)",
      "APMC Washi (Dharashiv)",
      "Washi (Dharashiv) APMC",
    ],
  },
  "Dhule": {
    "Dhule": ["Dhule", "APMC Dhule", "Dhule APMC"],
    "Dondaicha": ["Dondaicha", "APMC Dondaicha", "Dondaicha APMC"],
    "Dondaicha (Sindhkheda)": [
      "Dondaicha (Sindhkheda)",
      "Dondaicha(Sindhkheda)",
      "Dondaicha(sindhkheda)",
      "Dondaicha (Sindhkheda) APMC",
      "Dondaicha(Sindhkheda) APMC",
    ],
    "Janata Agri Market (DLS Agro Infrastructure)": [
      "Janata Agri Market (DLS Agro Infrastructure)",
      "Janata Agri Market (DLS Agro Infrastructure Pvt Ltd), Dist Dhule",
    ],
    "Keshranand Cotex Pvt. Agro (Dondaicha)": [
      "Keshranand Cotex Pvt. Agro (Dondaicha)",
      "Keshranand Cotex",
      "Keshranand Cotex APMC",
      "Keshranand Cottex Pvt Agro, Dondicha, Dist Dhule",
    ],
    "Pratap Nana Mahale Khajgi Bazar Samiti": [
      "Pratap Nana Mahale Khajgi Bazar Samiti",
      "Pratap Nana Mahale Khajgi Bajar Samiti",
      "Pratap Nana Mahale Khajgi Krushi Uttpana Bazar, Samati-Dhule",
    ],
    "Sakri": ["Sakri", "APMC Sakri", "Sakri APMC"],
    "Shirpur": ["Shirpur", "APMC Shirpur", "Shirpur APMC"],
  },
  "Gadchiroli": {
    "Aheri": ["Aheri", "APMC Aheri", "Aheri APMC"],
    "Armori": ["Armori", "APMC Armori", "Armori APMC"],
    "Armori (Desaiganj)": [
      "Armori (Desaiganj)",
      "Armori(Desaiganj)",
      "Armori(Desaiganj) APMC",
    ],
    "Chamorshi": ["Chamorshi", "APMC Chamorshi", "Chamorshi APMC"],
    "Gadchiroli": [
      "Gadchiroli",
      "APMC Gadchiroli",
      "Gadchiroli APMC",
      "Gandchiroli",
      "Gandchiroli APMC",
    ],
    "Sironcha": ["Sironcha", "APMC Sironcha"],
  },
  "Gondia": {
    "Amgaon": ["Amgaon", "APMC Amgaon", "Amgaon APMC", "Aamgaon"],
    "Arjuni Morgaon": ["Arjuni Morgaon", "Arjuni morgaon", "Arjuni", "Arjuni APMC"],
    "Deori": ["Deori", "Devri", "Devari", "Devri APMC"],
    "Gondia": ["Gondia", "Gondiya", "APMC Gondiya", "Gondiya APMC"],
    "Goregaon": ["Goregaon", "APMC Goregaon", "Goregaon APMC"],
    "Sadak Arjuni": ["Sadak Arjuni", "Sadak arjuni"],
    "Tiroda": ["Tiroda", "APMC Tiroda", "Tiroda APMC"],
  },
  "Hingoli": {
    "Akhada Balapur": [
      "Akhada Balapur",
      "Akhadabalapur",
      "APMC Akhadabalapur",
      "Akhadabalapur APMC",
    ],
    "Basmat": ["Basmat", "APMC Basmat", "Basmat APMC"],
    "Basmat (Kurunda)": ["Basmat (Kurunda)", "Basmat(Kurunda)"],
    "Gajanan Krushi Utpanna Bazar (Basmat)": [
      "Gajanan Krushi Utpanna Bazar (Basmat)",
      "Gajanan Krushi Utpanna Bazar (India) Pvt Ltd",
      "Gajanan Krushi Utpanna Bazar (India) Pvt Ltd APMC",
      "Gajanan Krushi Utpanna Bazar (India) Pvt Ltd, Basmat, Dist Hingoli",
    ],
    "Hingoli": ["Hingoli", "APMC Hingoli", "Hingoli APMC"],
    "Hingoli (Kanegaon Naka)": [
      "Hingoli (Kanegaon Naka)",
      "Hingoli(Kanegoan Naka)",
      "Hingoli (Kanegoan Naka)",
      "Hingoli(kanegoan Naka)",
      "Hingoli(Kanegoan Naka) APMC",
    ],
    "Jawala Bazar": [
      "Jawala Bazar",
      "Jawala-Bajar",
      "APMC Jawala-Bajar",
      "Jawala-Bajar APMC",
    ],
    "Kalamnuri": ["Kalamnuri", "APMC Kalamnuri", "Kalamnuri APMC"],
    "Marathwada Shetkari Khajgi Bazar Parisar (Basmat)": [
      "Marathwada Shetkari Khajgi Bazar Parisar (Basmat)",
      "Marathawada Shetkari Khajgi Bazar Parisar",
      "Marathawada Shetkari Khajgi Bazar Parisar APMC",
      "Marathawada Shetkari Khajgi Bazar Parisar, Vasmat, Dist Hingoli",
    ],
    "Sant Namdev Krushi Bazar (Sengaon)": [
      "Sant Namdev Krushi Bazar (Sengaon)",
      "Sant Namdev Krushi Bazar, APMC",
      "Sant Namdev Krushi Bazar, Tal Sengaon Dist Hingoli",
    ],
    "Sengaon": ["Sengaon", "Sengoan", "APMC Sengoan", "Sengoan APMC"],
  },
  "Jalgaon": {
    "Amalner": ["Amalner", "APMC Amalner", "Amalner APMC"],
    "Bhusawal": ["Bhusawal", "Bhusaval", "APMC Bhusaval", "Bhusaval APMC"],
    "Bodwad": ["Bodwad"],
    "Chalisgaon": ["Chalisgaon", "APMC Chalisgaon", "Chalisgaon APMC"],
    "Chopda": ["Chopda", "APMC Chopda", "Chopada", "APMC CHOPADA", "Chopada APMC"],
    "Dharangaon": ["Dharangaon", "APMC Dharangaon", "Dharangaon APMC"],
    "Gopal Krishna Agro Product Pvt. Ltd. (Jamner)": [
      "Gopal Krishna Agro Product Pvt. Ltd. (Jamner)",
      "Gopal Krishna Agro Product Pvt Ltd, Tal Jamner, Dist Jalgaon",
    ],
    "Govardhan Farm Produce Market Pvt. Ltd. (Chopda)": [
      "Govardhan Farm Produce Market Pvt. Ltd. (Chopda)",
      "Govardhan Farm Produce Market Pvt Ltd Tal Chopda Dist Jalgaon",
    ],
    "Jalgaon": ["Jalgaon", "APMC Jalgaon", "Jalgaon APMC"],
    "Jalgaon (Masawat)": [
      "Jalgaon (Masawat)",
      "Jalgaon(Masawat)",
      "Jalgaon(masawat)",
      "Jalgaon(Masawat) APMC",
    ],
    "Jamner": ["Jamner", "APMC Jamner", "Jamner APMC"],
    "Jamner (Neri)": ["Jamner (Neri)", "Jamner(Neri)"],
    "Pachora": ["Pachora", "APMC Pachora", "APMC PACHORA", "Pachora APMC"],
    "Pachora (Bhadgaon)": ["Pachora (Bhadgaon)", "Pachora(Bhadgaon)", "PACHORA(BHADGAON)"],
    "Parola": ["Parola", "APMC Parola", "Parola APMC"],
    "Raver": ["Raver", "APMC Raver", "Raver APMC"],
    "Raver (Sauda)": ["Raver (Sauda)", "Raver(Sauda)"],
    "Yashika Agro Marketing (Bhusawal)": [
      "Yashika Agro Marketing (Bhusawal)",
      "Yashika Agro Marketing, Tal Bhusawal, Jalgaon",
    ],
    "Yawal": ["Yawal", "APMC Yawal", "Yawal APMC"],
  },
  "Jalna": {
    "Ambad (Vadigodri)": [
      "Ambad (Vadigodri)",
      "APMC Ambad (Vadigodri)",
      "Ambad (Vadigodri) APMC",
    ],
    "Ashti (Jalna)": [
      "Ashti (Jalna)",
      "Ashti(Jalna)",
      "APMC Ashti(Jalna)",
    ],
    "Badnapur": [
      "Badnapur",
      "Badnapur APMC",
      "Jalna (Badnapur)",
      "Jalna(Badnapur)",
      "Jalna(Badnapur) APMC",
    ],
    "Bhokardan": [
      "Bhokardan",
      "APMC BHOKARDAN",
      "BHOKARDAN APMC",
      "Bhokardan APMC",
    ],
    "Bhokardan (Pimpalgaon Renu)": [
      "Bhokardan (Pimpalgaon Renu)",
      "Bhokardan(Pimpalgaon Renu)",
      "Bhokardan(Pimpalgaon Renu) APMC",
    ],
    "Ghansawangi": [
      "Ghansawangi",
      "APMC Ghansawangi",
      "Ghansawangi APMC",
      "Ghansawangi (kumbhar)",
    ],
    "Jafrabad": ["Jafrabad", "APMC Jafrabad", "Jafrabad APMC"],
    "Jalna": ["Jalna", "Jalana", "APMC Jalana", "Jalana APMC"],
    "Mantha": ["Mantha", "APMC Mantha", "Mantha APMC"],
    "Partur": ["Partur", "APMC Partur", "Partur APMC"],
  },
  "Kolhapur": {
    "Gadhinglaj": ["Gadhinglaj", "APMC Gadhinglaj"],
    "Jaysingpur": ["Jaysingpur", "APMC Jaysingpur"],
    "Kolhapur": ["Kolhapur", "APMC Kolhapur", "Kolhapur APMC"],
    "Kolhapur (Laxmipuri)": [
      "Kolhapur (Laxmipuri)",
      "Kolhapur(Laxmipuri)",
      "Kolhapur(Laxmipuri) APMC",
    ],
    "Kolhapur (Malkapur)": ["Kolhapur (Malkapur)", "Kolhapur(Malkapur)"],
    "Vadgaonpeth": ["Vadgaonpeth", "APMC Vadgaonpeth", "Vadgaonpeth APMC"],
  },
  "Latur": {
    "Ahmedpur": ["Ahmedpur", "APMC Ahmedpur", "Ahmedpur APMC"],
    "Aurad Shahajani": [
      "Aurad Shahajani",
      "APMC Aurad Shahajani",
      "Aurad Shahajani APMC",
      "Aurad shahajani",
    ],
    "Ausa": ["Ausa", "APMC Ausa", "Ausa APMC"],
    "Chakur": ["Chakur", "APMC Chakur", "Chakur APMC"],
    "Deoni": ["Deoni", "Devani", "APMC Devani", "Devani APMC"],
    "Jalkot": ["Jalkot", "APMC Jalkot", "Jalkot APMC"],
    "Latur": ["Latur", "APMC Latur", "Latur APMC"],
    "Latur (Murud)": ["Latur (Murud)", "Latur(Murud)", "Latur(Murud) APMC"],
    "Nilanga": ["Nilanga", "APMC Nilanga", "Nilanga APMC"],
    "Rangrao Patil Krushi Utpanna Khajgi Bazar (Udgir)": [
      "Rangrao Patil Krushi Utpanna Khajgi Bazar (Udgir)",
      "Rangrao Patil Krushi Utpanna Khajgi Bazar",
      "Rangrao Patil Krushi Utpanna Khajgi Bazar APMC",
      "Rangrao Patil Krushi Utpanna Khajgi Bazar (Llp), Udgir, Dist Latur",
    ],
    "Renapur": ["Renapur"],
    "Shirur Anantpal": ["Shirur Anantpal", "Shirur anantpal"],
    "Udgir": ["Udgir", "APMC Udgir", "Udgir APMC"],
  },
  "Mumbai City": {
    "Mumbai": ["Mumbai", "APMC Mumbai", "Mumbai APMC"],
    "Mumbai (Fruit Market)": [
      "Mumbai (Fruit Market)",
      "Mumbai- Fruit Market",
      "Mumbai - Fruit Market",
    ],
    "Mumbai (Onion & Potato Market)": [
      "Mumbai (Onion & Potato Market)",
      "Mumbai-Onion & Potato Market",
      "Mumbai - Onion & Potato Market",
    ],
    "Vashi (New Mumbai)": ["Vashi (New Mumbai)", "Vashi New Mumbai"],
  },
  "Nagpur": {
    "Bhiwapur": ["Bhiwapur", "APMC Bhiwapur"],
    "Hingna": ["Hingna", "APMC Hingna"],
    "Kalmeshwar": ["Kalmeshwar", "APMC Kalmeshwar"],
    "Kamptee": ["Kamptee", "Kamthi", "APMC Kamthi"],
    "Katol": ["Katol", "APMC Katol"],
    "M/S Kalpana Agri Commodities Marketing": [
      "M/S Kalpana Agri Commodities Marketing",
      "M/S Kalpana Agri Commodities Marketing, Nagpur",
    ],
    "Mandhal": ["Mandhal", "APMC Mandhal"],
    "Mauda": ["Mauda", "APMC Mauda"],
    "Nagpur": ["Nagpur", "APMC Nagpur"],
    "Nagpur (Mahatma Phule Market)": [
      "Nagpur (Mahatma Phule Market)",
      "Nagpur(Mahatma Phule Market)",
    ],
    "Narkhed": ["Narkhed", "APMC Narkhed"],
    "Parseoni": ["Parseoni", "Parshiwani", "APMC Parshiwani"],
    "Ramtek": ["Ramtek", "APMC Ramtek"],
    "Saoner": ["Saoner", "Savner", "APMC Savner"],
    "Umred": ["Umred", "Umared", "APMC Umared"],
  },
  "Nanded": {
    "Bhokar": ["Bhokar", "APMC Bhokar", "Bhokar APMC"],
    "Biloli": ["Biloli"],
    "Deglur": ["Deglur", "APMC Deglur"],
    "Dharmabad": ["Dharmabad", "APMC Dharmabad", "Dharmabad APMC"],
    "Hadgaon": ["Hadgaon", "APMC Hadgaon", "Hadgaon APMC"],
    "Hadgaon (Tamsa)": [
      "Hadgaon (Tamsa)",
      "Hadgaon(Tamsa)",
      "Hadgaon(Tamsa) APMC",
    ],
    "Hanegaon": ["Hanegaon"],
    "Himayatnagar": [
      "Himayatnagar",
      "APMC Himayatnagar",
      "Himayatnagar APMC",
      "Himalyatnagar",
      "Himalyatnagar APMC",
    ],
    "Islapur": ["Islapur"],
    "Kandhar": ["Kandhar", "APMC Kandhar", "Kandhar APMC"],
    "Kinwat": ["Kinwat", "APMC Kinwat", "Kinwat APMC"],
    "Kundalwadi": ["Kundalwadi"],
    "Kuntur": ["Kuntur", "Naigaon (Kuntur)", "Naigaon(Kuntur)"],
    "Loha": ["Loha", "APMC Loha", "Loha APMC"],
    "Mahur": ["Mahur"],
    "Mudkhed": ["Mudkhed", "APMC Mudkhed", "Mudkhed APMC"],
    "Mukhed": ["Mukhed", "APMC Mukhed", "Mukhed APMC"],
    "Mukhed (Mukkambad)": [
      "Mukhed (Mukkambad)",
      "Mukhed(Mukkambad)",
      "Mukhed(Mukkambad) APMC",
    ],
    "Naigaon": ["Naigaon", "APMC Naigaon", "Naigaon APMC"],
    "Nanded": ["Nanded", "APMC Nanded", "Nanded APMC"],
    "Shetkari Khajgi Bazar Parisar (Bhokar)": [
      "Shetkari Khajgi Bazar Parisar (Bhokar)",
      "Shetkari Khajgi Bajar",
      "Shetkari Khajgi Bajar APMC",
      "Shetkari Khajgi Bajar Parisar, Tal Bhokar, Dist Nanded",
    ],
    "Umari": ["Umari", "Umari APMC"],
  },
  "Nandurbar": {
    "Akkalkuwa": ["Akkalkuwa", "APMC Akkalkuwa", "Akkalkuwa APMC"],
    "Dhadgaon": ["Dhadgaon", "APMC Dhadgaon", "Dhadgaon APMC"],
    "Nandurbar": ["Nandurbar", "APMC Nandurbar", "Nandurbar APMC"],
    "Navapur": ["Navapur", "APMC Navapur", "Navapur APMC"],
    "Shahada": ["Shahada", "APMC Shahada", "Shahada APMC"],
    "Taloda": ["Taloda", "APMC Taloda", "Taloda APMC"],
  },
  "Nashik": {
    "Chandwad": ["Chandwad", "Chandvad", "APMC Chandwad"],
    "Deola": ["Deola", "Devala", "APMC Devala"],
    "Dindori": ["Dindori", "APMC Dindori"],
    "Dindori (Vani)": ["Dindori (Vani)", "Dindori(Vani)", "Dindori(vani)"],
    "Ghoti": ["Ghoti", "APMC Ghoti"],
    "Kalwan": ["Kalwan", "Kalvan", "APMC Kalvan"],
    "Lasalgaon": ["Lasalgaon", "APMC Lasalgaon"],
    "Lasalgaon (Niphad)": ["Lasalgaon (Niphad)", "Lasalgaon(Niphad)", "Lasalgaon(niphad)"],
    "Lasalgaon (Vinchur)": ["Lasalgaon (Vinchur)", "Lasalgaon(Vinchur)", "Lasalgaon(vinchur)"],
    "Malegaon": ["Malegaon", "APMC Malegaon", "Malegaon(Nashik)"],
    "Malharshree Khajgi Krushi Utpanna Bazar (Malegaon)": [
      "Malharshree Khajgi Krushi Utpanna Bazar (Malegaon)",
      "Malharshree Farmers Producer Co Ltd",
      "Malharshree Khajgi Krushi Utpann Bajar, Chandanpuri Tal Malegaon, Nashik",
    ],
    "Mankamneshwar Farmer Producer Co. Ltd.": [
      "Mankamneshwar Farmer Producer Co. Ltd.",
      "Mankamneshwar Farmar Producer Coltd Sanchalit Mank",
      "Mankamneshwar Farmar Producer CoLtd Sanchalit Mank",
    ],
    "Manmad": ["Manmad", "APMC Manmad"],
    "Nampur": ["Nampur", "APMC Nampur"],
    "Nandgaon": ["Nandgaon", "APMC Nandgaon"],
    "Nashik": ["Nashik", "Nasik", "APMC Nasik"],
    "Nashik (Devlali)": ["Nashik (Devlali)", "Nashik(Devlali)"],
    "Perfect Krishi Market Yard Pvt. Ltd. (Nashik)": [
      "Perfect Krishi Market Yard Pvt. Ltd. (Nashik)",
      "Perfect Krishi Market Yard Pvt Ltd, Dist Nashik",
      "Perfect Krishi Market Yard Pvt Ltd",
    ],
    "Pimpalgaon Baswant": [
      "Pimpalgaon Baswant",
      "APMC Pimpalgaon Baswant",
      "Pimpalgaon",
      "Pimpalgaon basawant",
    ],
    "Pimpalgaon Baswant (Saykheda)": [
      "Pimpalgaon Baswant (Saykheda)",
      "Pimpalgaon Baswant(Saykheda)",
      "Pimpalgaon Baswant(saykheda)",
    ],
    "Premium Krushi Utpanna Bazar": [
      "Premium Krushi Utpanna Bazar",
      "Premium Krushi Utpanna Bazar, Nashik",
    ],
    "Satana": ["Satana", "APMC Satana"],
    "Shivsiddha Govind Producer Co. Ltd. (Kalwan)": [
      "Shivsiddha Govind Producer Co. Ltd. (Kalwan)",
      "Shivsiddha Govind Producer Company Limited Sanchal",
      "Shivsiddha Govind Producer Company Ltd Sanchalit Khajgi Krushi Utpann Bajar Samati-Abhona-Kalwan",
    ],
    "Shree Rameshwar Krushi Market (Deola)": [
      "Shree Rameshwar Krushi Market (Deola)",
      "Shree Rameshwar Krushi Market",
      "Shri Rameshwar Krushi Market, M.Nagar, Tal Deola, Dist Nashik",
    ],
    "Sinnar": ["Sinnar", "Sinner", "APMC Sinner"],
    "Surgana": ["Surgana", "Suragana"],
    "Umrane": ["Umrane", "APMC Umrane"],
    "Yeola": ["Yeola", "APMC Yeola"],
  },
  "Palghar": {
    "Dahanu": ["Dahanu"],
    "Palghar": ["Palghar", "APMC Palghar", "Palghar APMC", "Palghar(Bevur)"],
    "Vasai": ["Vasai", "APMC VASAI", "APMC  VASAI", "Vasai APMC"],
  },
  "Parbhani": {
    "Bori": ["Bori"],
    "Gangakhed": ["Gangakhed", "APMC Gangakhed", "Gangakhed APMC"],
    "Hari Har Khajgi Bazar Parisar (Gangakhed)": [
      "Hari Har Khajgi Bazar Parisar (Gangakhed)",
      "Hari Har Khajagi Bazar Parisar",
      "Hari Har Khajagi Bazar Parisar, Gangakhed, Dist Parbhani",
    ],
    "Jintur": ["Jintur", "APMC Jintur", "Jintur APMC"],
    "Manwat": ["Manwat", "APMC Manwat", "Manwat APMC"],
    "Palam": ["Palam", "APMC Palam", "Palam APMC"],
    "Parbhani": ["Parbhani", "APMC Parbhani", "Parbhani APMC"],
    "Pathari": ["Pathari", "APMC Pathari", "Pathari APMC"],
    "Purna": ["Purna", "APMC Purna", "Purna APMC"],
    "Selu": ["Selu", "APMC Sailu", "Sailu", "Sailu APMC"],
    "Shree Salasar Krushi Bazar": [
      "Shree Salasar Krushi Bazar",
      "Shree Salasar Krushi Bazar, Dist Parbhani",
    ],
    "Sonpeth": ["Sonpeth", "APMC Sonpeth", "Sonpeth APMC"],
    "Tadkalas": ["Tadkalas", "APMC Tadkalas", "Tadkalas APMC"],
  },
  "Pune": {
    "Baramati": ["Baramati", "APMC Baramati"],
    "Bhor": ["Bhor"],
    "Daund": ["Daund", "Dound", "APMC Dound"],
    "Indapur": ["Indapur", "APMC Indapur"],
    "Indapur (Bhigwan)": ["Indapur (Bhigwan)", "Indapur(Bhigwan)"],
    "Indapur (Nimgaon Ketki)": [
      "Indapur (Nimgaon Ketki)",
      "Indapur(Nimgaon Ketki)",
      "Indapur(nimgaon Ketki)",
    ],
    "Junnar": ["Junnar", "APMC Junnar"],
    "Junnar (Alephata)": ["Junnar (Alephata)", "Junnar(Alephata)", "Junnar(alephata)"],
    "Junnar (Bhalhe)": ["Junnar (Bhalhe)", "Junnar(Bhlhe)", "Junnar (Bhlhe)"],
    "Junnar (Narayangaon)": [
      "Junnar (Narayangaon)",
      "Junnar(Narayangaon)",
      "Junnar(narayangaon)",
    ],
    "Junnar (Otur)": ["Junnar (Otur)", "Junnar(Otur)", "Junnar(otur)"],
    "Khed": ["Khed", "APMC Khed"],
    "Khed (Chakan)": ["Khed (Chakan)", "Khed(Chakan)", "Khed(chakan)"],
    "Manchar": ["Manchar", "APMC Manchar"],
    "Mulshi": ["Mulshi"],
    "Nira": ["Nira"],
    "Nira (Saswad)": ["Nira (Saswad)", "Nira(Saswad)", "Nira(saswad)"],
    "Pune": ["Pune", "APMC Pune"],
    "Pune (Khadki)": ["Pune (Khadki)", "Pune(Khadiki)", "Pune (Khadiki)", "Pune(khadiki)"],
    "Pune (Manjari)": ["Pune (Manjari)", "Pune(Manjri)", "Pune (Manjri)", "Pune(manjri)"],
    "Pune (Moshi)": ["Pune (Moshi)", "Pune(Moshi)", "Pune(moshi)"],
    "Pune (Pimpri)": ["Pune (Pimpri)", "Pune(Pimpri)", "Pune(pimpri)"],
    "Shirur": ["Shirur", "APMC Shirur"],
    "Talegaon Dabhade": ["Talegaon Dabhade"],
  },
  "Raigad": {
    "Alibag": ["Alibag", "Alibagh", "APMC Alibagh", "Alibagh APMC"],
    "Karjat (Raigad)": [
      "Karjat (Raigad)",
      "Karjat(Raigad)",
      "Karjat(raigad)",
      "APMC Karjat(Raigad)",
      "Karjat(Raigad) APMC",
    ],
    "Khalapur (Shil-Phata)": [
      "Khalapur (Shil-Phata)",
      "Khalapur(Shil-Phata)",
    ],
    "Mahad": ["Mahad", "Mahad APMC"],
    "Mangaon": ["Mangaon", "APMC Mangaon", "Mangaon APMC", "Mangaon(Bhadav)"],
    "Murud": ["Murud", "APMC Murud", "Murud APMC"],
    "Panvel": ["Panvel", "APMC Panvel", "Panvel APMC"],
    "Pen": ["Pen", "APMC Pen", "Pen APMC"],
    "Roha": ["Roha", "APMC Roha", "Roha APMC"],
  },
  "Ratnagiri": {
    "Ratnagiri (Nachane)": [
      "Ratnagiri (Nachane)",
      "APMC Ratnagiri (Nachane)",
      "Ratnagiri (Nachane) APMC",
    ],
  },
  "Sangli": {
    "Atpadi": ["Atpadi", "Aatpadi", "APMC Aatpadi", "Aatpadi APMC"],
    "Islampur": ["Islampur", "APMC Islampur", "Islampur APMC"],
    "Palus": ["Palus", "APMC Palus", "Palus APMC"],
    "Sangli": ["Sangli", "APMC Sangli", "Sangli APMC"],
    "Sangli (Miraj)": ["Sangli (Miraj)", "Sangli(Miraj)", "Sangli(Miraj) APMC"],
    "Sangli (Phale, Bhajipala Market)": [
      "Sangli (Phale, Bhajipala Market)",
      "Sangli(Phale, Bhajipala Market)",
      "Sangli(Phale, Bhajipala Market) APMC",
      "Sangli (Phale, Bhajipura Market)",
      "Sangli(Phale, Bhajipura Market)",
      "Sangli(phale, Bhajipura Market)",
      "Sangli(Phale, Bhajipura Market) APMC",
    ],
    "Shirala": ["Shirala"],
    "Tasgaon": ["Tasgaon", "APMC Tasgaon", "Tasgaon APMC"],
    "Vita": ["Vita", "APMC Vita", "Vita APMC"],
  },
  "Satara": {
    "Dahiwadi": ["Dahiwadi", "Dahivadi"],
    "Jawali": ["Jawali", "Jawali APMC"],
    "Karad": ["Karad", "APMC Karad", "Karad APMC"],
    "Koregaon": ["Koregaon", "Koregaon APMC"],
    "Lonand": ["Lonand", "APMC Lonand", "Lonand APMC"],
    "Patan": ["Patan", "APMC Patan", "Patan APMC"],
    "Phaltan": ["Phaltan", "APMC Phaltan", "Phaltan APMC"],
    "Satara": ["Satara", "APMC Satara", "Satara APMC"],
    "Vaduj": ["Vaduj", "APMC Vaduj", "Vaduj APMC"],
    "Wai": ["Wai", "Vai", "APMC Vai", "Vai APMC"],
  },
  "Sindhudurg": {
    "Sindhudurg (Oros)": ["Sindhudurg (Oros)", "Sindhudurg", "APMC Sindhudurg"],
  },
  "Solapur": {
    "Akkalkot": ["Akkalkot", "Akkalkot APMC"],
    "Akluj": ["Akluj", "APMC Akluj", "Akluj APMC"],
    "Barshi": ["Barshi", "APMC Barshi", "Barshi APMC"],
    "Barshi (Vairag)": [
      "Barshi (Vairag)",
      "Barshi(Vairag)",
      "Barshi(vairag)",
      "Barshi(Vairag) APMC",
    ],
    "Dudhani": ["Dudhani", "APMC Dudhani", "Dudhani APMC"],
    "Karmala": ["Karmala", "APMC Karmala", "Karmala APMC"],
    "Kurduwadi": ["Kurduwadi", "Kurdwadi", "APMC Kurdwadi", "Kurdwadi APMC"],
    "Kurduwadi (Modnimb)": [
      "Kurduwadi (Modnimb)",
      "Kurdwadi (Modnimb)",
      "Kurdwadi(Modnimb)",
      "Kurdwadi(modnimb)",
      "Kurdwadi(Modnimb) APMC",
    ],
    "Laxmi-Sopan Agriculture Produce Marketing Co. Ltd. (Barshi)": [
      "Laxmi-Sopan Agriculture Produce Marketing Co. Ltd. (Barshi)",
      "Laxmi Sopan Agriculture Produce Marketing Co Ltd",
      "Laxmi Sopan Agriculture Produce Marketing Co Ltd APMC",
      "Laxmi-Sopan Agriculture Produce Marketing Co Ltd, Barshi, Dist Solapur",
    ],
    "Mangalwedha": [
      "Mangalwedha",
      "Mangal Wedha",
      "APMC Mangal Wedha",
      "Mangal Wedha APMC",
    ],
    "Mohol": ["Mohol", "APMC Mohol", "Mohol APMC"],
    "Pandharpur": ["Pandharpur", "APMC Pandharpur", "Pandharpur APMC"],
    "Perfect Krishi Market Yard Pvt. Ltd. (Madha)": [
      "Perfect Krishi Market Yard Pvt. Ltd. (Madha)",
      "Perfect Krushi Market Yard, Tal Madha, Dist Solapur",
      "Perfect Krishi Market Yard, Tal Madha, Dist Solapur",
      "Perfect Krishi Market Yard Pvt Ltd APMC",
      "Perfect Krishi Market Yard Pvt Ltd",
    ],
    "Sangola": ["Sangola", "APMC Sangola", "Sangola APMC"],
    "Shri Siddheshwar": [
      "Shri Siddheshwar",
      "SHRI.SIDDHESHWAR APMC",
      "SHRI.SIDDHESHWAR  APMC",
    ],
    "Solapur": ["Solapur", "APMC Solapur", "Solapur APMC"],
  },
  "Thane": {
    "Bhiwandi": ["Bhiwandi", "Bhivandi"],
    "Kalyan": ["Kalyan", "APMC Kalyan", "Kalyan APMC"],
    "Kalyan (Cattle Market)": ["Kalyan (Cattle Market)", "Kalyan(Cattle Market)"],
    "Murbad": ["Murbad", "APMC Murbad", "Murbad APMC"],
    "Shahapur": ["Shahapur", "APMC Shahapur", "Shahapur APMC"],
    "Ulhasnagar": ["Ulhasnagar", "APMC Ulhasnagar", "Ulhasnagar APMC"],
  },
  "Wardha": {
    "Arvi": ["Arvi", "APMC Arvi", "Arvi APMC"],
    "Ashti": ["Ashti", "APMC Ashti", "Ashti APMC", "Ashti (Wardha)"],
    "Ashti (Karanja)": [
      "Ashti (Karanja)",
      "Ashti(Karanja)",
      "Ashti(karanja)",
      "Ashti(Karanja) APMC",
    ],
    "Hinganghat": ["Hinganghat", "APMC Hinganghat", "Hinganghat APMC"],
    "Pulgaon": ["Pulgaon", "APMC Pulgaon", "Pulgaon APMC"],
    "Sai Agro Infratrade Pvt. Agri Market": [
      "Sai Agro Infratrade Pvt. Agri Market",
      "Sai Agro Infratrade Pvt Agri Market, Dist Wardha",
    ],
    "Samudrapur": ["Samudrapur", "APMC Samudrapur", "Samudrapur APMC"],
    "Sindi": ["Sindi", "APMC Sindi", "Sindi APMC"],
    "Sindi (Selu)": [
      "Sindi (Selu)",
      "Sindi(Selu)",
      "Sindi(selu)",
      "Sindi(Selu) APMC",
      "APMC SINDI BRANCH SELOO",
    ],
    "Wardha": ["Wardha", "APMC Wardha", "Wardha APMC"],
  },
  "Washim": {
    "Jai Gajanan Krishi Bazar": ["Jai Gajanan Krishi Bazar"],
    "Karanja": ["Karanja", "APMC Karanja", "Karanja APMC"],
    "Krushna Krishi Bazar": [
      "Krushna Krishi Bazar",
      "Krushna Krishi Bazar APMC",
      "Krushna Krishi Bazar, Washim",
    ],
    "Malegaon (Washim)": [
      "Malegaon (Washim)",
      "Malegaon(Washim)",
      "APMC Malegaon(Washim)",
      "Malegaon(Vashim)",
      "Malegaon(Vashim) APMC",
    ],
    "Mangrulpir": [
      "Mangrulpir",
      "Mangrulpeer",
      "APMC Mangrulpeer",
      "Mangrulpeer APMC",
    ],
    "Manora": ["Manora", "APMC Manora", "Manora APMC"],
    "N.N. Mundhada Agriculture Market Produce": [
      "N.N. Mundhada Agriculture Market Produce",
      "N N Mundhada Agriculture Market Produce",
      "N N Mundhada Agriculture Market Produce APMC",
      "N.N.Mundhada Agriculture Market Produce, Dist Washim",
    ],
    "Ramdev Krushi Bazaar": [
      "Ramdev Krushi Bazaar",
      "Ramdev Krushi Bazaar, Digras road, Manora, Dist Washim",
    ],
    "Risod": ["Risod", "APMC Risod", "Risod APMC"],
    "Vitthal Krushi Utpanna Bazar": [
      "Vitthal Krushi Utpanna Bazar",
      "Vitthal Krushi Utpanna Bazar Pvt Ltd, Washim",
    ],
    "Washim": [
      "Washim",
      "APMC Washim",
      "Washim APMC",
      "Agriculture Produce Market Committee Washim",
    ],
    "Washim (Ansing)": [
      "Washim (Ansing)",
      "Washim(Ansing)",
      "Washim(Ansing) APMC",
      "AGRICALTUR PRODUCE MARKET COMMITEE SUB YARD ANSING",
    ],
  },
  "Yavatmal": {
    "Arni": ["Arni", "Aarni", "APMC Aarni", "Aarni APMC"],
    "Babhulgaon": ["Babhulgaon", "APMC Babhulgaon", "Babhulgaon APMC"],
    "Bori Arab": ["Bori Arab", "APMC APMC Bori Arab"],
    "Cottoncity Agro Foods Pvt. Ltd.": [
      "Cottoncity Agro Foods Pvt. Ltd.",
      "Cottoncity Agro Foods Private Ltd",
      "Cottoncity Agro Foods Pvt Ltd, Dist Yavatmal",
    ],
    "Darwha": ["Darwha", "APMC Darwha"],
    "Digras": ["Digras", "APMC Digras", "Digras APMC"],
    "Ghatanji": ["Ghatanji", "APMC Ghatanji"],
    "Kalamb": ["Kalamb", "APMC Kalamb", "Kalamb APMC", "Kalamb(yeotmal)"],
    "Jagdamba Agrocare Pvt. Ltd. (Pandharkawada)": [
      "Jagdamba Agrocare Pvt. Ltd. (Pandharkawada)",
      "Jagdamba Agrocare",
      "Jagdamba Agrocare Pvt Ltd, Pandharkawada, Dist Yeotmal",
    ],
    "Kisan Market Yard": ["Kisan Market Yard", "KISAN MARKET YARD"],
    "Mahagaon": ["Mahagaon", "APMC Mahagaon"],
    "Mahavira Agricare Pvt. Ltd. (Wani)": [
      "Mahavira Agricare Pvt. Ltd. (Wani)",
      "Mahavira Agricare",
      "Mahavira Agricare Pvt Ltd, Lalguda, Wani, Dist Yevatmal",
    ],
    "Mahesh Krushi Utpanna Bazar (Digras)": [
      "Mahesh Krushi Utpanna Bazar (Digras)",
      "Mahesh Krushi Utpanna Bazar, Digras",
      "Mahesh Krushi Utpanna Bazar, Digras, Dist Yeotmal",
    ],
    "Maregaon": ["Maregaon", "Maregoan"],
    "Ner Parasopant": [
      "Ner Parasopant",
      "APMC Ner Parasopant",
      "Ner Parasopant APMC",
    ],
    "Pandharkawada": [
      "Pandharkawada",
      "Pandhakawada",
      "APMC Pandhakawada",
      "Pandhakawada APMC",
    ],
    "Pusad": ["Pusad", "APMC Pusad", "Pusad APMC"],
    "Ralegaon": ["Ralegaon", "APMC Ralegaon"],
    "Renukadevi Private Market Yard": [
      "Renukadevi Private Market Yard",
      "Renukadevi Private Market Yard, Dist Yavatmal",
    ],
    "Shetkari Krushi Khajgi Bazar (Arni)": [
      "Shetkari Krushi Khajgi Bazar (Arni)",
      "Shekari Krushi Khajgi Bazar, Arni, Dist Yavatmal",
    ],
    "Umarkhed": ["Umarkhed", "APMC Umarkhed", "Umarkhed APMC"],
    "Umarkhed (Danki)": [
      "Umarkhed (Danki)",
      "Umarked(Danki)",
      "Umarked(Danki) APMC",
    ],
    "Wani": ["Wani", "Vani", "APMC Vani", "Vani APMC"],
    "Yavatmal": ["Yavatmal", "Yeotmal", "APMC Yavatmal", "Yavatmal APMC"],
    "Zari Jamni": ["Zari Jamni", "ZariZamini", "APMC ZariZamini"],
  },
};

const MAHARASHTRA_DATAGOV_MARKET_EXACT = {
  "Ahilyanagar": "Ahmednagar",
  "Ambajogai": "Ambejaogai",
  "Amravati": "Amarawati",
  "Amravati (Fruit & Veg. Market)": "Amrawati(Frui & Veg. Market)",
  "Anjangaon Surji": "Anajngaon",
  "Arjuni Morgaon": "Arjuni",
  "Arni": "Aarni",
  "Atpadi": "Aatpadi",
  "Badnapur": "Jalna(Badnapur)",
  "Bhadravati": "Bhadrawati",
  "Bhiwandi": "Bhivandi",
  "Bhusawal": "Bhusaval",
  "Brahmapuri": "Brahmpuri",
  "Chhatrapati Sambhajinagar": "Chattrapati Sambhajinagar",
  "Chikhli": "Chikali",
  "Chopda": "Chopada",
  "Dahiwadi": "Dahivadi",
  "Daund": "Dound",
  "Deola": "Devala",
  "Deoni": "Devani",
  "Deori": "Devri",
  "Deulgaon Raja": "Deoulgaon Raja",
  "Dhamangaon Railway": "Dhamngaon-Railway",
  "Gondia": "Gondiya",
  "Gondpipri": "Gondpimpri",
  "Himayatnagar": "Himalyatnagar",
  "Hingoli (Kanegaon Naka)": "Hingoli(Kanegoan Naka)",
  "Jalgaon Jamod": "Jalgaon(Jamod)",
  "Jalgaon Jamod (Asalgaon)": "Jalgaon Jamod(Aasalgaon)",
  "Jalna": "Jalana",
  "Jawala Bazar": "Jawala-Bajar",
  "Junnar (Bhalhe)": "Junnar(Bhlhe)",
  "Kalwan": "Kalvan",
  "Kamptee": "Kamthi",
  "Karjat": "Karjat(Rashin)",
  "Kurduwadi": "Kurdwadi",
  "Kurduwadi (Modnimb)": "Kurdwadi(Modnimb)",
  "Malegaon (Washim)": "Malegaon(Vashim)",
  "Mangalwedha": "Mangal Wedha",
  "Mangrulpir": "Mangrulpeer",
  "Maregaon": "Maregoan",
  "Mehkar": "Mehekar",
  "Mumbai (Fruit Market)": "Mumbai- Fruit Market",
  "Mumbai (Onion & Potato Market)": "Mumbai-Onion & Potato Market",
  "Nashik": "Nasik",
  "Pandharkawada": "Pandhakawada",
  "Parli Vaijnath": "Parali Vaijyanath",
  "Parseoni": "Parshiwani",
  "Pauni": "Pavani",
  "Phulambri": "Fulmbri",
  "Pimpalgaon Baswant": "Pimpalgaon",
  "Pombhurna": "Pombhurni",
  "Pune (Khadki)": "Pune(Khadiki)",
  "Pune (Manjari)": "Pune(Manjri)",
  "Sangli (Phale, Bhajipala Market)": "Sangli(Phale, Bhajipura Market)",
  "Saoner": "Savner",
  "Sawali": "Savali",
  "Sengaon": "Sengoan",
  "Sindewahi": "Sindevahi",
  "Sinnar": "Sinner",
  "Surgana": "Suragana",
  "Umarkhed (Danki)": "Umarked(Danki)",
  "Umred": "Umared",
  "Vaijapur": "Vaijpur",
  "Vashi (New Mumbai)": "Vashi New Mumbai",
  "Wadwani": "Vadvani",
  "Wai": "Vai",
  "Wani": "Vani",
  "Warora": "Varora",
  "Warud": "Varud",
  "Yavatmal": "Yeotmal",
  "Zari Jamni": "ZariZamini",
};

const stripMhApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const MH_BY_DISTRICT_KEY = new Map();
const MH_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(MAHARASHTRA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeMhKey(a);
      const ks = normalizeMhKey(stripMhApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!MH_OWNER_BY_MARKET_KEY.has(kk)) MH_OWNER_BY_MARKET_KEY.set(kk, new Set());
        MH_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  MH_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredMaharashtraMarket = (rawMarket, canonDist = "") => {
  const k = normalizeMhKey(rawMarket);
  if (!k) return true;
  if (k === "amba") return true; // Bihar Aurangabad (Amba) misfiled under Maharashtra
  if (canonDist && MH_BLANK_PLACEHOLDER_DISTRICTS.has(normalizeMhKey(canonDist))) {
    if (k === normalizeMhKey(canonDist)) return true;
  }
  return false;
};

const canonicalizeMaharashtraMarket = (canonDist, rawMarket) => {
  if (isIgnoredMaharashtraMarket(rawMarket, canonDist)) return "";
  const stripped = stripMhApmc(rawMarket);
  const fullKey = normalizeMhKey(rawMarket);
  const strippedKey = normalizeMhKey(stripped);

  const distEntry = MH_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    MH_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MH_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = MH_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveMaharashtraOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredMaharashtraMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeMhKey(rawMarket);
  const strippedKey = normalizeMhKey(stripMhApmc(rawMarket));
  const owners =
    MH_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MH_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToMaharashtraDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredMaharashtraMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeMhKey(rawMarket);
  const strippedKey = normalizeMhKey(stripMhApmc(rawMarket));
  const distEntry = MH_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    MH_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MH_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getMaharashtraMarketsForDistrict = (canonDist) => {
  const distEntry = MH_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getMaharashtraMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeMaharashtraMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = MH_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getMaharashtraQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeMaharashtraMarket(canonDist, rawMarket) : "";
  const extraDist = MAHARASHTRA_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? MAHARASHTRA_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getMaharashtraDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && MAHARASHTRA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return MAHARASHTRA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return MAHARASHTRA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getMaharashtraDataGovMarket = (_canonDist, canonMarket) =>
  MAHARASHTRA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  MAHARASHTRA_CANONICAL_DISTRICTS,
  MAHARASHTRA_DISTRICT_ALIASES,
  MAHARASHTRA_DISTRICT_MARKETS,
  isIgnoredMaharashtraMarket,
  canonicalizeMaharashtraMarket,
  resolveMaharashtraOwnerDistrict,
  belongsToMaharashtraDistrict,
  getMaharashtraMarketsForDistrict,
  getMaharashtraMarketAliases,
  getMaharashtraQueryDistrictsForMarket,
  getMaharashtraDataGovDistricts,
  getMaharashtraDataGovMarket,
};
