// Authoritative Andhra Pradesh (28 Districts post-Dec 2025 reorganization)
// District & Market catalog, legacy parent-district fallback resolution, and alias tables.

const normalizeApKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const AP_CANONICAL_DISTRICTS = [
  "Alluri Sitharama Raju",
  "Anakapalli",
  "Ananthapuramu",
  "Annamayya",
  "Bapatla",
  "Chittoor",
  "Dr. B.R. Ambedkar Konaseema",
  "East Godavari",
  "Eluru",
  "Guntur",
  "Kakinada",
  "Krishna",
  "Kurnool",
  "Markapuram",
  "Nandyal",
  "NTR",
  "Palnadu",
  "Parvathipuram Manyam",
  "Polavaram",
  "Prakasam",
  "Sri Potti Sriramulu Nellore",
  "Sri Sathya Sai",
  "Srikakulam",
  "Tirupati",
  "Visakhapatnam",
  "Vizianagaram",
  "West Godavari",
  "YSR Kadapa",
];

const AP_DISTRICT_ALIASES = {
  "Anakapalli": ["Anakapalli", "Anakapally"],
  "Ananthapuramu": ["Ananthapuramu", "Anantapur", "Ananthapur", "Anantapuram"],
  "Chittoor": ["Chittoor", "Chittor"],
  "Dr. B.R. Ambedkar Konaseema": [
    "Dr. B.R. Ambedkar Konaseema",
    "Dr.B.R.A.Konaseema",
    "Dr B R Ambedkar Konaseema",
    "Konaseema",
    "B.R. Ambedkar Konaseema",
    "Ambedkar Konaseema",
  ],
  "Sri Potti Sriramulu Nellore": [
    "Sri Potti Sriramulu Nellore",
    "SPSR Nellore",
    "S.P.S.R. Nellore",
    "S.P.S.R Nellore",
    "Nellore",
  ],
  "Tirupati": ["Tirupati", "Tirupathi"],
  "Vizianagaram": ["Vizianagaram", "Vijayanagaram"],
  "YSR Kadapa": ["YSR Kadapa", "Y.S.R. Kadapa", "Cuddapah", "Kadapa", "YSR", "Y.S.R."],
};

// Preferred district string order when querying Data.gov.in APIs
const AP_DATAGOV_DISTRICT_QUERIES = {
  "Anakapalli": ["Anakapally", "Anakapalli"],
  "Ananthapuramu": ["Ananthapuramu", "Anantapur"],
  "Annamayya": ["Annamayya", "Chittor", "Cuddapah"],
  "Bapatla": ["Bapatla", "Guntur", "Prakasam"],
  "Chittoor": ["Chittor", "Chittoor"],
  "Dr. B.R. Ambedkar Konaseema": ["Dr.B.R.A.Konaseema", "Dr. B.R. Ambedkar Konaseema", "East Godavari"],
  "East Godavari": ["East Godavari", "West Godavari"],
  "Eluru": ["Eluru", "West Godavari", "Krishna"],
  "Kakinada": ["Kakinada", "East Godavari"],
  "Markapuram": ["Markapuram", "Prakasam"],
  "Nandyal": ["Nandyal", "Kurnool"],
  "NTR": ["NTR", "Krishna"],
  "Palnadu": ["Palnadu", "Guntur"],
  "Parvathipuram Manyam": ["Parvathipuram Manyam", "Vijayanagaram", "Srikakulam"],
  "Polavaram": ["Polavaram", "Alluri Sitharama Raju"],
  "Prakasam": ["Prakasam", "Bapatla"],
  "Sri Potti Sriramulu Nellore": ["SPSR Nellore", "Nellore", "Tirupathi", "Sri Potti Sriramulu Nellore"],
  "Sri Sathya Sai": ["Sri Sathya Sai", "Anantapur", "Ananthapuramu"],
  "Tirupati": ["Tirupathi", "Tirupati", "Chittor", "Nellore", "Cuddapah"],
  "Vizianagaram": ["Vijayanagaram", "Vizianagaram", "Srikakulam"],
  "YSR Kadapa": ["YSR Kadapa", "Cuddapah", "Annamayya"],
};

// Complete Telangana district keys (historical pre-2014 AP records belong to Telangana, never AP dropdowns)
const TELANGANA_FORMER_AP_DISTRICTS = new Set([
  "adilabad",
  "asifabad",
  "bhadradrikothagudem",
  "bhupalapally",
  "hanamkonda",
  "hanumakonda",
  "hyderabad",
  "jagityal",
  "jagtial",
  "jangaon",
  "jayashankarbhupalpally",
  "jogulambagadwal",
  "kamareddy",
  "karimnagar",
  "khammam",
  "komarambheemasifabad",
  "kumurambheemasifabad",
  "mahabubabad",
  "mahabubnagar",
  "mahbubnagar",
  "mancherial",
  "medak",
  "medchalmalkajgiri",
  "mulugu",
  "nagarkurnool",
  "nalgonda",
  "narayanpet",
  "nirmal",
  "nizamabad",
  "peddapalli",
  "rajannasiricilla",
  "rajannasircilla",
  "rangareddy",
  "sangareddy",
  "siddipet",
  "suryapet",
  "vikarabad",
  "wanaparthy",
  "warangal",
  "warangalrural",
  "warangalurban",
  "yadadribhuvanagiri",
]);

/**
 * Clean canonical markets per current Andhra Pradesh district (28 districts), mapped to all known
 * Agmarknet / eNAM / Data.gov.in / MongoDB aliases.
 */
const AP_DISTRICT_MARKETS = {
  "Alluri Sitharama Raju": {
    "Araku Valley": ["Araku Valley", "Araku Valley APMC"],
    "Chintapalli": ["Chintapalli", "Chintapalli APMC", "Chintapally", "Chintapally APMC"],
    "Paderu": ["Paderu", "Paderu APMC"],
  },
  "Anakapalli": {
    "Anakapalli": ["Anakapalli", "Anakapalli APMC", "Anakapally", "Anakapally APMC"],
    "Chodavaram": ["Chodavaram", "Chodavaram APMC"],
    "Madugula": ["Madugula", "Madugula APMC"],
    "Narsipatnam": ["Narsipatnam", "Narsipatnam APMC"],
    "Payakaraopeta": ["Payakaraopeta", "Payakaraopeta APMC"],
    "Yellamanchili": ["Yellamanchili", "Yellamanchili APMC"],
  },
  "Ananthapuramu": {
    "Anantapur": ["Anantapur", "Anantapur APMC"],
    "Gooty": ["Gooty", "Gooty APMC", "Gooti", "Gooti APMC"],
    "Guntakal": ["Guntakal", "Guntakal APMC"],
    "Kalyandurg": ["Kalyandurg", "Kalyandurg APMC"],
    "Rapthadu": ["Rapthadu", "Rapthadu APMC"],
    "Rayadurg": ["Rayadurg", "Rayadurg APMC", "RAYADURG APMC"],
    "Singanamala": ["Singanamala", "Singanamala APMC"],
    "Tadipatri": ["Tadipatri", "Tadipatri APMC"],
    "Uravakonda": ["Uravakonda", "Uravakonda APMC", "Urvakonda", "Urvakonda APMC"],
  },
  "Annamayya": {
    "B. Kothakota (Angallu)": [
      "B. Kothakota (Angallu)",
      "B.Kothakota H/Q Angallu",
      "B. Kothakota",
      "B.Kothakota",
    ],
    "Guramkonda": [
      "Guramkonda",
      "Guramkonda APMC",
      "Guramkonda Sub-yard of AMC Valmikipuram",
    ],
    "Kalikiri": ["Kalikiri", "Kalikiri APMC"],
    "Lakkireddipally": ["Lakkireddipally", "Lakkireddipally APMC", "Lakkireddipalli"],
    "Madanapalle": ["Madanapalle", "Madanapalle APMC", "Madanapalli", "Madanapalli APMC"],
    "Mulakalacheruvu": ["Mulakalacheruvu", "Mulakalacheruvu APMC"],
    "Piler": ["Piler", "Piler APMC", "Pileru", "Pileru APMC"],
    "Punganur": ["Punganur", "Punganur APMC"],
    "Rayachoti": ["Rayachoti", "Rayachoti APMC"],
    "Somala": ["Somala", "Somala APMC"],
    "Valmikipuram": ["Valmikipuram", "Valmikipuram APMC", "Vayalapadu", "Vayalpadu"],
  },
  "Bapatla": {
    "Bapatla": ["Bapatla", "Bapatla APMC"],
    "Chirala": ["Chirala", "Chirala APMC"],
    "Kuchinapudi": ["Kuchinapudi", "Kuchinapudi APMC"],
    "Parchur": ["Parchur", "Parchur APMC"],
    "Repalle": ["Repalle", "Repalle APMC", "Repalli", "Repalli APMC"],
    "Vemuru": ["Vemuru", "Vemuru APMC"],
  },
  "Chittoor": {
    "Bangarupalem": ["Bangarupalem", "Bangarupalem APMC", "Bangarupalyam", "Bangarupalyam APMC"],
    "Chittoor": ["Chittoor", "Chittoor APMC", "Chittor"],
    "Kuppam": ["Kuppam", "Kuppam APMC"],
    "Nagari": ["Nagari", "Nagari APMC"],
    "Palamaner": ["Palamaner", "Palamaner APMC", "Palamaneru"],
    "Penumuru": ["Penumuru", "Penumuru APMC"],
    "S.R. Puram": ["S.R. Puram", "S.R.Puram", "S.R.Puram APMC", "S. R. Puram APMC"],
    "V. Kota": [
      "V. Kota",
      "V.Kota",
      "V.Kota Mkt.Yard",
      "V. Kota Mkt. Yard",
      "V. Kota Sub-yard of AMC Palamaneru",
    ],
    "Vepanjari": ["Vepanjari", "Vepanjari APMC"],
  },
  "Dr. B.R. Ambedkar Konaseema": {
    "Alamuru": ["Alamuru", "Alamuru APMC"],
    "Allavaram": ["Allavaram", "Allavaram APMC"],
    "Amalapuram": ["Amalapuram", "Amalapuram APMC"],
    "Ambajipeta": ["Ambajipeta", "Ambajipeta APMC"],
    "Kothapeta": ["Kothapeta", "Kothapeta APMC"],
    "Mummidivaram": ["Mummidivaram", "Mummidivaram APMC"],
    "Nagaram": ["Nagaram", "Nagaram APMC"],
    "Ramachandrapuram": ["Ramachandrapuram", "Ramachandrapuram APMC"],
    "Ravulapalem": [
      "Ravulapalem",
      "Ravulapalem APMC",
      "Ravulapelem",
      "Ravulapelem APMC",
      "Ravulapalem (Kothapeta APMC)",
    ],
    "Razole": ["Razole", "Razole APMC"],
  },
  "East Godavari": {
    "Anaparthy": ["Anaparthy", "Anaparthy APMC"],
    "Gopalapuram": ["Gopalapuram", "Gopalapuram APMC", "Gopalavaram"],
    "Kovvur": ["Kovvur", "Kovvur APMC"],
    "Mandapeta": ["Mandapeta", "Mandapeta APMC"],
    "Nidadavolu": ["Nidadavolu", "Nidadavolu APMC"],
    "Rajahmundry": ["Rajahmundry", "Rajahmundry APMC", "Rajamahendravaram"],
    "Rajanagaram": ["Rajanagaram", "Rajanagaram APMC"],
  },
  "Eluru": {
    "Bhimadole": ["Bhimadole", "Bhimadole APMC"],
    "Chintalapudi": ["Chintalapudi", "Chintalapudi APMC"],
    "Denduluru": ["Denduluru", "Denduluru APMC"],
    "Eluru": ["Eluru", "Eluru APMC"],
    "Kaikaluru": ["Kaikaluru", "Kaikaluru APMC"],
    "Kalidindi": ["Kalidindi", "Kalidindi APMC"],
    "Nuzvid": ["Nuzvid", "Nuzvid APMC"],
    "Polavaram": ["Polavaram", "Polavaram APMC"],
    "Unguturu": ["Unguturu", "Unguturu APMC", "Ungatur", "Ungatur APMC"],
  },
  "Guntur": {
    "Duggirala": ["Duggirala", "Duggirala APMC"],
    "Guntur": ["Guntur", "Guntur APMC"],
    "Mangalagiri": ["Mangalagiri", "Mangalagiri APMC"],
    "Phirangipuram": ["Phirangipuram", "Phirangipuram APMC"],
    "Ponnur": ["Ponnur", "Ponnur APMC"],
    "Tadikonda": ["Tadikonda", "Tadikonda APMC"],
    "Tenali": ["Tenali", "Tenali APMC"],
  },
  "Kakinada": {
    "Jaggampeta": ["Jaggampeta", "Jaggampeta APMC", "Jaggampet", "Jaggampet APMC"],
    "Kakinada": ["Kakinada", "Kakinada APMC", "Kakinada (Urban) APMC"],
    "Karapa": ["Karapa", "Karapa APMC"],
    "Peddapuram": ["Peddapuram", "Peddapuram APMC"],
    "Pithapuram": ["Pithapuram", "Pithapuram APMC"],
    "Prathipadu": ["Prathipadu", "Prathipadu APMC", "Prattipadu", "Prattipadu APMC"],
    "Samalkot": ["Samalkot", "Samalkot APMC"],
    "Sampara": ["Sampara", "Sampara APMC", "Sampara (Kakinada Rural) APMC"],
    "Tuni": ["Tuni", "Tuni APMC"],
  },
  "Krishna": {
    "Divi": ["Divi", "Divi APMC", "Divi (HQ-Avanigadda) APMC"],
    "Gannavaram": ["Gannavaram", "Gannavaram APMC"],
    "Ghantasala": ["Ghantasala", "Ghantasala APMC", "Ghantsala (HQ-Kodali) APMC"],
    "Gudivada": ["Gudivada", "Gudivada APMC", "Gudiwada"],
    "Gudlavalleru": ["Gudlavalleru", "Gudlavalleru APMC"],
    "Machilipatnam": ["Machilipatnam", "Machilipatnam APMC"],
    "Malleswaram": ["Malleswaram", "Malleswaram APMC", "Malleswaram (HQ-Bantumili) APMC"],
    "Movva": ["Movva", "Movva Hqs", "Movva APMC", "Movva (HQ-Kuchipudi) APMC"],
    "Pamarru": ["Pamarru", "Pamarru APMC"],
    "Pedana": ["Pedana", "Pedana APMC"],
    "Penamaluru": ["Penamaluru", "Penamaluru APMC", "Penamaluru (HQ-Kankipadu) APMC"],
    "Vuyyuru": ["Vuyyuru", "Vuyyuru APMC", "Vuyyur", "Vuyyur APMC"],
  },
  "Kurnool": {
    "Adoni": ["Adoni", "Adoni APMC"],
    "Alur": ["Alur", "Alur APMC"],
    "Kodumur": ["Kodumur", "Kodumur APMC"],
    "Kurnool": ["Kurnool", "Kurnool APMC"],
    "Mantralayam": ["Mantralayam", "Mantralayam APMC"],
    "Pattikonda": ["Pattikonda", "Pattikonda APMC"],
    "Yemmiganur": ["Yemmiganur", "Yemmiganur APMC"],
  },
  "Markapuram": {
    "Cumbum": ["Cumbum", "Cumbum APMC", "Cumbum(AP)", "Cumbum (AP)"],
    "Giddalur": ["Giddalur", "Giddalur APMC"],
    "Kanigiri": ["Kanigiri", "Kanigiri APMC"],
    "Markapur": ["Markapur", "Markapur APMC"],
    "Podili": ["Podili", "Podili APMC"],
    "Yerragondapalem": ["Yerragondapalem", "Yerragondapalem APMC"],
  },
  "Nandyal": {
    "Allagadda": ["Allagadda", "Allagadda APMC"],
    "Atmakur": ["Atmakur", "Atmakur APMC", "Atmakur (Nandyal District) APMC"],
    "Banaganapalli": ["Banaganapalli", "Banaganapalli APMC"],
    "Dhone": ["Dhone", "Dhone APMC"],
    "Koilkunta": ["Koilkunta", "Koilkunta APMC"],
    "Nandikotkur": ["Nandikotkur", "Nandikotkur APMC"],
    "Nandyal": ["Nandyal", "Nandyal APMC"],
    "Panyam": ["Panyam", "Panyam APMC"],
  },
  "NTR": {
    "Jaggayyapeta": ["Jaggayyapeta", "Jaggayyapeta APMC"],
    "Kanchikacherla": ["Kanchikacherla", "Kanchikacherla APMC", "Kanchekacherla", "Kanchekacherla APMC"],
    "Mylavaram": ["Mylavaram", "Mylavaram APMC"],
    "Nandigama": ["Nandigama", "Nandigama APMC"],
    "Tiruvuru": ["Tiruvuru", "Tiruvuru APMC"],
    "Vijayawada": ["Vijayawada", "Vijayawada APMC"],
  },
  "Palnadu": {
    "Chilakaluripet": ["Chilakaluripet", "Chilakaluripet APMC"],
    "Durgi": ["Durgi", "Durgi APMC"],
    "Gurazala": ["Gurazala", "Gurazala APMC"],
    "Ipur": ["Ipur", "Ipur APMC"],
    "Krosuru": ["Krosuru", "Krosuru APMC"],
    "Macherla": ["Macherla", "Macherla APMC", "Macharla", "Macharla APMC"],
    "Narasaraopet": ["Narasaraopet", "Narasaraopet APMC"],
    "Piduguralla": ["Piduguralla", "Pidugurala", "Pidugurala APMC", "Pidugurala(Palnadu)", "Pidugurala (Palnadu)"],
    "Rajupalem": ["Rajupalem", "Rajupalem APMC"],
    "Rompicherla": ["Rompicherla", "Rompicherla APMC"],
    "Sattenapalli": ["Sattenapalli", "Sattenapalli APMC"],
    "Vinukonda": ["Vinukonda", "Vinukonda APMC"],
  },
  "Parvathipuram Manyam": {
    "Kurupam": ["Kurupam", "Kurupam APMC"],
    "Palakonda": ["Palakonda", "Palakonda APMC"],
    "Parvathipuram": ["Parvathipuram", "Parvathipuram APMC"],
    "Salur": ["Salur", "Salur APMC", "Saluru", "Saluru APMC"],
  },
  "Polavaram": {
    "Rampachodavaram": ["Rampachodavaram", "Rampachodavaram APMC", "Rampachodvaram APMC", "Rampachodvaram"],
  },
  "Prakasam": {
    "Addanki": ["Addanki", "Addanki APMC"],
    "Darsi": ["Darsi", "Darsi APMC"],
    "Kandukur": ["Kandukur", "Kandukur APMC"],
    "Kondapi": ["Kondapi", "Kondapi APMC"],
    "Maddipadu": ["Maddipadu", "Maddipadu APMC"],
    "Martur": ["Martur", "Martur APMC"],
    "Ongole": ["Ongole", "Ongole APMC"],
    "Santhamaguluru": ["Santhamaguluru", "Santhamaguluru APMC"],
  },
  "Sri Potti Sriramulu Nellore": {
    "Atmakur": ["Atmakur", "Atmakur APMC", "Atmakur(SPS)", "Atmakur (SPS)", "Atmakur (SPSR Nellore District) APMC"],
    "Gudur": ["Gudur", "Gudur APMC"],
    "Kavali": ["Kavali", "Kavali APMC"],
    "Kovur": ["Kovur", "Kovur APMC"],
    "Nellore": ["Nellore", "Nellore APMC"],
    "Rapur": ["Rapur", "Rapur APMC"],
    "Sarvepalli": ["Sarvepalli", "Sarvepalli APMC"],
    "Udayagiri": ["Udayagiri", "Udayagiri APMC"],
  },
  "Sri Sathya Sai": {
    "Dharmavaram": ["Dharmavaram", "Dharmavaram APMC"],
    "Gorantla": ["Gorantla", "Gorantla APMC", "Gorantla  APMC"],
    "Hindupur": ["Hindupur", "Hindupur APMC"],
    "Kadiri": ["Kadiri", "Kadiri APMC"],
    "Madakasira": ["Madakasira", "Madakasira APMC"],
    "Penukonda": ["Penukonda", "Penukonda APMC"],
    "Puttaparthi": ["Puttaparthi", "Puttaparthi APMC", "Puttaparthi  APMC"],
    "Tanakallu": ["Tanakallu", "Tanakallu APMC", "Tenakallu", "Tenakallu APMC"],
  },
  "Srikakulam": {
    "Amadalavalasa": ["Amadalavalasa", "Amadalavalasa APMC"],
    "Etcherla": ["Etcherla", "Etcherla APMC"],
    "Hiramandalam": ["Hiramandalam", "Hiramandalam APMC"],
    "Ichchapuram": ["Ichchapuram", "Ichchapuram APMC", "Ichapuram", "Ichapuram APMC"],
    "Jalumuru": ["Jalumuru", "Jalumuru APMC"],
    "Kanchili": ["Kanchili", "Kanchili APMC"],
    "Kothabommali": ["Kothabommali", "Kothabommali APMC"],
    "Narasannapeta": ["Narasannapeta", "Narasannapeta APMC", "Narasannapet", "Narasannapet APMC"],
    "Palasa": ["Palasa", "Palasa APMC"],
    "Pathapatnam": ["Pathapatnam", "Pathapatnam APMC"],
    "Ponduru": ["Ponduru", "Ponduru APMC"],
    "Sompeta": ["Sompeta", "Sompeta APMC"],
    "Srikakulam": ["Srikakulam", "Srikakulam APMC"],
  },
  "Tirupati": {
    "B.N. Kandriga": ["B.N. Kandriga", "B.N. Kandriga APMC", "B.N.Kandriga APMC", "B.N.Kandriga"],
    "Chandragiri": ["Chandragiri", "Chandragiri APMC"],
    "Nagalapuram": ["Nagalapuram", "Nagalapuram APMC"],
    "Naidupeta": ["Naidupeta", "Naidupeta APMC", "Naidupet", "Naidupet APMC"],
    "Pakala": ["Pakala", "Pakala APMC"],
    "Puttur": ["Puttur", "Puttur APMC"],
    "Railway Koduru": ["Railway Koduru", "Railway Koduru APMC", "Koduru", "Koduru APMC"],
    "Srikalahasti": ["Srikalahasti", "Srikalahasti APMC"],
    "Sullurpeta": ["Sullurpeta", "Sullurpeta APMC", "Sullurpet", "Sullurpet APMC"],
    "Thottambedu": ["Thottambedu", "Thottambedu APMC"],
    "Tirupati": ["Tirupati", "Tirupati APMC", "Thiruchanur", "Thiruchanur APMC"],
    "Vakadu": ["Vakadu", "Vakadu APMC"],
    "Venkatagiri": ["Venkatagiri", "Venkatagiri APMC"],
  },
  "Visakhapatnam": {
    "Bheemunipatnam": ["Bheemunipatnam", "Bheemunipatnam APMC", "Bhimunipatnam", "Bhimunipatnam APMC"],
    "Pendurthi": ["Pendurthi", "Pendurthi APMC"],
    "Visakhapatnam": ["Visakhapatnam", "Visakhapatnam APMC"],
  },
  "Vizianagaram": {
    "Bobbili": ["Bobbili", "Bobbili APMC"],
    "Cheepurupalli": ["Cheepurupalli", "Cheepurupalli APMC", "Chipurupalli", "Chipurupalli APMC"],
    "Gajapathinagaram": ["Gajapathinagaram", "Gajapathinagaram APMC"],
    "Kothavalasa": ["Kothavalasa", "Kothavalasa APMC"],
    "Merakamudidam": ["Merakamudidam", "Merakamudidam APMC"],
    "Pusapatirega": ["Pusapatirega", "Pusapatirega APMC"],
    "Rajam": ["Rajam", "Rajam APMC"],
    "Vizianagaram": ["Vizianagaram", "Vizianagaram APMC", "Vijayanagaram", "Vijayanagaram APMC"],
  },
  "West Godavari": {
    "Achanta": ["Achanta", "Achanta APMC"],
    "Akiveedu": ["Akiveedu", "Akiveedu APMC"],
    "Attili": ["Attili", "Attili APMC"],
    "Bhimavaram": ["Bhimavaram", "Bhimavaram APMC"],
    "Narsapuram": ["Narsapuram", "Narsapuram APMC"],
    "Palakollu": ["Palakollu", "Palakollu APMC", "Palakole", "Palakole APMC"],
    "Penugonda": ["Penugonda", "Penugonda APMC"],
    "Tadepalligudem": ["Tadepalligudem", "Tadepalligudem APMC"],
    "Tanuku": ["Tanuku", "Tanuku APMC"],
    "Undi": ["Undi", "Undi APMC"],
  },
  "YSR Kadapa": {
    "Badvel": ["Badvel", "Badvel APMC"],
    "Jammalamadugu": ["Jammalamadugu", "Jammalamadugu APMC"],
    "Kadapa": ["Kadapa", "Kadapa APMC", "Cuddapah", "Cuddapah APMC"],
    "Kamalapuram": ["Kamalapuram", "Kamalapuram APMC"],
    "Mydukur": ["Mydukur", "Mydukur APMC"],
    "Proddatur": ["Proddatur", "Proddatur APMC"],
    "Pulivendula": ["Pulivendula", "Pulivendula APMC", "Pulivendala", "Pulivendala APMC"],
    "Rajampet": ["Rajampet", "Rajampet APMC"],
    "Siddavatam": ["Siddavatam", "Siddavatam APMC"],
    "Simhadripuram": ["Simhadripuram", "Simhadripuram APMC", "Simhadhripuram", "Simhadhripuram APMC"],
    "Yerraguntla": ["Yerraguntla", "Yerraguntla APMC"],
  },
};

// Historical pre-reorganization parent districts that held markets now belonging to a current district
const AP_LEGACY_PARENT_DISTRICTS = {
  "Alluri Sitharama Raju": ["Visakhapatnam", "East Godavari"],
  "Anakapalli": ["Visakhapatnam"],
  "Ananthapuramu": ["Anantapur"],
  "Annamayya": ["Chittor", "Chittoor", "Cuddapah", "YSR Kadapa"],
  "Bapatla": ["Guntur", "Prakasam"],
  "Chittoor": ["Chittor"],
  "Dr. B.R. Ambedkar Konaseema": ["East Godavari", "Dr.B.R.A.Konaseema"],
  "East Godavari": ["West Godavari"],
  "Eluru": ["West Godavari", "Krishna"],
  "Kakinada": ["East Godavari"],
  "Markapuram": ["Prakasam"],
  "Nandyal": ["Kurnool"],
  "NTR": ["Krishna"],
  "Palnadu": ["Guntur"],
  "Parvathipuram Manyam": ["Vijayanagaram", "Vizianagaram", "Srikakulam"],
  "Polavaram": ["Alluri Sitharama Raju", "East Godavari"],
  "Prakasam": ["Bapatla"],
  "Sri Potti Sriramulu Nellore": ["SPSR Nellore", "Nellore", "Tirupati", "Tirupathi"],
  "Sri Sathya Sai": ["Anantapur", "Ananthapuramu"],
  "Tirupati": ["Tirupathi", "Chittor", "Chittoor", "Nellore", "Cuddapah"],
  "Vizianagaram": ["Vijayanagaram", "Srikakulam"],
  "YSR Kadapa": ["Cuddapah", "Annamayya"],
};

// Lookup indexes built once at startup
const AP_BY_DISTRICT_KEY = new Map();
const AP_OWNER_DISTRICTS_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(AP_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeApKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!AP_OWNER_DISTRICTS_BY_MARKET_KEY.has(ak)) {
        AP_OWNER_DISTRICTS_BY_MARKET_KEY.set(ak, new Set());
      }
      AP_OWNER_DISTRICTS_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  AP_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredApMarket = (rawMarket, canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  // Exclude defunct Agmarknet Rythu Bazar urban retail counters in AP
  if (/(?:,\s*rbz\b|\brythu\s*bazar\b)/i.test(s)) return true;
  // Exclude Kaggle blank-market placeholder under old Krishna ("Krishna" is not an APMC in Krishna)
  if (canonDist === "Krishna" && normalizeApKey(s) === "krishna") return true;
  return false;
};

const stripApApmcSuffix = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const canonicalizeApMarket = (canonDist, rawMarket) => {
  if (isIgnoredApMarket(rawMarket, canonDist)) return "";
  const stripped = stripApApmcSuffix(rawMarket);
  const fullKey = normalizeApKey(rawMarket);
  const strippedKey = normalizeApKey(stripped);

  const distEntry = AP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  // If the market belongs solely to one current AP district, normalize to its canonical spelling
  const owners = AP_OWNER_DISTRICTS_BY_MARKET_KEY.get(fullKey) || AP_OWNER_DISTRICTS_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = AP_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

/**
 * Reassigns a (rawDistrict, rawMarket) observation to its current canonical AP district & market.
 */
const resolveApOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredApMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeApKey(rawMarket);
  const strippedKey = normalizeApKey(stripApApmcSuffix(rawMarket));
  const owners = AP_OWNER_DISTRICTS_BY_MARKET_KEY.get(fullKey) || AP_OWNER_DISTRICTS_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  // Disambiguate Atmakur across Kurnool->Nandyal vs Nellore->SPSR Nellore
  if (canonDist === "Kurnool" && owners.has("Nandyal")) return "Nandyal";
  return canonDist;
};

/**
 * Returns true if the market belongs in `canonDist` (or is an unseen market not owned by another district).
 */
const belongsToApDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredApMarket(rawMarket, canonDist)) return false;

  const fullKey = normalizeApKey(rawMarket);
  const strippedKey = normalizeApKey(stripApApmcSuffix(rawMarket));
  const distEntry = AP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }

  const owners = AP_OWNER_DISTRICTS_BY_MARKET_KEY.get(fullKey) || AP_OWNER_DISTRICTS_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }

  return true;
};

const getApMarketsForDistrict = (canonDist) => {
  const distEntry = AP_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getApMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeApMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = AP_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getApQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = AP_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getApDataGovDistricts = (canonDist) =>
  AP_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];

// Exact 2026 Data.gov.in Market strings where eNAM differs from "<CanonName> APMC"
const AP_DATAGOV_MARKET_EXACT = {
  "B. Kothakota (Angallu)": "B.Kothakota H/Q Angallu",
  "Guramkonda": "Guramkonda Sub-yard of AMC Valmikipuram",
  "Madanapalle": "Madanapalli APMC",
  "Repalle": "Repalli APMC",
  "Bangarupalem": "Bangarupalyam APMC",
  "S.R. Puram": "S.R.Puram APMC",
  "V. Kota": "V. Kota Sub-yard of AMC Palamaneru",
  "Ravulapalem": "Ravulapalem (Kothapeta APMC)",
  "Unguturu": "Ungatur APMC",
  "Jaggampeta": "Jaggampet APMC",
  "Kakinada": "Kakinada (Urban) APMC",
  "Prathipadu": "Prattipadu APMC",
  "Sampara": "Sampara (Kakinada Rural) APMC",
  "Divi": "Divi (HQ-Avanigadda) APMC",
  "Ghantasala": "Ghantsala (HQ-Kodali) APMC",
  "Malleswaram": "Malleswaram (HQ-Bantumili) APMC",
  "Movva": "Movva (HQ-Kuchipudi) APMC",
  "Penamaluru": "Penamaluru (HQ-Kankipadu) APMC",
  "Vuyyuru": "Vuyyur APMC",
  "Nandyal|Atmakur": "Atmakur (Nandyal District) APMC",
  "Sri Potti Sriramulu Nellore|Atmakur": "Atmakur (SPSR Nellore District) APMC",
  "Kanchikacherla": "Kanchekacherla APMC",
  "Macherla": "Macharla APMC",
  "Piduguralla": "Pidugurala APMC",
  "Salur": "Saluru APMC",
  "Rampachodavaram": "Rampachodvaram APMC",
  "Anakapalli": "Anakapally APMC",
  "Chintapalli": "Chintapally APMC",
  "Gooty": "Gooti APMC",
  "Rayadurg": "RAYADURG APMC",
  "Uravakonda": "Urvakonda APMC",
  "Gorantla": "Gorantla  APMC",
  "Puttaparthi": "Puttaparthi  APMC",
  "Tanakallu": "Tenakallu APMC",
  "Ichchapuram": "Ichapuram APMC",
  "Narasannapeta": "Narasannapet APMC",
  "B.N. Kandriga": "B.N.Kandriga APMC",
  "Naidupeta": "Naidupet APMC",
  "Sullurpeta": "Sullurpet APMC",
  "Tirupati": "Thiruchanur APMC",
  "Bheemunipatnam": "Bhimunipatnam APMC",
  "Cheepurupalli": "Chipurupalli APMC",
  "Vizianagaram": "Vijayanagaram APMC",
  "Palakollu": "Palakole APMC",
  "Pulivendula": "Pulivendala APMC",
  "Simhadripuram": "Simhadhripuram APMC",
  "Kadapa": "Kadapa",
};

const getApDataGovMarket = (canonDist, canonMarket) => {
  const scoped = AP_DATAGOV_MARKET_EXACT[`${canonDist}|${canonMarket}`];
  if (scoped) return scoped;
  const exact = AP_DATAGOV_MARKET_EXACT[canonMarket];
  if (exact) return exact;
  return canonMarket ? `${canonMarket} APMC` : "";
};

module.exports = {
  AP_CANONICAL_DISTRICTS,
  AP_DISTRICT_ALIASES,
  AP_DISTRICT_MARKETS,
  AP_LEGACY_PARENT_DISTRICTS,
  TELANGANA_FORMER_AP_DISTRICTS,
  isIgnoredApMarket,
  canonicalizeApMarket,
  resolveApOwnerDistrict,
  belongsToApDistrict,
  getApMarketsForDistrict,
  getApMarketAliases,
  getApQueryDistrictsForMarket,
  getApDataGovDistricts,
  getApDataGovMarket,
};
