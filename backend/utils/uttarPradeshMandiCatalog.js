// Authoritative Uttar Pradesh (75 Official LGD Districts)
// District & Market catalog covering all 12,971,388 Data.gov.in Historical rows, Live API,
// MongoDB MandiCatalog/MarketPrice, Kaggle, and CSV datasets.
// Resolves Data.gov.in district/market mis-indexing (Ajuha -> Kaushambi, Babrala -> Sambhal,
// Hapur -> Hapur [from Ghaziabad], Noida -> Gautam Buddha Nagar, Payagpur -> Bahraich,
// Sultanpur -> Sultanpur [from Amethi], Moradabad -> Moradabad [from Sambhal],
// and Historical "Hapur" 119k rows -> Ghazipur), legacy renames, APMC duplicates, and
// cross-state leaks (CG Balrampur, HP Hamirpur, RJ Pratapgarh, Assam Lakhimpur).

const normalizeUpKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const UTTAR_PRADESH_CANONICAL_DISTRICTS = [
  "Agra",
  "Aligarh",
  "Ambedkar Nagar",
  "Amethi",
  "Amroha",
  "Auraiya",
  "Ayodhya",
  "Azamgarh",
  "Baghpat",
  "Bahraich",
  "Ballia",
  "Balrampur",
  "Banda",
  "Barabanki",
  "Bareilly",
  "Basti",
  "Bhadohi",
  "Bijnor",
  "Budaun",
  "Bulandshahr",
  "Chandauli",
  "Chitrakoot",
  "Deoria",
  "Etah",
  "Etawah",
  "Farrukhabad",
  "Fatehpur",
  "Firozabad",
  "Gautam Buddha Nagar (Noida)",
  "Ghaziabad",
  "Ghazipur",
  "Gonda",
  "Gorakhpur",
  "Hamirpur",
  "Hapur",
  "Hardoi",
  "Hathras",
  "Jalaun",
  "Jaunpur",
  "Jhansi",
  "Kannauj",
  "Kanpur Dehat",
  "Kanpur Nagar",
  "Kasganj",
  "Kaushambi",
  "Kheri (Lakhimpur)",
  "Kushinagar",
  "Lalitpur",
  "Lucknow",
  "Maharajganj",
  "Mahoba",
  "Mainpuri",
  "Mathura",
  "Mau",
  "Meerut",
  "Mirzapur",
  "Moradabad",
  "Muzaffarnagar",
  "Pilibhit",
  "Pratapgarh",
  "Prayagraj (Allahabad)",
  "Raebareli",
  "Rampur",
  "Saharanpur",
  "Sambhal",
  "Sant Kabir Nagar",
  "Shahjahanpur",
  "Shamli",
  "Shravasti",
  "Siddharthnagar",
  "Sitapur",
  "Sonbhadra",
  "Sultanpur",
  "Unnao",
  "Varanasi",
];

const UTTAR_PRADESH_DISTRICT_ALIASES = {
  "Ambedkar Nagar": ["Ambedkar Nagar", "Ambedkarnagar"],
  "Amethi": [
    "Amethi",
    "Chatrapati Sahuji Mahraj Nagar",
    "Chhatrapati Shahuji Maharaj Nagar",
    "C.S.M. Nagar",
    "CSM Nagar",
  ],
  "Amroha": ["Amroha", "Jyotiba Phule Nagar", "J.P. Nagar", "J. P. Nagar"],
  "Ayodhya": ["Ayodhya", "Faizabad"],
  "Baghpat": ["Baghpat", "Bagpat"],
  "Barabanki": ["Barabanki", "Bara Banki"],
  "Bhadohi": [
    "Bhadohi",
    "Sant Ravidas Nagar",
    "Sant Ravidas Nagar (Bhadohi)",
    "Bhadohi(Sant Ravi Nagar)",
    "Bhadohi (Sant Ravi Nagar)",
    "Sant Ravi Nagar",
  ],
  "Budaun": ["Budaun", "Badaun", "Badayun", "Badayoun"],
  "Bulandshahr": ["Bulandshahr", "Bulandshahar", "Buland Shahr"],
  "Chandauli": ["Chandauli", "Chandoli"],
  "Chitrakoot": ["Chitrakoot", "Chitrakut"],
  "Deoria": ["Deoria", "Devariya"],
  "Farrukhabad": ["Farrukhabad", "Farukhabad"],
  "Gautam Buddha Nagar (Noida)": [
    "Gautam Buddha Nagar (Noida)",
    "Gautam Budh Nagar",
    "Gautam Buddha Nagar",
    "Gautambudh Nagar",
    "Noida",
  ],
  "Ghazipur": ["Ghazipur", "Gazipur"],
  "Hapur": ["Hapur", "Panchsheel Nagar"],
  "Hathras": ["Hathras", "Haathras", "Mahamaya Nagar"],
  "Jalaun": ["Jalaun", "Jalaun (Orai)"],
  "Kannauj": ["Kannauj", "Kannuj"],
  "Kanpur Dehat": ["Kanpur Dehat", "Ramabai Nagar"],
  "Kanpur Nagar": ["Kanpur Nagar", "Kanpur"],
  "Kasganj": ["Kasganj", "Kanshiram Nagar"],
  "Kheri (Lakhimpur)": [
    "Kheri (Lakhimpur)",
    "Lakhimpur Kheri",
    "Kheri",
    "Khiri",
    "Khiri (Lakhimpur)",
    "Lakhimpur",
  ],
  "Kushinagar": ["Kushinagar", "Kushi Nagar", "Padrauna"],
  "Maharajganj": ["Maharajganj", "Mahrajganj"],
  "Mau": [
    "Mau",
    "Mau(Maunathbhanjan)",
    "Mau (Maunathbhanjan)",
    "Maunath Bhanjan",
    "Maunathbhanjan",
  ],
  "Moradabad": ["Moradabad", "Muradabad"],
  "Pilibhit": ["Pilibhit", "Pillibhit"],
  "Prayagraj (Allahabad)": ["Prayagraj (Allahabad)", "Prayagraj", "Allahabad"],
  "Raebareli": ["Raebareli", "Raebarelli", "Rae Bareli", "Raibareilly"],
  "Sambhal": ["Sambhal", "Bhim Nagar"],
  "Shamli": ["Shamli", "Prabuddh Nagar", "Prabuddha Nagar"],
  "Shravasti": ["Shravasti", "Shrawasti", "Srawasti"],
  "Siddharthnagar": ["Siddharthnagar", "Siddharth Nagar"],
};

const UTTAR_PRADESH_DATAGOV_DISTRICT_QUERIES = {
  "Ambedkar Nagar": ["Ambedkarnagar", "Ambedkar Nagar"],
  "Bhadohi": ["Bhadohi(Sant Ravi Nagar)", "Bhadohi", "Sant Ravidas Nagar"],
  "Budaun": ["Badaun", "Budaun"],
  "Bulandshahr": ["Bulandshahar", "Bulandshahr"],
  "Chitrakoot": ["Chitrakut", "Chitrakoot"],
  "Farrukhabad": ["Farukhabad", "Farrukhabad"],
  "Gautam Buddha Nagar (Noida)": ["Gautam Budh Nagar", "Ghaziabad", "Gautam Buddha Nagar"],
  "Ghazipur": ["Ghazipur", "Hapur"],
  "Hapur": ["Ghaziabad", "Hapur"],
  "Jalaun": ["Jalaun (Orai)", "Jalaun"],
  "Kannauj": ["Kannuj", "Kannauj"],
  "Kanpur Nagar": ["Kanpur", "Kanpur Nagar"],
  "Kheri (Lakhimpur)": ["Lakhimpur", "Khiri (Lakhimpur)", "Kheri"],
  "Mau": ["Mau(Maunathbhanjan)", "Mau"],
  "Moradabad": ["Sambhal", "Moradabad"],
  "Pilibhit": ["Pillibhit", "Pilibhit"],
  "Prayagraj (Allahabad)": ["Prayagraj", "Allahabad"],
  "Raebareli": ["Raebarelli", "Raebareli"],
  "Siddharthnagar": ["Siddharth Nagar", "Siddharthnagar"],
  "Sultanpur": ["Amethi", "Sultanpur"],
};

// Sub-markets stored by Data.gov.in under another UP parent/neighbor district
const UTTAR_PRADESH_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Ajuha": ["Prayagraj", "Kaushambi"],
  "Babrala": ["Badaun", "Sambhal"],
  "Golagokarnath": ["Lakhimpur", "Khiri (Lakhimpur)"],
  "Hapur": ["Ghaziabad", "Hapur"],
  "Lakhimpur": ["Lakhimpur", "Khiri (Lakhimpur)"],
  "Maigalganj": ["Khiri (Lakhimpur)", "Lakhimpur"],
  "Mohammadi": ["Khiri (Lakhimpur)", "Lakhimpur"],
  "Moradabad": ["Sambhal", "Moradabad"],
  "Noida": ["Ghaziabad", "Gautam Budh Nagar"],
  "Paliakala": ["Lakhimpur", "Khiri (Lakhimpur)"],
  "Payagpur": ["Shravasti", "Bahraich"],
  "Sultanpur": ["Amethi", "Sultanpur"],
  "Tikunia": ["Khiri (Lakhimpur)", "Lakhimpur"],
};

const UTTAR_PRADESH_LEGACY_PARENT_DISTRICTS = {
  "Amethi": ["Sultanpur", "Raebarelli", "Raebareli"],
  "Bahraich": ["Shravasti"],
  "Gautam Buddha Nagar (Noida)": ["Ghaziabad", "Gautam Budh Nagar"],
  "Ghazipur": ["Hapur"],
  "Hapur": ["Ghaziabad"],
  "Kaushambi": ["Prayagraj", "Allahabad"],
  "Moradabad": ["Sambhal"],
  "Sambhal": ["Badaun", "Moradabad"],
  "Sultanpur": ["Amethi"],
};

const UTTAR_PRADESH_MARKET_QUERY_DISTRICTS = {
  "Ajuha": ["Prayagraj", "Allahabad"],
  "Babrala": ["Badaun"],
  "Hapur": ["Ghaziabad"],
  "Moradabad": ["Sambhal"],
  "Noida": ["Ghaziabad", "Gautam Budh Nagar"],
  "Payagpur": ["Shravasti"],
  "Sultanpur": ["Amethi"],
};

// Explicit per-district placeholders (district === market CSV seeding artifacts or cross-state leaks)
// ONLY includes UP districts whose district name itself is NOT an active APMC market.
const UP_IGNORED_MARKETS_BY_DISTRICT = new Map([
  ["ambedkarnagar", new Set(["ambedkarnagar"])],
  ["amethi", new Set(["amethi", "csmanagar", "chatrapatisahujimahrajnagar"])],
  ["balrampur", new Set(["bariya", "kusmee", "kusmi", "rajpur", "ramanujganj"])],
  ["bhadohi", new Set(["bhadohi", "bhadohisantravinagar", "santravidasnagar", "santravidasnagarbhadohi", "santravinagar"])],
  ["chitrakoot", new Set(["chitrakoot", "chitrakut"])],
  ["gautambuddhanagarnoida", new Set(["gautambuddhanagarnoida", "gautambuddhanagar", "gautambudhnagar"])],
  ["hamirpur", new Set(["hamirpurnadaun", "nadaun", "pmyhamirpur", "smynadaun"])],
  ["jalaun", new Set(["jalaunorai"])],
  ["kanpurdehat", new Set(["kanpurdehat", "ramabainagar"])],
  ["kanpurnagar", new Set(["kanpurnagar"])],
  ["kaushambi", new Set(["kaushambi"])],
  ["kherilakhimpur", new Set(["kherilakhimpur", "khirilakhimpur", "kheri", "northlakhimpur", "bihpuria", "dhakuakhana"])],
  ["mau", new Set(["mau", "maumaunathbhanjan", "maunathbhanjan"])],
  ["pratapgarh", new Set(["chhotisadri", "chotisadri"])],
  ["prayagrajallahabad", new Set(["prayagrajallahabad"])],
  ["rampur", new Set(["rampurbushahr"])],
  ["santkabirnagar", new Set(["santkabirnagar"])],
  ["shravasti", new Set(["shravasti", "shrawasti", "srawasti"])],
  ["siddharthnagar", new Set(["siddharthnagar"])],
  ["sonbhadra", new Set(["sonbhadra"])],
]);

// Cross-state markets misfiled into UP district catalogs
const UP_CROSS_STATE_IGNORED_MARKETS = new Set([
  "bariya",
  "bihpuria",
  "chhotisadri",
  "chotisadri",
  "dhakuakhana",
  "hamirpurnadaun",
  "kusmee",
  "kusmi",
  "nadaun",
  "northlakhimpur",
  "pmyhamirpur",
  "rajpur",
  "ramanujganj",
  "rampurbushahr",
  "smynadaun",
]);

/**
 * Verified Uttar Pradesh markets across all 75 official districts covering Data.gov.in Live &
 * 12.97M Historical rows, MongoDB MandiCatalog/MarketPrice, Kaggle, and CSV datasets.
 */
const UTTAR_PRADESH_DISTRICT_MARKETS = {
  "Agra": {
    "Achnera": ["Achnera", "Achnera APMC"],
    "Agra": ["Agra", "Agra APMC"],
    "Fatehabad": ["Fatehabad", "Fatehabad APMC"],
    "Fatehpur Sikri": ["Fatehpur Sikri", "Fatehpur Sikri APMC"],
    "Jagnair": ["Jagnair", "Jagnair APMC"],
    "Jarar": ["Jarar", "Jarar APMC"],
    "Khairagarh": ["Khairagarh", "Khairagarh APMC"],
    "Shamshabad": ["Shamshabad", "Samsabad", "Samsabad APMC", "Shamshabad APMC"],
  },
  "Aligarh": {
    "Aligarh": ["Aligarh", "Aligarh APMC"],
    "Atrauli": ["Atrauli", "Atrauli APMC"],
    "Charra": ["Charra", "Charra APMC"],
    "Khair": ["Khair", "Khair APMC"],
  },
  "Ambedkar Nagar": {
    "Akbarpur": ["Akbarpur", "Akbarpur APMC"],
    "Tanda Akbarpur": ["Tanda Akbarpur", "Tanda Akbarpur APMC"],
  },
  "Amethi": {
    "Jafarganj": ["Jafarganj", "Jafarganj APMC"],
  },
  "Amroha": {
    "Amroha": ["Amroha", "Amroha APMC"],
    "Dhanaura": ["Dhanaura", "Dhanaura APMC"],
    "Hasanpur": ["Hasanpur", "Hasanpur APMC"],
  },
  "Auraiya": {
    "Achalda": ["Achalda", "Achalda APMC"],
    "Auraiya": ["Auraiya", "Auraiya APMC"],
    "Dibiapur": ["Dibiapur", "Dibiapur APMC"],
  },
  "Ayodhya": {
    "Ayodhya": ["Ayodhya", "Ayodhya APMC", "Faizabad", "Faizabad APMC"],
    "Rudauli": ["Rudauli", "Rudauli APMC"],
  },
  "Azamgarh": {
    "Azamgarh": ["Azamgarh", "Azamgarh APMC"],
  },
  "Baghpat": {
    "Baghpat": ["Baghpat", "Bagpat", "Bagpat APMC", "Baghpat APMC"],
    "Baraut": ["Baraut", "Baraut APMC"],
    "Khekda": ["Khekda", "Khekra", "Khekda APMC", "Khekra APMC"],
  },
  "Bahraich": {
    "Bahraich": ["Bahraich", "Bahraich APMC"],
    "Mihipurwa": ["Mihipurwa", "Mihipurwa APMC", "Mihinpurwa"],
    "Nanpara": ["Nanpara", "Naanpara", "Naanpara APMC", "Nanpara APMC"],
    "Payagpur": ["Payagpur", "Payagpur APMC"],
    "Risia": ["Risia", "Risia APMC"],
    "Rupaidiha": ["Rupaidiha", "Rupaidiha APMC"],
  },
  "Ballia": {
    "Ballia": ["Ballia", "Ballia APMC"],
    "Belthara Road": ["Belthara Road", "Belthararoad", "Vilthararoad", "Vilthararoad APMC"],
    "Chitbara Gaon": ["Chitbara Gaon", "Chitwadagaon", "Chitwadagaon APMC"],
    "Rasra": ["Rasra", "Rasda", "Rasda APMC", "Rasra APMC"],
  },
  "Balrampur": {
    "Balrampur": ["Balrampur", "Balrampur APMC"],
    "Panchpedwa": ["Panchpedwa", "Pachperwa", "Panchpedwa APMC"],
    "Tulsipur": ["Tulsipur", "Tulsipur APMC"],
    "Utraula": ["Utraula", "Utraula APMC"],
  },
  "Banda": {
    "Atarra": ["Atarra", "Atarra APMC"],
    "Baberu": ["Baberu", "Baberu APMC"],
    "Banda": ["Banda", "Banda APMC"],
  },
  "Barabanki": {
    "Barabanki": ["Barabanki", "Bara Banki", "Barabanki APMC"],
    "Safdarganj": ["Safdarganj", "Safdarganj APMC"],
  },
  "Bareilly": {
    "Aonla": ["Aonla", "Anwala", "Anwala APMC", "Aonla APMC"],
    "Baheri": ["Baheri", "Bahedi", "Bahedi APMC", "Baheri APMC"],
    "Bareilly": ["Bareilly", "Bareilly APMC"],
    "Richha": ["Richha", "Richha APMC"],
  },
  "Basti": {
    "Basti": ["Basti", "Basti APMC"],
  },
  "Bhadohi": {
    "Gopiganj": ["Gopiganj", "Gopiganj APMC"],
  },
  "Bijnor": {
    "Bijnor": ["Bijnor", "Bijnaur", "Bijnaur APMC", "Bijnor APMC"],
    "Chandpur": ["Chandpur", "Chaandpur", "Chaandpur APMC", "Chandpur APMC"],
    "Dhampur": ["Dhampur", "Dhampur APMC"],
    "Haldaur": ["Haldaur", "Haldaur APMC"],
    "Kiratpur": ["Kiratpur", "Kiratpur APMC"],
    "Nagina": ["Nagina", "Nagina APMC"],
    "Najibabad": ["Najibabad", "Najibabad APMC"],
  },
  "Budaun": {
    "Bilsi": ["Bilsi", "Bilsi APMC"],
    "Bisauli": ["Bisauli", "Bisoli", "Bisoli APMC", "Visoli", "Visoli APMC"],
    "Budaun": ["Budaun", "Badaun", "Badayoun", "Badayoun APMC", "Badayun"],
    "Dataganj": ["Dataganj", "Dataganj APMC"],
    "Islamnagar": ["Islamnagar", "Islam Nagar", "Islam Nagar APMC", "Islamnagar APMC"],
    "Sahaswan": ["Sahaswan", "Shahaswan", "Shahaswan APMC", "Sahaswan APMC"],
    "Ujhani": ["Ujhani", "Ujhani APMC"],
    "Wazirganj": ["Wazirganj", "Wazirganj APMC"],
  },
  "Bulandshahr": {
    "Anupshahr": ["Anupshahr", "Anoop Shahar", "Anoop Shahar APMC", "Anupshahar"],
    "Bulandshahr": ["Bulandshahr", "Buland Shahr", "Bulandshahar", "Buland Shahr APMC"],
    "Dibai": ["Dibai", "Divai", "Divai APMC", "Dibai APMC"],
    "Gulaothi": ["Gulaothi", "Gulavati", "Gulavati APMC", "Gulaothi APMC"],
    "Jahangirabad": ["Jahangirabad", "Jahangirabad APMC"],
    "Khurja": ["Khurja", "Khurja APMC"],
    "Shikarpur": ["Shikarpur", "Sikarpur", "Sikarpur APMC", "Shikarpur APMC"],
    "Sikandrabad": ["Sikandrabad", "Sikanderabad", "Sikanderabad APMC", "Sikandrabad APMC"],
    "Siyana": ["Siyana", "Siyana APMC"],
  },
  "Chandauli": {
    "Chandauli": ["Chandauli", "Chandoli", "Chandoli APMC", "Chandauli APMC"],
  },
  "Chitrakoot": {
    "Karwi": ["Karwi", "Karvi", "Karvi APMC", "Karwi APMC"],
    "Mau (Chitrakoot)": [
      "Mau (Chitrakoot)",
      "Mau(Chitrakut)",
      "Mau (Chitrakut)",
      "Mau(Chitrakut) APMC",
      "Mau (Chitrakoot) APMC",
    ],
  },
  "Deoria": {
    "Barhaj": ["Barhaj", "Barhaj APMC"],
    "Deoria": ["Deoria", "Devariya", "Devariya APMC", "Deoria APMC"],
  },
  "Etah": {
    "Aliganj": ["Aliganj", "Aliganj APMC"],
    "Awagarh": ["Awagarh", "Awagarh APMC"],
    "Etah": ["Etah", "Etah APMC"],
  },
  "Etawah": {
    "Bharthana": ["Bharthana", "Bharthna", "Bharthna APMC", "Bharthana APMC"],
    "Etawah": ["Etawah", "Etawah APMC"],
    "Jaswantnagar": ["Jaswantnagar", "Jasvantnagar", "Jasvantnagar APMC", "Jaswantnagar APMC"],
  },
  "Farrukhabad": {
    "Farrukhabad": ["Farrukhabad", "Farukhabad", "Farukhabad APMC", "Farrukhabad APMC"],
    "Kaimganj": ["Kaimganj", "Kayamganj", "Kayamganj APMC", "Kaimganj APMC"],
    "Kamalganj": ["Kamalganj", "Kamlaganj", "Kamlaganj APMC", "Kamalganj APMC"],
    "Mohammadabad": ["Mohammadabad", "Mohamadabad", "Mohamadabad APMC", "Mohammadabad APMC"],
  },
  "Fatehpur": {
    "Bindki": ["Bindki", "Bindki APMC"],
    "Fatehpur": ["Fatehpur", "Fatehpur APMC"],
    "Jahanabad": ["Jahanabad", "Jahanabad APMC", "Kora Jahanabad"],
    "Khaga": ["Khaga", "Khaga APMC"],
    "Kishunpur": ["Kishunpur", "Kishunpur APMC"],
  },
  "Firozabad": {
    "Firozabad": ["Firozabad", "Firozabad APMC"],
    "Shikohabad": ["Shikohabad", "Shikohabad APMC"],
    "Sirsaganj": ["Sirsaganj", "Sirsaganj APMC"],
    "Tundla": ["Tundla", "Tundla APMC"],
  },
  "Gautam Buddha Nagar (Noida)": {
    "Dadri": ["Dadri", "Dadri APMC", "DADRI APMC"],
    "Dankaur": ["Dankaur", "Dankaur APMC"],
    "Jewar": ["Jewar", "Jewar APMC"],
    "Noida": ["Noida", "Noida APMC"],
  },
  "Ghaziabad": {
    "Ghaziabad": ["Ghaziabad", "Ghaziabad APMC"],
    "Muradnagar": ["Muradnagar", "Muradnagar APMC"],
  },
  "Ghazipur": {
    "Ghazipur": ["Ghazipur", "Gazipur", "Gazipur APMC", "Ghazipur APMC"],
    "Jangipur": ["Jangipur", "Jangipura", "Jangipura APMC", "Jangipur APMC"],
    "Saidpur": ["Saidpur", "Saidpur APMC"],
    "Yusufpur": ["Yusufpur", "Yusufpur APMC"],
    "Zamania": ["Zamania", "Jamanian", "Jamanian APMC", "Zamania APMC"],
  },
  "Gonda": {
    "Colonelganj": ["Colonelganj", "Colonelganj APMC", "Karnailganj", "Karnailganj APMC"],
    "Gonda": ["Gonda", "Gonda APMC"],
    "Nawabganj": ["Nawabganj", "Nawabganj APMC"],
  },
  "Gorakhpur": {
    "Chauri Chaura": ["Chauri Chaura", "Chorichora", "Chorichora APMC", "Chauri Chaura APMC"],
    "Gorakhpur": ["Gorakhpur", "Gorakhpur APMC"],
    "Sahjanwa": ["Sahjanwa", "Sehjanwa", "Sehjanwa APMC", "Sahjanwa APMC"],
  },
  "Hamirpur": {
    "Bharuasumerpur": ["Bharuasumerpur", "Bharuasumerpur APMC", "Sumerpur"],
    "Hamirpur": ["Hamirpur", "Hamirpur APMC"],
    "Kurara": ["Kurara", "Kurara APMC"],
    "Maudaha": ["Maudaha", "Maudaha APMC"],
    "Muskara": ["Muskara", "Muskara APMC"],
    "Raath": ["Raath", "Raath APMC", "Rath", "Rath APMC"],
  },
  "Hapur": {
    "Hapur": ["Hapur", "Hapur APMC"],
  },
  "Hardoi": {
    "Hardoi": ["Hardoi", "Hardoi APMC"],
    "Madhoganj": ["Madhoganj", "Madhoganj APMC"],
    "Sandi": ["Sandi", "Sandi APMC"],
    "Sandila": ["Sandila", "Sandila APMC"],
    "Shahabad (New Mandi)": [
      "Shahabad (New Mandi)",
      "Shahabad(New Mandi)",
      "Shahabad(new Mandi)",
      "Shahabad(New Mandi) APMC",
      "Shahabad (New Mandi) APMC",
    ],
  },
  "Hathras": {
    "Hathras": ["Hathras", "Haathras", "Haathras APMC", "Hathras APMC"],
    "Sadabad": ["Sadabad", "Shadabad", "Shadabad APMC", "Sadabad APMC"],
    "Sikandra Rao": ["Sikandra Rao", "Sikandraraau", "Sikandraraau APMC", "Sikandra Rao APMC"],
  },
  "Jalaun": {
    "Ait": ["Ait", "Ait APMC"],
    "Jalaun": ["Jalaun", "Jalaun APMC"],
    "Kadaura": ["Kadaura", "Kadaura APMC"],
    "Kalpi": ["Kalpi", "Kalpi APMC"],
    "Konch": ["Konch", "Konch APMC"],
    "Madhogarh": ["Madhogarh", "Madhogarh APMC"],
    "Orai": ["Orai", "Orai APMC"],
  },
  "Jaunpur": {
    "Jaunpur": ["Jaunpur", "Jaunpur APMC"],
    "Mungra Badshahpur": [
      "Mungra Badshahpur",
      "Mugrabaadshahpur",
      "Mugrabaadshahpur APMC",
      "Mungra Badshahpur APMC",
    ],
    "Shahganj": ["Shahganj", "Shahganj APMC"],
  },
  "Jhansi": {
    "Barua Sagar": ["Barua Sagar", "Baruwasagar", "Baruwasagar APMC", "Barua Sagar APMC"],
    "Chirgaon": ["Chirgaon", "Chirgaon APMC"],
    "Gursarai": ["Gursarai", "Gurusarai", "Gurusarai APMC", "Gursarai APMC"],
    "Jhansi": ["Jhansi", "Jhansi APMC"],
    "Jhansi (Grain)": ["Jhansi (Grain)", "Jhansi(Grain)", "Jhansi (Grain) APMC"],
    "Mauranipur": ["Mauranipur", "Mauranipur APMC"],
    "Moth": ["Moth", "Moth APMC"],
  },
  "Kannauj": {
    "Chhibramau": ["Chhibramau", "Chhibramau APMC"],
    "Kannauj": ["Kannauj", "Kannauj APMC"],
  },
  "Kanpur Dehat": {
    "Jhinjhak": ["Jhinjhak", "Jhijhank", "Jhijhank APMC", "Jhinjhak APMC"],
    "Pukhrayan": ["Pukhrayan", "Pukharayan", "Pukharayan APMC", "Pukhrayan APMC"],
    "Rura": ["Rura", "Rura APMC"],
  },
  "Kanpur Nagar": {
    "Baripal": ["Baripal", "Baripaal", "Baripaal APMC", "Varipaal", "Varipaal APMC"],
    "Choubepur": ["Choubepur", "Choubepur APMC"],
    "Kanpur (Grain)": ["Kanpur (Grain)", "Kanpur(Grain)", "Kanpur(Grain) APMC", "Kanpur"],
    "Uttaripura": ["Uttaripura", "Uttaripura APMC"],
  },
  "Kasganj": {
    "Ganj Dundwara": ["Ganj Dundwara", "Ganj Dundwara APMC"],
    "Kasganj": ["Kasganj", "Kasganj APMC"],
  },
  "Kaushambi": {
    "Ajuha": ["Ajuha", "Ajuha APMC"],
    "Bharwari": ["Bharwari", "Bharwari APMC"],
    "Manjhanpur": ["Manjhanpur", "Manjhanpur APMC"],
  },
  "Kheri (Lakhimpur)": {
    "Golagokarnath": ["Golagokarnath", "Golagokarnath APMC", "Gola Gokarannath"],
    "Lakhimpur": ["Lakhimpur", "Lakhimpur APMC"],
    "Maigalganj": ["Maigalganj", "Maigalganj APMC"],
    "Mohammadi": ["Mohammadi", "Mohammdi", "Mohammdi APMC", "Mohammadi APMC"],
    "Paliakala": ["Paliakala", "Paliakala APMC", "Palia Kalan"],
    "Tikunia": ["Tikunia", "Tikonia", "Tikonia APMC", "Tikunia APMC"],
  },
  "Kushinagar": {
    "Kushinagar": ["Kushinagar", "Kushinagar APMC", "Padrauna"],
    "Tamkuhi Road": ["Tamkuhi Road", "Tamkuhi road", "Tamkuhi road APMC", "Tamkuhi Road APMC"],
  },
  "Lalitpur": {
    "Lalitpur": ["Lalitpur", "Lalitpur APMC"],
    "Mehrauni": ["Mehrauni", "Mehrauni APMC", "Mahroni"],
  },
  "Lucknow": {
    "Banthra": ["Banthra", "Banthara", "Banthara APMC", "Banthra APMC"],
    "Lucknow": ["Lucknow", "Lucknow APMC"],
  },
  "Maharajganj": {
    "Anandnagar": ["Anandnagar", "Anandnagar APMC"],
    "Gadaura": ["Gadaura", "Gadaura APMC"],
    "Maharajganj": ["Maharajganj", "Mahrajganj", "Maharajganj APMC"],
    "Nautanwa": ["Nautanwa", "Nautnava", "Nautnava APMC", "Nautanwa APMC"],
    "Partawal": ["Partawal", "Partaval", "Partaval APMC", "Partawal APMC"],
  },
  "Mahoba": {
    "Charkhari": ["Charkhari", "Charkhari APMC"],
    "Mahoba": ["Mahoba", "Mahoba APMC"],
    "Panwari": ["Panwari", "Panwari APMC"],
  },
  "Mainpuri": {
    "Bewar": ["Bewar", "Bewar APMC"],
    "Ghiraur": ["Ghiraur", "Ghiraur APMC", "Ghiror"],
    "Mainpuri": ["Mainpuri", "Mainpuri APMC"],
  },
  "Mathura": {
    "Kosi Kalan": ["Kosi Kalan", "Kosikalan", "Kosikalan APMC", "Kosi Kalan APMC"],
    "Mathura": ["Mathura", "Mathura APMC"],
  },
  "Mau": {
    "Dohrighat": ["Dohrighat", "Doharighat", "Doharighat APMC", "Dohrighat APMC"],
    "Kopaganj": ["Kopaganj", "Kopaganj APMC"],
  },
  "Meerut": {
    "Mawana": ["Mawana", "Mawana APMC"],
    "Meerut": ["Meerut", "Meerut APMC"],
    "Parikshitgarh": ["Parikshitgarh", "Parikshitgarh APMC"],
    "Sardhana": ["Sardhana", "Sardhana APMC"],
  },
  "Mirzapur": {
    "Ahraura": ["Ahraura", "Ahirora", "Ahirora APMC", "Ahraura APMC"],
    "Mirzapur": ["Mirzapur", "Mirzapur APMC"],
  },
  "Moradabad": {
    "Moradabad": ["Moradabad", "Muradabad", "Muradabad APMC", "Moradabad APMC"],
  },
  "Muzaffarnagar": {
    "Khatauli": ["Khatauli", "Khatauli APMC"],
    "Muzaffarnagar": [
      "Muzaffarnagar",
      "Muzzafarnagar",
      "Muzzafarnagar APMC",
      "Muzaffarnagar APMC",
    ],
    "Shahpur": ["Shahpur", "Shahpur APMC"],
  },
  "Pilibhit": {
    "Bilsanda": ["Bilsanda", "Billsadda", "Billsadda APMC", "Bilsanda APMC"],
    "Bisalpur": ["Bisalpur", "Bishalpur", "Bishalpur APMC", "Vishalpur", "Vishalpur APMC"],
    "Pilibhit": ["Pilibhit", "Pilibhit APMC", "Pillibhit"],
    "Puranpur": ["Puranpur", "Puranpur APMC"],
  },
  "Pratapgarh": {
    "Pratapgarh": ["Pratapgarh", "Pratapgarh APMC"],
  },
  "Prayagraj (Allahabad)": {
    "Jasra": ["Jasra", "Jasra APMC"],
    "Lediyari": ["Lediyari", "Lediyari APMC"],
    "Prayagraj": ["Prayagraj", "Prayagraj APMC", "Allahabad", "Allahabad APMC"],
    "Sirsa": ["Sirsa", "Sirsa APMC"],
  },
  "Raebareli": {
    "Bachhrawan": ["Bachhrawan", "Bachranwa", "Bachranwa APMC", "Bachhrawan APMC"],
    "Jais": ["Jais", "Jayas", "Jayas APMC", "Jais APMC"],
    "Lalganj": ["Lalganj", "Lalganj APMC"],
    "Raebareli": [
      "Raebareli",
      "Raebarelli",
      "Raibareilly",
      "Raibareilly APMC",
      "Rae Bareli",
      "Raebareli APMC",
    ],
    "Salon": ["Salon", "Salon APMC"],
  },
  "Rampur": {
    "Bilaspur": ["Bilaspur", "Bilaspur APMC", "Vilaspur", "Vilaspur APMC"],
    "Milak": ["Milak", "Milak APMC"],
    "Rampur": ["Rampur", "Rampur APMC"],
    "Shahabad": ["Shahabad", "Shahabad APMC"],
    "Tanda (Rampur)": [
      "Tanda (Rampur)",
      "Tanda(Rampur)",
      "Tanda(rampur)",
      "Tanda(Rampur) APMC",
      "Tanda (Rampur) APMC",
    ],
  },
  "Saharanpur": {
    "Chhutmalpur": ["Chhutmalpur", "Chutmalpur", "Chutmalpur APMC", "CHHUTMALPUR APMC"],
    "Deoband": ["Deoband", "Deoband APMC"],
    "Gangoh": ["Gangoh", "Gangoh APMC"],
    "Nakur": ["Nakur", "Nakur APMC"],
    "Nanauta": ["Nanauta", "Nanuta", "Nanuta APMC", "Nanauta APMC"],
    "Rampur Maniharan": [
      "Rampur Maniharan",
      "Rampurmaniharan",
      "Rampurmaniharan APMC",
      "Rampur Maniharan APMC",
    ],
    "Saharanpur": ["Saharanpur", "Saharanpur APMC"],
    "Sultanpur Chilkana": [
      "Sultanpur Chilkana",
      "Sultanpurchilkana",
      "Sultanpurchilkana APMC",
      "Sultanpur Chilkana APMC",
    ],
  },
  "Sambhal": {
    "Babrala": ["Babrala", "Babrala APMC"],
    "Bahjoi": ["Bahjoi", "Bhehjoi", "Bhehjoi APMC", "Bahjoi APMC"],
    "Chandausi": ["Chandausi", "Chandausi APMC"],
    "Sambhal": ["Sambhal", "Sambhal APMC"],
  },
  "Sant Kabir Nagar": {
    "Khalilabad": ["Khalilabad", "Khalilabad APMC"],
  },
  "Shahjahanpur": {
    "Badda": ["Badda", "Badda APMC"],
    "Jalalabad": ["Jalalabad", "Jalalabad APMC"],
    "Meeranpur Katra": ["Meeranpur Katra", "Meeranpur Katra APMC", "Miranpur Katra"],
    "Powayan": ["Powayan", "Powayan APMC", "Puwaha", "Puwaha APMC"],
    "Shahjahanpur": ["Shahjahanpur", "Shahjahanpur APMC"],
    "Tilhar": ["Tilhar", "Tilhar APMC"],
  },
  "Shamli": {
    "Kairana": ["Kairana", "Kairana APMC"],
    "Kandhla": ["Kandhla", "Khandhla", "Khandhla APMC", "Kandhla APMC"],
    "Shamli": ["Shamli", "Shamli APMC"],
    "Thana Bhawan": [
      "Thana Bhawan",
      "Thanabhavan",
      "Thanabhawan",
      "Thanabhavan APMC",
      "Thanabhawan APMC",
      "Thana Bhawan APMC",
    ],
  },
  "Shravasti": {
    "Bhinga": ["Bhinga", "Bhinga APMC"],
  },
  "Siddharthnagar": {
    "Bansi": ["Bansi", "Bansi APMC", "Wansi", "Wansi APMC"],
    "Naugarh": ["Naugarh", "Naugarh APMC"],
    "Sahiyapur": ["Sahiyapur", "Sahiyapur APMC"],
    "Shohratgarh": ["Shohratgarh", "Shohratgarh APMC"],
  },
  "Sitapur": {
    "Biswan": ["Biswan", "Viswan", "Viswan APMC", "Biswan APMC"],
    "Hargaon (Laharpur)": ["Hargaon (Laharpur)", "Hargaon (Laharpur) APMC"],
    "Mahmudabad": ["Mahmudabad", "Mehmoodabad", "Mehmoodabad APMC", "Mahmudabad APMC"],
    "Maholi": ["Maholi", "Maholi APMC"],
    "Misrikh": ["Misrikh", "Mishrit", "Mishrit APMC", "Misrikh APMC"],
    "Sidhauli": ["Sidhauli", "Sidhauli APMC"],
    "Sitapur": ["Sitapur", "Sitapur APMC"],
  },
  "Sonbhadra": {
    "Dudhi": ["Dudhi", "Duddhi", "Dudhi APMC"],
    "Robertsganj": ["Robertsganj", "Robertsganj APMC"],
  },
  "Sultanpur": {
    "Sultanpur": ["Sultanpur", "Sultanpur APMC"],
  },
  "Unnao": {
    "Bangarmau": ["Bangarmau", "Bangarmau APMC"],
    "Purwa": ["Purwa", "Purwa APMC"],
    "Unnao": ["Unnao", "Unnao APMC"],
  },
  "Varanasi": {
    "Varanasi": ["Varanasi", "Varanasi APMC"],
    "Varanasi (F&V)": [
      "Varanasi (F&V)",
      "Varanasi(F&V)",
      "Varanasi(f&v)",
      "Varanasi(F&V) APMC",
      "Varanasi (F&V) APMC",
    ],
  },
};

const UTTAR_PRADESH_DATAGOV_MARKET_EXACT = {
  "Ahraura": "Ahirora",
  "Anupshahr": "Anoop Shahar",
  "Aonla": "Anwala",
  "Bachhrawan": "Bachranwa",
  "Baghpat": "Bagpat",
  "Baheri": "Bahedi",
  "Bahjoi": "Bhehjoi",
  "Bansi": "Wansi",
  "Banthra": "Banthara",
  "Baripal": "Varipaal",
  "Barua Sagar": "Baruwasagar",
  "Belthara Road": "Vilthararoad",
  "Bharthana": "Bharthna",
  "Bijnor": "Bijnaur",
  "Bilaspur": "Vilaspur",
  "Bilsanda": "Billsadda",
  "Bisalpur": "Vishalpur",
  "Bisauli": "Visoli",
  "Biswan": "Viswan",
  "Budaun": "Badayoun",
  "Bulandshahr": "Buland Shahr",
  "Chandauli": "Chandoli",
  "Chandpur": "Chaandpur",
  "Chauri Chaura": "Chorichora",
  "Chhutmalpur": "Chutmalpur",
  "Chitbara Gaon": "Chitwadagaon",
  "Colonelganj": "Karnailganj",
  "Deoria": "Devariya",
  "Dibai": "Divai",
  "Dohrighat": "Doharighat",
  "Farrukhabad": "Farukhabad",
  "Ghazipur": "Gazipur",
  "Gulaothi": "Gulavati",
  "Gursarai": "Gurusarai",
  "Hathras": "Haathras",
  "Islamnagar": "Islam Nagar APMC",
  "Jais": "Jayas",
  "Jangipur": "Jangipura",
  "Jaswantnagar": "Jasvantnagar",
  "Jhinjhak": "Jhijhank",
  "Kaimganj": "Kayamganj",
  "Kamalganj": "Kamlaganj",
  "Kandhla": "Khandhla",
  "Kanpur (Grain)": "Kanpur(Grain)",
  "Karwi": "Karvi",
  "Khekda": "Khekda",
  "Kosi Kalan": "Kosikalan",
  "Mahmudabad": "Mehmoodabad",
  "Mau (Chitrakoot)": "Mau(Chitrakut)",
  "Misrikh": "Mishrit APMC",
  "Mohammadabad": "Mohamadabad",
  "Mohammadi": "Mohammdi",
  "Moradabad": "Muradabad",
  "Mungra Badshahpur": "Mugrabaadshahpur",
  "Muzaffarnagar": "Muzzafarnagar",
  "Nanauta": "Nanuta APMC",
  "Nanpara": "Naanpara",
  "Nautanwa": "Nautnava",
  "Partawal": "Partaval",
  "Powayan": "Puwaha",
  "Pukhrayan": "Pukharayan",
  "Raebareli": "Raibareilly",
  "Rampur Maniharan": "Rampurmaniharan",
  "Rasra": "Rasda",
  "Sadabad": "Shadabad",
  "Sahaswan": "Shahaswan",
  "Sahjanwa": "Sehjanwa",
  "Shahabad (New Mandi)": "Shahabad(New Mandi)",
  "Shamshabad": "Samsabad",
  "Shikarpur": "Sikarpur",
  "Sikandra Rao": "Sikandraraau",
  "Sikandrabad": "Sikanderabad",
  "Sultanpur Chilkana": "Sultanpurchilkana",
  "Tamkuhi Road": "Tamkuhi road",
  "Tanda (Rampur)": "Tanda(Rampur)",
  "Thana Bhawan": "Thanabhavan",
  "Tikunia": "Tikonia",
  "Varanasi (F&V)": "Varanasi(F&V)",
  "Zamania": "Jamanian",
};

const stripUpApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const UP_BY_DISTRICT_KEY = new Map();
const UP_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(UTTAR_PRADESH_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeUpKey(a);
      const ks = normalizeUpKey(stripUpApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!UP_OWNER_BY_MARKET_KEY.has(kk)) UP_OWNER_BY_MARKET_KEY.set(kk, new Set());
        UP_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  UP_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredUttarPradeshMarket = (rawMarket, canonDist = "") => {
  const k = normalizeUpKey(rawMarket);
  const ks = normalizeUpKey(stripUpApmc(rawMarket));
  if (!k) return true;
  if (UP_CROSS_STATE_IGNORED_MARKETS.has(k) || UP_CROSS_STATE_IGNORED_MARKETS.has(ks)) {
    return true;
  }
  if (canonDist) {
    const dk = normalizeUpKey(canonDist);
    const blocked = UP_IGNORED_MARKETS_BY_DISTRICT.get(dk);
    if (blocked && (blocked.has(k) || blocked.has(ks))) return true;
  }
  return false;
};

const canonicalizeUttarPradeshMarket = (canonDist, rawMarket) => {
  if (isIgnoredUttarPradeshMarket(rawMarket, canonDist)) return "";
  const stripped = stripUpApmc(rawMarket);
  const fullKey = normalizeUpKey(rawMarket);
  const strippedKey = normalizeUpKey(stripped);

  const distEntry = UP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    UP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    UP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = UP_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped || String(rawMarket || "").trim();
};

const resolveUttarPradeshOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredUttarPradeshMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeUpKey(rawMarket);
  const strippedKey = normalizeUpKey(stripUpApmc(rawMarket));
  const owners =
    UP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    UP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToUttarPradeshDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredUttarPradeshMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeUpKey(rawMarket);
  const strippedKey = normalizeUpKey(stripUpApmc(rawMarket));
  const distEntry = UP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    UP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    UP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getUttarPradeshMarketsForDistrict = (canonDist) => {
  const distEntry = UP_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getUttarPradeshMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeUttarPradeshMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = UP_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const base = stripUpApmc(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, base, `${base} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getUttarPradeshQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeUttarPradeshMarket(canonDist, rawMarket) : "";
  const extraDist = UTTAR_PRADESH_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? UTTAR_PRADESH_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getUttarPradeshDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && UTTAR_PRADESH_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return UTTAR_PRADESH_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return UTTAR_PRADESH_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getUttarPradeshDataGovMarket = (_canonDist, canonMarket) =>
  UTTAR_PRADESH_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  UTTAR_PRADESH_CANONICAL_DISTRICTS,
  UTTAR_PRADESH_DISTRICT_ALIASES,
  UTTAR_PRADESH_DISTRICT_MARKETS,
  isIgnoredUttarPradeshMarket,
  canonicalizeUttarPradeshMarket,
  resolveUttarPradeshOwnerDistrict,
  belongsToUttarPradeshDistrict,
  getUttarPradeshMarketsForDistrict,
  getUttarPradeshMarketAliases,
  getUttarPradeshQueryDistrictsForMarket,
  getUttarPradeshDataGovDistricts,
  getUttarPradeshDataGovMarket,
};
