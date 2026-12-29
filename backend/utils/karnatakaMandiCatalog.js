// Authoritative Karnataka (31 Official Districts including Vijayanagara & Bengaluru South)
// District & Market catalog, Data.gov.in legacy district/market queries & split ownership,
// and Agmarknet / e-NAM / MongoDB aliases.

const normalizeKaKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const KARNATAKA_CANONICAL_DISTRICTS = [
  "Bagalkot",
  "Ballari",
  "Belagavi",
  "Bengaluru Rural",
  "Bengaluru South",
  "Bengaluru Urban",
  "Bidar",
  "Chamarajanagar",
  "Chikkaballapur",
  "Chikkamagaluru",
  "Chitradurga",
  "Dakshina Kannada",
  "Davanagere",
  "Dharwad",
  "Gadag",
  "Hassan",
  "Haveri",
  "Kalaburagi",
  "Kodagu",
  "Kolar",
  "Koppal",
  "Mandya",
  "Mysuru",
  "Raichur",
  "Shivamogga",
  "Tumakuru",
  "Udupi",
  "Uttara Kannada",
  "Vijayanagara",
  "Vijayapura",
  "Yadgir",
];

const KARNATAKA_DISTRICT_ALIASES = {
  "Bagalkot": ["Bagalkot", "Bagalkote", "Bagalakot"],
  "Ballari": ["Ballari", "Bellary"],
  "Belagavi": ["Belagavi", "Belgaum"],
  "Bengaluru Rural": ["Bengaluru Rural", "Bangalore Rural"],
  "Bengaluru South": ["Bengaluru South", "Ramanagara", "Ramnagara", "Ramanagar"],
  "Bengaluru Urban": ["Bengaluru Urban", "Bengaluru", "Bangalore", "Bangalore Urban"],
  "Chamarajanagar": ["Chamarajanagar", "Chamrajnagar", "Chamarajanagara"],
  "Chikkaballapur": ["Chikkaballapur", "Chikballapur", "Chikkaballapura"],
  "Chikkamagaluru": ["Chikkamagaluru", "Chikmagalur", "Chikkamagalore"],
  "Dakshina Kannada": [
    "Dakshina Kannada",
    "Mangalore(Dakshin Kannad)",
    "Mangalore (Dakshin Kannad)",
    "Dakshin Kannad",
    "Mangalore",
  ],
  "Davanagere": ["Davanagere", "Davangere"],
  "Dharwad": ["Dharwad", "Dharwar"],
  "Kalaburagi": ["Kalaburagi", "Kalburgi", "Gulbarga"],
  "Kodagu": ["Kodagu", "Madikeri(Kodagu)", "Madikeri (Kodagu)", "Coorg", "Madikeri"],
  "Mysuru": ["Mysuru", "Mysore"],
  "Shivamogga": ["Shivamogga", "Shimoga"],
  "Tumakuru": ["Tumakuru", "Tumkur"],
  "Uttara Kannada": [
    "Uttara Kannada",
    "Karwar(Uttar Kannad)",
    "Karwar (Uttar Kannad)",
    "Uttar Kannad",
    "Karwar",
  ],
  "Vijayanagara": ["Vijayanagara", "Vijayanagar"],
  "Vijayapura": ["Vijayapura", "Bijapur"],
  "Yadgir": ["Yadgir", "Yadgiri"],
};

const KARNATAKA_DATAGOV_DISTRICT_QUERIES = {
  "Ballari": ["Bellary", "Ballari"],
  "Belagavi": ["Belgaum", "Belagavi"],
  "Bengaluru Rural": ["Bengaluru Rural", "Bangalore"],
  "Bengaluru South": ["Bengaluru South", "Bangalore"],
  "Bengaluru Urban": ["Bengaluru", "Bangalore", "Bengaluru Urban"],
  "Chamarajanagar": ["Chamrajnagar", "Chamarajanagar"],
  "Chikkaballapur": ["Chikkaballapur", "Kolar"],
  "Chikkamagaluru": ["Chikmagalur", "Chikkamagaluru"],
  "Dakshina Kannada": ["Mangalore(Dakshin Kannad)", "Dakshina Kannada"],
  "Davanagere": ["Davangere", "Davanagere"],
  "Kalaburagi": ["Kalburgi", "Kalaburagi"],
  "Kodagu": ["Madikeri(Kodagu)", "Kodagu"],
  "Mysuru": ["Mysore", "Mysuru"],
  "Shivamogga": ["Shimoga", "Shivamogga"],
  "Tumakuru": ["Tumkur", "Tumakuru"],
  "Uttara Kannada": ["Karwar(Uttar Kannad)", "Uttara Kannada"],
  "Vijayanagara": ["Vijayanagara", "Bellary"],
  "Vijayapura": ["Bijapur", "Vijayapura"],
  "Yadgir": ["Yadgiri", "Yadgir"],
};

const KARNATAKA_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Bagepalli": ["Chikkaballapur", "Chikmagalur"],
  "Chikkaballapur": ["Chikkaballapur", "Kolar"],
  "Chintamani": ["Chikkaballapur", "Kolar"],
  "Gauribidanur": ["Chikkaballapur", "Kolar"],
  "Harapanahalli": ["Davangere", "Vijayanagara"],
  "Sandur": ["Vijayanagara", "Bellary"],
};

const KARNATAKA_LEGACY_PARENT_DISTRICTS = {
  "Bengaluru Rural": ["Bangalore", "Bengaluru"],
  "Bengaluru South": ["Bangalore", "Bengaluru"],
  "Chikkaballapur": ["Kolar"],
  "Vijayanagara": ["Bellary", "Ballari"],
};

const KARNATAKA_MARKET_QUERY_DISTRICTS = {
  "Bagepalli": ["Chikkamagaluru", "Chikmagalur"],
  "Harapanahalli": ["Davanagere", "Davangere"],
  "Sandur": ["Vijayanagara"],
};

/**
 * Verified Karnataka markets across all 31 districts combining Data.gov.in Live & Historical
 * (4.06M+ records), MongoDB MandiCatalog/MarketPrice, and Kaggle:
 * - Splits Bengaluru Urban / Rural / South (Ramanagara), Chikkaballapur from Kolar/Chikkamagaluru,
 *   Vijayanagara from Ballari/Davanagere, and Sandur back under Ballari.
 * - Normalizes "APMC THIRTHAHALLI", "Shimogga(Theertahalli)", "Bagalakot", "Mhalingapur",
 *   "Basava Kalayana", "Channapatana", "Doddaballa Pur", "Piriya Pattana", etc.
 */
const KARNATAKA_DISTRICT_MARKETS = {
  "Bagalkot": {
    "Badami": ["Badami"],
    "Bagalkot": ["Bagalkot", "Bagalakot", "Bagalkote"],
    "Bilagi": ["Bilagi", "Bagalkot(Bilagi)", "Bagalkot (Bilagi)"],
    "Hungund": ["Hungund"],
    "Jamkhandi": ["Jamkhandi", "Jamakhandi"],
    "Mahalingpur": ["Mahalingpur", "Mhalingapur"],
  },
  "Ballari": {
    "Ballari": ["Ballari", "Bellary", "Bellary APMC"],
    "Sandur": ["Sandur", "Sandur APMC"],
    "Siruguppa": ["Siruguppa", "Sirguppa"],
  },
  "Belagavi": {
    "Athani": ["Athani", "Athani APMC"],
    "Bailhongal": ["Bailhongal", "Bailahongal", "Bailahongal APMC"],
    "Belagavi": ["Belagavi", "Belgaum", "Belgaum APMC"],
    "Gokak": ["Gokak", "Gokak APMC"],
    "Kudachi": ["Kudachi", "Kudchi", "Kudchi APMC"],
    "Nandgad": ["Nandgad", "Nandagada", "Nandagada APMC"],
    "Nippani": ["Nippani", "Nippani APMC", "Nipani"],
    "Ramdurg": ["Ramdurg", "Ramdurga", "Ramdurga APMC"],
    "Sankeshwar": ["Sankeshwar", "Sankeshwar APMC"],
    "Saundatti": ["Saundatti", "Soundati", "Soundati APMC", "Savadatti"],
    "Yaragatti": ["Yaragatti", "Yaragatti APMC", "Yaragatti  APMC"],
  },
  "Bengaluru Rural": {
    "Doddaballapur": [
      "Doddaballapur",
      "Doddaballa Pur",
      "Doddaballapur APMC",
      "Doddaballapura",
    ],
    "Hoskote": ["Hoskote", "Hoskote APMC"],
  },
  "Bengaluru South": {
    "Channapatna": ["Channapatna", "Channapatana", "Channapatna APMC"],
    "Kanakapura": ["Kanakapura", "Kanakapura APMC"],
    "Ramanagara": ["Ramanagara", "Ramanagara APMC", "Ramanagar"],
  },
  "Bengaluru Urban": {
    "Bengaluru": ["Bengaluru", "Bangalore", "Bengaluru APMC", "Bangalore APMC"],
    "Binny Mill (F&V), Bengaluru": [
      "Binny Mill (F&V), Bengaluru",
      "Binny Mill (F&V), Bangalore",
      "Binny Mill (F&v), Bangalore",
      "Binny Mill (FF&V) Bengaluru APMC",
    ],
  },
  "Bidar": {
    "Aurad": ["Aurad"],
    "Basavakalyan": ["Basavakalyan", "Basava Kalayana", "Basava Kalyan"],
    "Bhalki": ["Bhalki"],
    "Bidar": ["Bidar"],
    "Humnabad": ["Humnabad", "Humanabad"],
  },
  "Chamarajanagar": {
    "Chamarajanagar": [
      "Chamarajanagar",
      "Chamaraj Nagar",
      "Chamaraj Nagar APMC",
      "Chamarajanagar APMC",
    ],
    "Gundlupet": ["Gundlupet", "Gundlupet APMC"],
    "Hanur": ["Hanur", "Hanuru", "Hanuru APMC"],
    "Kollegal": ["Kollegal", "Kollegal APMC", "Kollegala"],
  },
  "Chikkaballapur": {
    "Bagepalli": ["Bagepalli", "Bagepalli APMC"],
    "Chikkaballapur": [
      "Chikkaballapur",
      "Chickkaballapura",
      "Chickkaballapura APMC",
      "Chikkaballapura",
    ],
    "Chintamani": ["Chintamani", "Chintamani APMC"],
    "Gauribidanur": ["Gauribidanur", "Gauribidanur APMC", "Gowribidanoor", "Gowribidanur"],
  },
  "Chikkamagaluru": {
    "Chikkamagaluru": [
      "Chikkamagaluru",
      "Chikkamagalore",
      "Chikmagalur",
      "Chikkamagaluru APMC",
    ],
    "Kadur": ["Kadur", "Kadur APMC"],
    "Koppa": ["Koppa", "Koppa APMC"],
    "Mudigere": ["Mudigere", "Moodigere", "Mudigere APMC"],
    "Sringeri": ["Sringeri", "Sringeri APMC"],
    "Tarikere": ["Tarikere", "Tarikere APMC"],
  },
  "Chitradurga": {
    "Challakere": ["Challakere", "Challakere APMC"],
    "Chitradurga": ["Chitradurga", "Chitradurga APMC"],
    "Hiriyur": ["Hiriyur", "Hiriyur APMC"],
    "Holalkere": ["Holalkere", "Holalkere APMC"],
    "Hosadurga": ["Hosadurga", "Hosadurga APMC"],
  },
  "Dakshina Kannada": {
    "Bantwal": ["Bantwal", "Bantwala", "Bantwala APMC"],
    "Belthangady": ["Belthangady", "Belthangdi", "Belthangdi APMC", "Beltangadi"],
    "Mangaluru": ["Mangaluru", "Mangalore", "Mangaluru APMC", "Mangalore APMC"],
    "Puttur": ["Puttur", "Puttur APMC"],
    "Sullia": ["Sullia", "Sulya", "Sulya APMC"],
  },
  "Davanagere": {
    "Channagiri": ["Channagiri"],
    "Davanagere": ["Davanagere", "Davangere"],
    "Harihar": ["Harihar", "Harihara"],
    "Honnali": ["Honnali", "Honnali APMC"],
    "Jagalur": ["Jagalur"],
  },
  "Dharwad": {
    "Annigeri": ["Annigeri"],
    "Dharwad": ["Dharwad", "Dharwar"],
    "Hubballi (Amargol)": ["Hubballi (Amargol)", "Hubli (Amaragol)", "Hubballi", "Hubli"],
    "Kalaghatgi": ["Kalaghatgi", "Kalagategi", "Kalghatgi"],
    "Kundgol": ["Kundgol", "Kundagol"],
  },
  "Gadag": {
    "Gadag": ["Gadag"],
    "Lakshmeshwar": ["Lakshmeshwar", "Laxmeshwar"],
    "Mundargi": ["Mundargi", "Mundaragi", "Mundaragi APMC"],
    "Nargund": ["Nargund", "Nargunda"],
    "Ron": ["Ron", "Rona"],
  },
  "Hassan": {
    "Arkalgud": ["Arkalgud", "Arakalgud"],
    "Arsikere": ["Arsikere", "Arasikere"],
    "Belur": ["Belur"],
    "Channarayapatna": ["Channarayapatna"],
    "Hassan": ["Hassan"],
    "Holenarasipura": ["Holenarasipura", "Holenarsipura"],
    "Sakleshpur": ["Sakleshpur", "Sakaleshpura", "Sakaleshpur"],
  },
  "Haveri": {
    "Byadagi": ["Byadagi", "Byadagi APMC"],
    "Hangal": ["Hangal", "Hanagal", "Hanagal APMC"],
    "Haveri": ["Haveri", "Haveri APMC"],
    "Hirekerur": ["Hirekerur", "Hirekerur APMC"],
    "Ranebennur": ["Ranebennur", "Ranebennur APMC"],
    "Savanur": ["Savanur", "Savanur APMC"],
    "Shiggaon": ["Shiggaon", "Shiggauv", "Shiggauv APMC"],
  },
  "Kalaburagi": {
    "Afzalpur": ["Afzalpur", "Afzalpur APMC", "Kalburgi (Afzalpur) APMC"],
    "Aland": ["Aland", "Alanda", "Alanda APMC"],
    "Chincholi": ["Chincholi", "Chincholi APMC"],
    "Chittapur": ["Chittapur", "Chittapur APMC"],
    "Jevargi": [
      "Jevargi",
      "Jevargi APMC",
      "Kalburgi  (Jevargi)",
      "Kalburgi (Jevargi)",
      "Kalburgi  (Jevargi) APMC",
      "Jewargi",
    ],
    "Kalaburagi": [
      "Kalaburagi",
      "Kalburgi",
      "Kalburgi APMC",
      "Kalaburagi APMC",
      "Gulbarga",
    ],
    "Sedam": ["Sedam", "Sedam APMC", "sedam"],
  },
  "Kodagu": {
    "Gonikoppal": ["Gonikoppal", "Gonikappal", "Gonikappal APMC"],
    "Kushalnagar": ["Kushalnagar", "APMC Somavarpet Head Quarter Kushalnagar"],
    "Madikeri": ["Madikeri", "Madikeri APMC"],
    "Somwarpet": ["Somwarpet", "Somvarpet", "Somvarpet APMC", "Somavarpet"],
  },
  "Kolar": {
    "Bangarpet": ["Bangarpet", "Bangarpet APMC"],
    "Kolar": ["Kolar", "Kolar APMC"],
    "Malur": ["Malur", "Malur APMC"],
    "Mulbagal": ["Mulbagal", "Mulabagilu", "Mulbagal APMC"],
    "Srinivaspur": ["Srinivaspur", "Srinivasapur"],
  },
  "Koppal": {
    "Gangavathi": ["Gangavathi"],
    "Karatagi": ["Karatagi", "Gangavathi(Karatagi)", "Gangavathi (Karatagi)"],
    "Koppal": ["Koppal", "Koppal APMC"],
    "Kushtagi": ["Kushtagi", "Kustagi", "Kustagi APMC"],
    "Yelburga": ["Yelburga", "Yalburga"],
  },
  "Mandya": {
    "K.R. Pet": ["K.R. Pet", "K. R. Pet", "K.R.Pet", "K.r. Pet", "Krishnarajpet"],
    "Maddur": ["Maddur"],
    "Mandya": ["Mandya"],
    "Nagamangala": ["Nagamangala"],
    "Pandavapura": ["Pandavapura"],
    "Srirangapatna": ["Srirangapatna", "Srirangapattana"],
  },
  "Mysuru": {
    "Hunsur": ["Hunsur", "Hunsur APMC"],
    "K.R. Nagar": ["K.R. Nagar", "K.R.Nagar", "K. R. Nagar", "K.r.nagar", "K.R.Nagar APMC"],
    "Mysuru (Bandipalya)": [
      "Mysuru (Bandipalya)",
      "Mysore (Bandipalya)",
      "Mysuru",
      "Mysore",
      "Mysuru APMC",
      "Mysore APMC",
    ],
    "Nanjangud": ["Nanjangud", "Nanjangud APMC"],
    "Periyapatna": ["Periyapatna", "Piriya Pattana", "Periyapatna APMC"],
    "Santhesargur": ["Santhesargur", "Santhesargur APMC"],
    "T. Narasipura": ["T. Narasipura", "T. Narasipura APMC", "T.Narasipura"],
  },
  "Raichur": {
    "Lingasugur": ["Lingasugur", "Lingsugur"],
    "Manvi": ["Manvi"],
    "Raichur": ["Raichur"],
    "Sindhanur": ["Sindhanur"],
  },
  "Shivamogga": {
    "Bhadravathi": ["Bhadravathi", "Bhadravathi APMC"],
    "Hosanagar": ["Hosanagar", "Hosanagara", "Hosanagara APMC"],
    "Sagara": ["Sagara", "Sagar", "Sagar APMC"],
    "Shikaripura": ["Shikaripura", "Shikaripura APMC"],
    "Shivamogga": ["Shivamogga", "Shimoga", "Shimoga APMC"],
    "Soraba": ["Soraba", "Sorabha", "Sorabha APMC"],
    "Thirthahalli": [
      "Thirthahalli",
      "APMC THIRTHAHALLI",
      "Shimogga(Theertahalli)",
      "Shimogga (Theertahalli)",
      "Shimogga(theertahalli)",
      "Shimoga(Theertahalli) APMC",
      "Theerthahalli",
    ],
  },
  "Tumakuru": {
    "Gubbi": ["Gubbi", "Gubbi APMC"],
    "Huliyar": ["Huliyar", "Huliyar APMC"],
    "Kunigal": ["Kunigal", "Kunigal APMC"],
    "Madhugiri": ["Madhugiri", "Madhugiri APMC"],
    "Pavagada": ["Pavagada", "Pavagada APMC"],
    "Sira": ["Sira", "Sira APMC"],
    "Tiptur": ["Tiptur", "Tiptur APMC"],
    "Tumakuru": ["Tumakuru", "Tumkur", "Tumkur APMC", "Tumakuru APMC"],
    "Turuvekere": ["Turuvekere", "Turvekere", "Turvekere APMC"],
  },
  "Udupi": {
    "Karkala": ["Karkala"],
    "Kundapura": ["Kundapura", "Kundapur"],
    "Udupi": ["Udupi"],
  },
  "Uttara Kannada": {
    "Haliyal": ["Haliyal", "Haliyala", "Haliyala APMC"],
    "Honnavar": ["Honnavar", "Honnavar APMC"],
    "Karwar": ["Karwar", "Karwar APMC"],
    "Kumta": ["Kumta", "Kumta APMC"],
    "Mundgod": ["Mundgod", "Mundgod APMC"],
    "Siddapur": ["Siddapur", "Siddapur APMC"],
    "Sirsi": ["Sirsi", "Sirsi APMC"],
    "Yellapur": ["Yellapur", "Yellapur APMC"],
  },
  "Vijayanagara": {
    "H.B. Halli": ["H.B. Halli", "H.B. Halli APMC", "Hagaribommanahalli"],
    "Harapanahalli": ["Harapanahalli", "Harappana Halli"],
    "Hoovina Hadagali": [
      "Hoovina Hadagali",
      "Hoovinahadagali",
      "Hoovinahadagali APMC",
    ],
    "Hosapete": ["Hosapete", "Hospet", "Hospet APMC"],
    "Kottur": ["Kottur", "Kottur APMC", "Kotturu"],
    "Kudligi": ["Kudligi", "Kudligi APMC"],
  },
  "Vijayapura": {
    "Almel": ["Almel", "Alamela", "Alamela APMC"],
    "Indi": ["Indi", "Indi APMC", "Sindagi(Indi)", "Sindagi (Indi)", "Sindagi(indi)"],
    "Sindagi": ["Sindagi", "Sindagi APMC"],
    "Talikoti": ["Talikoti", "Talikot", "Talikot APMC"],
    "Vijayapura": ["Vijayapura", "Bijapur", "Vijayapura APMC"],
  },
  "Yadgir": {
    "Shahapur": ["Shahapur", "Shahapur APMC"],
    "Shorapur": ["Shorapur", "Shorapur APMC"],
    "Yadgir": ["Yadgir", "Yadgir APMC"],
  },
};

const KARNATAKA_DATAGOV_MARKET_EXACT = {
  "Aland": "Alanda APMC",
  "Almel": "Alamela APMC",
  "Arkalgud": "Arakalgud",
  "Arsikere": "Arasikere",
  "Bagalkot": "Bagalakot",
  "Bailhongal": "Bailahongal",
  "Ballari": "Bellary",
  "Bantwal": "Bantwala",
  "Basavakalyan": "Basava Kalayana",
  "Belagavi": "Belgaum",
  "Belthangady": "Belthangdi",
  "Bengaluru": "Bangalore",
  "Bilagi": "Bagalkot(Bilagi)",
  "Binny Mill (F&V), Bengaluru": "Binny Mill (F&V), Bangalore",
  "Chamarajanagar": "Chamaraj Nagar",
  "Channapatna": "Channapatana",
  "Chikkaballapur": "Chickkaballapura",
  "Chikkamagaluru": "Chikkamagalore",
  "Davanagere": "Davangere",
  "Dharwad": "Dharwar",
  "Doddaballapur": "Doddaballa Pur",
  "Gauribidanur": "Gowribidanoor",
  "Gonikoppal": "Gonikappal",
  "Haliyal": "Haliyala",
  "Hangal": "Hanagal",
  "Hanur": "Hanuru APMC",
  "Harapanahalli": "Harappana Halli",
  "Harihar": "Harihara",
  "Holenarasipura": "Holenarsipura",
  "Hoovina Hadagali": "Hoovinahadagali",
  "Hosapete": "Hospet",
  "Hosanagar": "Hosanagara APMC",
  "Hubballi (Amargol)": "Hubli (Amaragol)",
  "Humnabad": "Humanabad",
  "Jamkhandi": "Jamakhandi",
  "Jevargi": "Kalburgi  (Jevargi)",
  "Kalaburagi": "Kalburgi",
  "Kalaghatgi": "Kalagategi",
  "Karatagi": "Gangavathi(Karatagi)",
  "Kudachi": "Kudchi",
  "Kundgol": "Kundagol",
  "Kushalnagar": "APMC Somavarpet Head Quarter Kushalnagar",
  "Kushtagi": "Kustagi",
  "Lakshmeshwar": "Laxmeshwar",
  "Mahalingpur": "Mhalingapur",
  "Mangaluru": "Mangalore",
  "Mudigere": "Moodigere",
  "Mulbagal": "Mulabagilu",
  "Mundargi": "Mundaragi",
  "Mysuru (Bandipalya)": "Mysore (Bandipalya)",
  "Nandgad": "Nandagada",
  "Nargund": "Nargunda",
  "Periyapatna": "Piriya Pattana",
  "Ramdurg": "Ramdurga",
  "Ron": "Rona",
  "Sagara": "Sagar",
  "Sakleshpur": "Sakaleshpura",
  "Saundatti": "Soundati",
  "Shiggaon": "Shiggauv",
  "Shivamogga": "Shimoga",
  "Somwarpet": "Somvarpet",
  "Soraba": "Sorabha",
  "Srinivaspur": "Srinivasapur",
  "Srirangapatna": "Srirangapattana",
  "Sullia": "Sulya",
  "Talikoti": "Talikot",
  "Thirthahalli": "Shimogga(Theertahalli)",
  "Tumakuru": "Tumkur",
  "Turuvekere": "Turvekere",
  "Vijayapura": "Bijapur",
  "Yelburga": "Yalburga",
};

const KA_BY_DISTRICT_KEY = new Map();
const KA_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(KARNATAKA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeKaKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!KA_OWNER_BY_MARKET_KEY.has(ak)) {
        KA_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      KA_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  KA_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripKaApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/^APMC\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredKarnatakaMarket = (rawMarket, _canonDist = "") => {
  return !String(rawMarket || "").trim();
};

const canonicalizeKarnatakaMarket = (canonDist, rawMarket) => {
  if (isIgnoredKarnatakaMarket(rawMarket, canonDist)) return "";
  const stripped = stripKaApmc(rawMarket);
  const fullKey = normalizeKaKey(rawMarket);
  const strippedKey = normalizeKaKey(stripped);

  const distEntry = KA_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    KA_OWNER_BY_MARKET_KEY.get(fullKey) ||
    KA_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = KA_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveKarnatakaOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredKarnatakaMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeKaKey(rawMarket);
  const strippedKey = normalizeKaKey(stripKaApmc(rawMarket));
  const owners =
    KA_OWNER_BY_MARKET_KEY.get(fullKey) ||
    KA_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToKarnatakaDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredKarnatakaMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeKaKey(rawMarket);
  const strippedKey = normalizeKaKey(stripKaApmc(rawMarket));
  const distEntry = KA_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    KA_OWNER_BY_MARKET_KEY.get(fullKey) ||
    KA_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getKarnatakaMarketsForDistrict = (canonDist) => {
  const distEntry = KA_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getKarnatakaMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeKarnatakaMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = KA_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getKarnatakaQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeKarnatakaMarket(canonDist, rawMarket) : "";
  const extraDist = KARNATAKA_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? KARNATAKA_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getKarnatakaDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && KARNATAKA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return KARNATAKA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return KARNATAKA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getKarnatakaDataGovMarket = (_canonDist, canonMarket) =>
  KARNATAKA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  KARNATAKA_CANONICAL_DISTRICTS,
  KARNATAKA_DISTRICT_ALIASES,
  KARNATAKA_DISTRICT_MARKETS,
  isIgnoredKarnatakaMarket,
  canonicalizeKarnatakaMarket,
  resolveKarnatakaOwnerDistrict,
  belongsToKarnatakaDistrict,
  getKarnatakaMarketsForDistrict,
  getKarnatakaMarketAliases,
  getKarnatakaQueryDistrictsForMarket,
  getKarnatakaDataGovDistricts,
  getKarnatakaDataGovMarket,
};
