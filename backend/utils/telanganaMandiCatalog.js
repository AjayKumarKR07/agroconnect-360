// Authoritative Telangana (33 Official Districts)
// District & Market catalog covering all 1,782,067 Data.gov.in Historical rows,
// MongoDB MandiCatalog (11 groups) & legacy-AP MarketPrice (30 groups), Kaggle, and CSV:
// - Handles Data.gov.in historical district spellings (Hanumakonda, Bhupalapally,
//   Jayashankar Bhupalapally, Jagityal, Asifabad, Mahbubnagar, Rajanna Siricilla, Ranga Reddy)
// - Routes pre-2016 composite-district markets cleanly into the 33 current districts
//   (Adilabad -> Kumuram Bheem Asifabad / Mancherial / Nirmal;
//    Karimnagar -> Jagtial / Jayashankar Bhupalpally / Peddapalli / Rajanna Sircilla / Siddipet;
//    Khammam -> Bhadradri Kothagudem;
//    Mahabubnagar -> Jogulamba Gadwal / Nagarkurnool / Narayanpet / Ranga Reddy / Wanaparthy [+ leaked Khammam APMCs];
//    Medak -> Sangareddy / Siddipet;
//    Nalgonda -> Suryapet / Yadadri Bhuvanagiri;
//    Nizamabad -> Kamareddy;
//    Warangal -> Hanamkonda / Jangaon / Mahabubabad / Mulugu / Siddipet;
//    Ranga Reddy -> Medchal Malkajgiri / Sangareddy / Vikarabad;
//    Hyderabad -> Medchal Malkajgiri / Ranga Reddy)
// - Preserves genuine dual-district Ibrahimpatnam (Jagtial vs Ranga Reddy) while
//   re-routing Karimnagar|Ibrahimpatnam -> Jagtial
// - Normalizes RBZ / Rythu Bazar suffixes, fixes typos (Hanmarkonda -> Hanamkonda,
//   Mancharial -> Mancherial, Mahboob Manison -> Mahboob Mansion, Miryalguda -> Miryalaguda),
//   and strips blank-market placeholders for composite/city-only districts (Hyderabad, Ranga Reddy, etc.).

const normalizeTgKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/,?\s*rbz\b/gi, "rythubazar")
    .replace(/[^a-z0-9]/g, "");

const TELANGANA_CANONICAL_DISTRICTS = [
  "Adilabad",
  "Bhadradri Kothagudem",
  "Hanamkonda",
  "Hyderabad",
  "Jagtial",
  "Jangaon",
  "Jayashankar Bhupalpally",
  "Jogulamba Gadwal",
  "Kamareddy",
  "Karimnagar",
  "Khammam",
  "Kumuram Bheem Asifabad",
  "Mahabubabad",
  "Mahabubnagar",
  "Mancherial",
  "Medak",
  "Medchal Malkajgiri",
  "Mulugu",
  "Nagarkurnool",
  "Nalgonda",
  "Narayanpet",
  "Nirmal",
  "Nizamabad",
  "Peddapalli",
  "Rajanna Sircilla",
  "Ranga Reddy",
  "Sangareddy",
  "Siddipet",
  "Suryapet",
  "Vikarabad",
  "Wanaparthy",
  "Warangal",
  "Yadadri Bhuvanagiri",
];

const TELANGANA_DISTRICT_ALIASES = {
  "Bhadradri Kothagudem": ["Bhadradri Kothagudem", "Bhadradri", "Kothagudem"],
  "Hanamkonda": ["Hanamkonda", "Hanumakonda", "Warangal Urban", "Warangal (Urban)"],
  "Jagtial": ["Jagtial", "Jagitial", "Jagityal"],
  "Jangaon": ["Jangaon", "Jangoan"],
  "Jayashankar Bhupalpally": [
    "Jayashankar Bhupalpally",
    "Jayashankar Bhupalapally",
    "Jayashankar",
    "Bhupalpally",
    "Bhupalapally",
  ],
  "Jogulamba Gadwal": ["Jogulamba Gadwal", "Jogulamba", "Gadwal"],
  "Kumuram Bheem Asifabad": [
    "Kumuram Bheem Asifabad",
    "Komaram Bheem Asifabad",
    "Kumram Bheem Asifabad",
    "Kumuram Bheem",
    "Komaram Bheem",
    "Asifabad",
  ],
  "Mahabubnagar": ["Mahabubnagar", "Mahbubnagar", "Mehabubnagar", "Mehbubnagar"],
  "Medchal Malkajgiri": ["Medchal Malkajgiri", "Medchal-Malkajgiri", "Medchal", "Malkajgiri"],
  "Rajanna Sircilla": ["Rajanna Sircilla", "Rajanna Siricilla", "Sircilla", "Siricilla"],
  "Ranga Reddy": ["Ranga Reddy", "Rangareddy"],
  "Warangal": ["Warangal", "Warangal Rural", "Warangal (Rural)"],
  "Yadadri Bhuvanagiri": ["Yadadri Bhuvanagiri", "Yadadri", "Bhuvanagiri", "Bhongir"],
};

const TELANGANA_DATAGOV_DISTRICT_QUERIES = {
  "Bhadradri Kothagudem": ["Bhadradri Kothagudem", "Khammam"],
  "Hanamkonda": ["Hanumakonda", "Warangal", "Hanamkonda"],
  "Jagtial": ["Jagityal", "Jagtial", "Karimnagar"],
  "Jangaon": ["Jangaon", "Warangal"],
  "Jayashankar Bhupalpally": ["Bhupalapally", "Jayashankar Bhupalapally", "Karimnagar"],
  "Jogulamba Gadwal": ["Jogulamba Gadwal", "Mahbubnagar"],
  "Kamareddy": ["Nizamabad", "Kamareddy"],
  "Kumuram Bheem Asifabad": ["Asifabad", "Adilabad", "Kumuram Bheem Asifabad"],
  "Mahabubabad": ["Mahabubabad", "Warangal"],
  "Mahabubnagar": ["Mahbubnagar", "Mahabubnagar"],
  "Mancherial": ["Mancherial", "Adilabad"],
  "Medchal Malkajgiri": ["Medchal Malkajgiri", "Ranga Reddy", "Hyderabad"],
  "Mulugu": ["Mulugu", "Warangal"],
  "Nagarkurnool": ["Nagarkurnool", "Mahbubnagar"],
  "Narayanpet": ["Narayanpet", "Mahbubnagar", "Nagarkurnool"],
  "Nirmal": ["Nirmal", "Adilabad"],
  "Peddapalli": ["Peddapalli", "Karimnagar"],
  "Rajanna Sircilla": ["Rajanna Siricilla", "Karimnagar", "Rajanna Sircilla"],
  "Sangareddy": ["Sangareddy", "Medak", "Ranga Reddy"],
  "Siddipet": ["Siddipet", "Medak", "Karimnagar", "Warangal"],
  "Suryapet": ["Suryapet", "Nalgonda"],
  "Vikarabad": ["Vikarabad", "Ranga Reddy"],
  "Wanaparthy": ["Wanaparthy", "Mahbubnagar"],
  "Yadadri Bhuvanagiri": ["Yadadri Bhuvanagiri", "Nalgonda"],
};

// Specific markets whose Data.gov.in Historical district differs from current official district
const TELANGANA_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Amangal": ["Mahbubnagar", "Ranga Reddy"],
  "Atmakur": ["Mahbubnagar", "Wanaparthy"],
  "Banswada": ["Nizamabad", "Kamareddy"],
  "Bhiknoor": ["Nizamabad", "Kamareddy"],
  "Bichkunda": ["Nizamabad", "Kamareddy"],
  "Birkur": ["Nizamabad", "Kamareddy"],
  "Cherial": ["Warangal", "Siddipet"],
  "Chinnoor": ["Adilabad", "Mancherial"],
  "Choutuppal": ["Nalgonda", "Yadadri Bhuvanagiri"],
  "Dornakal": ["Warangal", "Mahabubabad"],
  "Enkoor": ["Khammam", "Mahbubnagar"],
  "Gaddiannaram": ["Hyderabad", "Ranga Reddy"],
  "Gandhari": ["Nizamabad", "Kamareddy"],
  "Ghanpur": ["Warangal", "Jangaon"],
  "Husnabad": ["Karimnagar", "Siddipet"],
  "Indravelly (Utnoor)": ["Adilabad"],
  "Jainoor": ["Adilabad", "Kumuram Bheem Asifabad"],
  "Kamareddy": ["Nizamabad", "Kamareddy"],
  "Kataram": ["Bhupalapally", "Karimnagar"],
  "Kodad": ["Nalgonda", "Suryapet"],
  "Kodakandla": ["Warangal", "Jangaon"],
  "Koratla": ["Karimnagar", "Jagtial"],
  "Kosgi": ["Mahbubnagar", "Nagarkurnool", "Narayanpet"],
  "L.B. Nagar": ["Hyderabad", "Ranga Reddy"],
  "Madhira": ["Khammam", "Mahbubnagar"],
  "Madnoor": ["Nizamabad", "Kamareddy"],
  "Manthani": ["Karimnagar", "Peddapalli"],
  "Mothkur": ["Nalgonda", "Yadadri Bhuvanagiri"],
  "Nelakondapally": ["Khammam", "Mahbubnagar"],
  "Parkal": ["Warangal", "Hanumakonda"],
  "Pitlam": ["Nizamabad", "Kamareddy"],
  "Pudur": ["Karimnagar", "Jagtial"],
  "Ramannapet": ["Nalgonda", "Yadadri Bhuvanagiri"],
  "Ramchandrapuram (Rythu Bazar)": ["Medak", "Sangareddy"],
  "Sadashivnagar": ["Nizamabad", "Kamareddy"],
  "Sattupalli": ["Khammam", "Mahbubnagar"],
  "Shadnagar": ["Ranga Reddy", "Mahbubnagar"],
  "Sultanabad": ["Karimnagar", "Peddapalli"],
  "Thorrur": ["Warangal", "Mahabubabad"],
  "Thungathurthy": ["Nalgonda", "Suryapet"],
  "Valigonda": ["Nalgonda", "Yadadri Bhuvanagiri"],
  "Valigonda (Ramannapet)": ["Nalgonda", "Yadadri Bhuvanagiri"],
  "Yellareddy": ["Nizamabad", "Kamareddy"],
};

const TELANGANA_LEGACY_PARENT_DISTRICTS = {
  "Bhadradri Kothagudem": ["Khammam"],
  "Hanamkonda": ["Warangal"],
  "Jagtial": ["Karimnagar"],
  "Jangaon": ["Warangal"],
  "Jayashankar Bhupalpally": ["Karimnagar", "Warangal"],
  "Jogulamba Gadwal": ["Mahabubnagar", "Mahbubnagar"],
  "Kamareddy": ["Nizamabad"],
  "Kumuram Bheem Asifabad": ["Adilabad"],
  "Mahabubabad": ["Warangal"],
  "Mancherial": ["Adilabad"],
  "Medchal Malkajgiri": ["Hyderabad", "Ranga Reddy", "Rangareddy"],
  "Mulugu": ["Warangal"],
  "Nagarkurnool": ["Mahabubnagar", "Mahbubnagar"],
  "Narayanpet": ["Mahabubnagar", "Mahbubnagar", "Nagarkurnool"],
  "Nirmal": ["Adilabad"],
  "Peddapalli": ["Karimnagar"],
  "Rajanna Sircilla": ["Karimnagar"],
  "Ranga Reddy": ["Hyderabad", "Mahabubnagar", "Mahbubnagar"],
  "Sangareddy": ["Medak", "Ranga Reddy", "Rangareddy"],
  "Siddipet": ["Medak", "Karimnagar", "Warangal"],
  "Suryapet": ["Nalgonda"],
  "Vikarabad": ["Ranga Reddy", "Rangareddy"],
  "Wanaparthy": ["Mahabubnagar", "Mahbubnagar"],
  "Yadadri Bhuvanagiri": ["Nalgonda"],
};

const TELANGANA_MARKET_QUERY_DISTRICTS = {
  "Enkoor": ["Mahabubnagar", "Mahbubnagar"],
  "Madhira": ["Mahabubnagar", "Mahbubnagar"],
  "Nelakondapally": ["Mahabubnagar", "Mahbubnagar"],
  "Sattupalli": ["Mahabubnagar", "Mahbubnagar"],
};

// Districts where district === market ONLY reflects blank-market CSV seeding placeholders
// (never ignore genuine sub-markets like Kothagudem, Bhupalpally, Gadwal, Asifabad, Medchal, Sircilla, Bhongir)
const TG_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT = {
  bhadradrikothagudem: new Set(["bhadradrikothagudem", "bhadradri"]),
  hyderabad: new Set(["hyderabad"]),
  jayashankarbhupalpally: new Set(["jayashankarbhupalpally", "jayashankarbhupalapally", "jayashankar"]),
  jogulambagadwal: new Set(["jogulambagadwal", "jogulamba"]),
  kumurambheemasifabad: new Set([
    "kumurambheemasifabad",
    "komarambheemasifabad",
    "kumrambheemasifabad",
    "kumurambheem",
    "komarambheem",
  ]),
  medchalmalkajgiri: new Set(["medchalmalkajgiri", "malkajgiri"]),
  rajannasircilla: new Set(["rajannasircilla", "rajannasiricilla"]),
  rangareddy: new Set(["rangareddy"]),
  yadadribhuvanagiri: new Set(["yadadribhuvanagiri", "yadadri", "bhuvanagiri"]),
};

/**
 * Verified Telangana markets across all 33 districts covering 1,782,067 Data.gov.in
 * Historical records, MongoDB MandiCatalog/MarketPrice, and Kaggle/CSV.
 */
const TELANGANA_DISTRICT_MARKETS = {
  "Adilabad": {
    "Adilabad": ["Adilabad", "Adilabad APMC"],
    "Adilabad (Rythu Bazar)": [
      "Adilabad (Rythu Bazar)",
      "Adilabad (Rythu Bazar) ",
      "Adilabad(Rythu Bazar)",
      "Adilabad(Rythu Bazar) APMC",
      "Adilabad(rythu Bazar)",
    ],
    "Boath": ["Boath", "Boath APMC"],
    "Ichoda": ["Ichoda", "Echoda APMC"],
    "Indravelly (Utnoor)": ["Indravelly (Utnoor)", "Indravelly(Utnoor)"],
    "Jainath": ["Jainath", "Jainath APMC"],
  },
  "Bhadradri Kothagudem": {
    "Bhadrachalam": ["Bhadrachalam", "Bhadrachalam APMC"],
    "Burgampadu": ["Burgampadu", "Burgampadu APMC"],
    "Charla": ["Charla", "Nagur", "Nuguru Charla APMC"],
    "Dammapet": ["Dammapet", "Dammapet APMC"],
    "Kothagudem": ["Kothagudem", "Kothagudem APMC"],
    "Yellandu": ["Yellandu", "Yellandu APMC"],
  },
  "Hanamkonda": {
    "Excise Colony (Rythu Bazar)": [
      "Excise Colony (Rythu Bazar)",
      "Excise Colony,RBZ",
      "Excise Colony,RBZ ",
    ],
    "Fatima (Rythu Bazar)": [
      "Fatima (Rythu Bazar)",
      "Railway Over Bridge./Fatima,RBZ",
    ],
    "Hanamkonda (Rythu Bazar)": [
      "Hanamkonda (Rythu Bazar)",
      "Hanmarkonda (Rythu Bazar)",
      "Hanmarkonda(Rythu Bazar)",
      "Hanmarkonda(rythu Bazar)",
    ],
    "Kamalapur": ["Kamalapur", "Kamalapur APMC"],
    "Parkal": ["Parkal"],
  },
  "Hyderabad": {
    "Bowenpally": ["Bowenpally", "Bowenpally APMC"],
    "Erragadda (Rythu Bazar)": [
      "Erragadda (Rythu Bazar)",
      "Erragadda(Rythu Bazar)",
      "Erragadda(rythu Bazar)",
      "RYTHU BAZAR ERRAGADDA",
    ],
    "Falaknuma (Rythu Bazar)": ["Falaknuma (Rythu Bazar)", "RYTHU BAZAR FALAKNUMA"],
    "Gudimalkapur": ["Gudimalkapur", "Gudimalkapur APMC"],
    "Hyderabad (F&V)": ["Hyderabad (F&V)", "Hyderabad (F&V) APMC"],
    "Mahboob Mansion": [
      "Mahboob Mansion",
      "Mahboob Mansion APMC",
      "Mahboob Manison",
      "Mahboob Manison APMC",
    ],
    "Mehdipatnam (Rythu Bazar)": [
      "Mehdipatnam (Rythu Bazar)",
      "Mehdipatnam,RBZ",
      "Mehndipatnam(Rythu Bazar)",
      "Mehndipatnam(Rythu Bazar) APMC",
      "RYTHU BAZAR MEHDIPATNAM",
    ],
  },
  "Jagtial": {
    "Dharmapuri": ["Dharmapuri", "Dharmapuri APMC"],
    "Gollapally": ["Gollapally", "Gollapally APMC"],
    "Ibrahimpatnam": ["Ibrahimpatnam", "Ibrahimpatnam APMC"],
    "Jagtial": ["Jagtial", "Jagtial APMC"],
    "Kathalapur": ["Kathalapur", "KATHALAPUR", "Kathalapur APMC"],
    "Koratla": ["Koratla"],
    "Mallapur": ["Mallapur", "Mallapur APMC"],
    "Mallial (Cheppial)": ["Mallial (Cheppial)", "Mallial(Cheppial)", "Mallial(Cheppial) APMC"],
    "Medipally": ["Medipally", "Medipally AMC", "Medipally APMC"],
    "Metpally": ["Metpally", "Metpally APMC"],
    "Pegadapally": ["Pegadapally", "APMC Pegadapally"],
    "Pudur": ["Pudur"],
    "Raikal": ["Raikal", "Raikal APMC"],
    "Velgatoor": ["Velgatoor", "Velgatoor APMC"],
  },
  "Jangaon": {
    "Ghanpur": ["Ghanpur"],
    "Jangaon": ["Jangaon", "Jangaon APMC"],
    "Kodakandla": ["Kodakandla", "Kodakandal"],
  },
  "Jayashankar Bhupalpally": {
    "Bhupalpally": ["Bhupalpally", "Bhupalpally APMC"],
    "Kataram": ["Kataram", "Kataram APMC"],
  },
  "Jogulamba Gadwal": {
    "Alampur": ["Alampur", "Alampur APMC"],
    "Gadwal": ["Gadwal", "Gadwal APMC"],
    "Gadwal (Lezza)": ["Gadwal (Lezza)", "Gadwal(Lezza)"],
  },
  "Kamareddy": {
    "Banswada": ["Banswada"],
    "Bhiknoor": ["Bhiknoor"],
    "Bichkunda": ["Bichkunda"],
    "Birkur": ["Birkur"],
    "Gandhari": ["Gandhari"],
    "Kamareddy": ["Kamareddy"],
    "Madnoor": ["Madnoor"],
    "Pitlam": ["Pitlam"],
    "Sadashivnagar": ["Sadashivnagar"],
    "Yellareddy": ["Yellareddy"],
  },
  "Karimnagar": {
    "Choppadandi": ["Choppadandi", "Choppadandi APMC"],
    "Gangadhara": ["Gangadhara", "Gangadhara APMC"],
    "Gopalraopet": ["Gopalraopet"],
    "Huzurabad": ["Huzurabad", "Huzzurabad", "Huzzurabad APMC"],
    "Jammikunta": ["Jammikunta", "Jammikunta APMC"],
    "Karimnagar": ["Karimnagar", "Karimnagar APMC"],
    "Karimnagar (Rythu Bazar)": [
      "Karimnagar (Rythu Bazar)",
      "Karimnagar(Rythu Bazar)",
      "Karimnagar(rythu Bazar)",
    ],
    "Kashmir Gadda (Rythu Bazar)": ["Kashmir Gadda (Rythu Bazar)", "Kashmir Gadda Area,RBZ"],
    "Manakondur": ["Manakondur", "Manakodur", "Manakodur APMC"],
    "V. Saidapur": ["V. Saidapur", "V.Saidapur APMC"],
    "Weekly Market Area (Rythu Bazar)": [
      "Weekly Market Area (Rythu Bazar)",
      "Weekly Market Area,RBZ",
      "Weekly Market Area,RBZ APMC",
    ],
  },
  "Khammam": {
    "Enkoor": ["Enkoor", "Enkoor APMC"],
    "Kallur": ["Kallur", "Kallur APMC"],
    "Khammam": ["Khammam", "Khammam APMC"],
    "Khammam (Pavilion Ground) (Rythu Bazar)": [
      "Khammam (Pavilion Ground) (Rythu Bazar)",
      "Pavilion Ground,Khammam,RBZ",
      "Pavilion Ground,Khammam,RBZ APMC",
    ],
    "Madhira": ["Madhira", "Madhira APMC"],
    "Nelakondapally": ["Nelakondapally", "Nelakondapally APMC"],
    "Sattupalli": [
      "Sattupalli",
      "Sattupally",
      "Sattupalli APMC",
      "Sattupally APMC",
      "Sathupally APMC",
    ],
    "Sattupalli (Rythu Bazar)": [
      "Sattupalli (Rythu Bazar)",
      "Sathupalli (Rythu Bazar)",
      "Sathupalli(Rythu Bazar)",
      "Sattupalli (Ramalayam),RBZ",
      "Sattupalli (ramalayam),RBZ",
      "Sattupalli (ramalayam),RBZ APMC",
    ],
    "Wyra": ["Wyra", "Wyra APMC"],
  },
  "Kumuram Bheem Asifabad": {
    "Asifabad": ["Asifabad", "Asifabad APMC"],
    "Jainoor": ["Jainoor"],
    "Kagaznagar": ["Kagaznagar", "Kagaznagar APMC"],
  },
  "Mahabubabad": {
    "Dornakal": ["Dornakal"],
    "Kesamudram": ["Kesamudram", "Kesamudram APMC"],
    "Mahabubabad": ["Mahabubabad", "Mahabubabad APMC"],
    "Thorrur": ["Thorrur"],
  },
  "Mahabubnagar": {
    "Badepally": ["Badepally", "Badepalli", "Badepalli APMC", "Badepally APMC"],
    "Devarakadra": ["Devarakadra", "Devarakadra APMC"],
    "Mahabubnagar": ["Mahabubnagar", "Mahbubnagar", "Mahbubnagar APMC"],
    "Mahabubnagar (Nawabpet)": [
      "Mahabubnagar (Nawabpet)",
      "Mahbubnagar(Nawabpet)",
      "Mahbubnagar(Nawabpet) APMC",
      "Nawabpet APMC",
    ],
    "Mahabubnagar (Rythu Bazar)": [
      "Mahabubnagar (Rythu Bazar)",
      "Mahabubnagar(Rythu Bazar)",
      "Mahabubnagar(Rythu Bazar) APMC",
      "Mahabubnagar(rythu Bazar)",
    ],
  },
  "Mancherial": {
    "Bellampally": ["Bellampally", "Bellampally APMC"],
    "Chennur": ["Chennur", "Chennur APMC"],
    "Chinnoor": ["Chinnoor", "Chinnoar", "Chinnoar APMC"],
    "Jannaram": ["Jannaram", "Jannaram APMC"],
    "Luxettipet": ["Luxettipet", "Luxettipet APMC", "Laxettipet", "Laxettipet APMC"],
    "Mancherial": ["Mancherial", "Mancherial APMC", "Mancharial", "Mancharial APMC"],
  },
  "Medak": {
    "Medak": ["Medak"],
    "Narsapur": ["Narsapur", "Narsapur APMC"],
    "Ramayampet": ["Ramayampet"],
  },
  "Medchal Malkajgiri": {
    "Alwal (Rythu Bazar)": ["Alwal (Rythu Bazar)", "Alwal,RBZ"],
    "Kukatpally (Rythu Bazar)": [
      "Kukatpally (Rythu Bazar)",
      "Kukatpally(Rythu Bazar)",
      "Kukatpally(Rythu Bazar) APMC",
      "Kukatpally,RBZ",
      "Kukatpally,RBZ ",
      "Kukatpally,RBZ APMC",
    ],
    "Medchal": ["Medchal"],
    "Qutubullahpur (Rythu Bazar)": ["Qutubullahpur (Rythu Bazar)", "Qutubullahpur,RBZ"],
  },
  "Mulugu": {
    "Mulugu": ["Mulugu", "Mulugu APMC"],
  },
  "Nagarkurnool": {
    "Achampet": ["Achampet", "Achampet APMC"],
    "Achampet (Amrabad)": ["Achampet (Amrabad)", "Achampet(Amrabad)"],
    "Kalwakurthy": ["Kalwakurthy", "Kalwakurthy APMC"],
    "Kollapur": ["Kollapur", "Kollapur APMC"],
    "Nagarkurnool": ["Nagarkurnool", "Nagarkurnool APMC"],
    "Nagarkurnool (Talkapalli)": ["Nagarkurnool (Talkapalli)", "Nagarkurnool(Talkapalli)"],
  },
  "Nalgonda": {
    "Chandur": ["Chandur"],
    "Chandur (Mungodu)": ["Chandur (Mungodu)", "Chandur(Mungodu)"],
    "Chityal": ["Chityal"],
    "Devarakonda": ["Devarakonda", "Devarakonda APMC"],
    "Devarakonda (Dindi)": [
      "Devarakonda (Dindi)",
      "Devarkonda(Dindi)",
      "Devarkonda(Dindi) APMC",
    ],
    "Devarakonda (Mallepally)": [
      "Devarakonda (Mallepally)",
      "Devarkonda(Mallepalli)",
      "Devarkonda(Mallepalli) APMC",
    ],
    "Halia": ["Halia"],
    "Miryalaguda": ["Miryalaguda", "Miryalaguda APMC"],
    "Miryalaguda (Rythu Bazar)": [
      "Miryalaguda (Rythu Bazar)",
      "Miryalguda (Rythu Bazar)",
      "Miryalguda(Rythu Bazar)",
      "Miryalguda(Rythu Bazar) ",
      "Miryalguda(Rythu Bazar) APMC",
      "Miryalguda(rythu Bazar)",
    ],
    "Nakrekal": ["Nakrekal", "Nakrekal APMC"],
    "Nalgonda": ["Nalgonda", "Nalgonda APMC"],
    "Nidamanoor": ["Nidamanoor"],
    "Shaligowraram": ["Shaligowraram", "Shaligowraram APMC"],
    "Venkateswarnagar": ["Venkateswarnagar", "Venkateswarnagar APMC"],
    "Venkateswarnagar (Chintapalli)": [
      "Venkateswarnagar (Chintapalli)",
      "Venkateswarnagar(Chintapalli)",
    ],
  },
  "Narayanpet": {
    "Kosgi": ["Kosgi", "Kosgi APMC"],
    "Makthal": ["Makthal", "Makthal APMC"],
    "Narayanpet": ["Narayanpet", "Narayanpet APMC"],
  },
  "Nirmal": {
    "Bhainsa": ["Bhainsa", "Bhainsa APMC"],
    "Khanapur": ["Khanapur", "Khanapur APMC"],
    "Kuber": ["Kuber", "Kuber APMC"],
    "Nirmal": ["Nirmal", "Nirmal APMC"],
    "Sarangapur": ["Sarangapur", "Sarangapur APMC"],
  },
  "Nizamabad": {
    "Armoor": ["Armoor"],
    "Bodhan": ["Bodhan"],
    "Kammarpally": ["Kammarpally"],
    "Nizamabad": ["Nizamabad", "Nizamabad APMC"],
    "Pullanga X Road (Rythu Bazar)": [
      "Pullanga X Road (Rythu Bazar)",
      "Pullanga X Road,RBZ",
    ],
    "Varni": ["Varni"],
    "Velpur": ["Velpur"],
  },
  "Peddapalli": {
    "Dharmaram": ["Dharmaram", "Dharmaram APMC"],
    "Manthani": ["Manthani", "Manthani APMC"],
    "Peddapalli": ["Peddapalli", "Peddapalli APMC"],
    "Sultanabad": ["Sultanabad", "Sultanabad APMC"],
  },
  "Rajanna Sircilla": {
    "Boinpalli": ["Boinpalli", "BOINPALLI", "Boinpalli APMC"],
    "Ellanthakunta": ["Ellanthakunta", "Ellanthakunta APMC"],
    "Gambhiraopet": ["Gambhiraopet", "Gambhiraopet APMC"],
    "Konaraopet": ["Konaraopet", "Konaraopet APMC"],
    "Pothgal": ["Pothgal", "Pothgal APMC"],
    "Racharla Boppapur": ["Racharla Boppapur", "Racharla Boppapur APMC"],
    "Rudrangi": ["Rudrangi", "Rudrangi APMC"],
    "Sircilla": ["Sircilla", "Sircilla APMC"],
    "Veernapalli": ["Veernapalli", "Veernapalli APMC"],
    "Vemulawada": ["Vemulawada", "Vemulawada APMC"],
  },
  "Ranga Reddy": {
    "Amangal": ["Amangal"],
    "Chevella": ["Chevella", "Chevella APMC"],
    "Gaddiannaram": ["Gaddiannaram", "Gaddiannaram APMC"],
    "Ibrahimpatnam": [
      "Ibrahimpatnam",
      "Ibrahimpatnam APMC",
      "Ibrahimputnam",
      "Ibrahimputnam APMC",
    ],
    "L.B. Nagar": ["L.B. Nagar", "L B Nagar", "L B Nagar APMC"],
    "Narsingi": ["Narsingi", "Narsingi APMC"],
    "Narsingi (Babbuguda)": [
      "Narsingi (Babbuguda)",
      "Narsingi(Babbuguda)",
      "Narsingi(Babbuguda) APMC",
      "Babbuguda",
    ],
    "Ramakrishnapuram (Rythu Bazar)": [
      "Ramakrishnapuram (Rythu Bazar)",
      "Ramakrisnapuram,RBZ",
    ],
    "Sardarnagar": ["Sardarnagar", "Sardarnagar APMC"],
    "Saroornagar (Rythu Bazar)": ["Saroornagar (Rythu Bazar)", "Saroornagar,RBZ"],
    "Shadnagar": ["Shadnagar", "Shadnagar APMC"],
    "Shankarapally": ["Shankarapally", "Shankarapally APMC"],
    "Vanasthalipuram (Rythu Bazar)": [
      "Vanasthalipuram (Rythu Bazar)",
      "Vanasthalipuram,RBZ",
      "Vanasthalipuram,RBZ ",
    ],
  },
  "Sangareddy": {
    "Jogipet": ["Jogipet", "Jogipet APMC"],
    "Narayankhed": ["Narayankhed"],
    "Patancheru": ["Patancheru", "Patancheru APMC", "APMC PATANCHERU"],
    "Ramchandrapuram (Rythu Bazar)": [
      "Ramchandrapuram (Rythu Bazar)",
      "Ramchandrapuram,RBZ",
    ],
    "Sadasivpet": ["Sadasivpet", "Sadasivpet APMC", "Sadasivpet(Sangareddy)"],
    "Sangareddy": ["Sangareddy", "Sangareddy APMC"],
    "Vatpally": ["Vatpally", "Vatpally APMC"],
    "Zaheerabad": ["Zaheerabad", "Zaheerabad APMC"],
  },
  "Siddipet": {
    "Bejjanki": ["Bejjanki", "Bejjenki APMC"],
    "Cherial": ["Cherial", "Cherial APMC"],
    "Chinnakodur": ["Chinnakodur", "Chinnakodur APMC"],
    "Dubbak": ["Dubbak", "Dubbak APMC"],
    "Gajwel": ["Gajwel", "Gajwel APMC"],
    "Husnabad": ["Husnabad", "Husnabad APMC"],
    "Nangunoor": ["Nangunoor", "Nangunoor APMC"],
    "Siddipet": ["Siddipet", "Siddipet APMC"],
    "Siddipet (Rythu Bazar)": [
      "Siddipet (Rythu Bazar)",
      "Siddipet(Rythu Bazar)",
      "Siddipet(Rythu Bazar) ",
      "Siddipet(Rythu Bazar) APMC",
      "Siddipet(rythu Bazar)",
      "Siddipet Town,RBZ",
    ],
    "Thoguta": ["Thoguta", "THOGUTA APMC", "Thoguta APMC", "Togguta", "Togguta APMC"],
    "Vantamamidi": ["Vantamamidi", "Vantamamidi APMC"],
  },
  "Suryapet": {
    "Huzurnagar": ["Huzurnagar", "Huzurnagar APMC"],
    "Huzurnagar (Garidepally)": [
      "Huzurnagar (Garidepally)",
      "Huzumnagar(Garidepally)",
      "Huzumnagar(Garidepally) APMC",
    ],
    "Huzurnagar (Matampally)": [
      "Huzurnagar (Matampally)",
      "Huzurnagar(Matampally)",
      "Huzurnagar(Matampally) APMC",
    ],
    "Kodad": ["Kodad"],
    "Neredcherla": ["Neredcherla", "Neredcherla APMC"],
    "Suryapet": ["Suryapet", "Suryapeta", "Suryapeta APMC"],
    "Thungathurthy": ["Thungathurthy"],
    "Tirumalagiri": ["Tirumalagiri", "Tirumalagiri APMC", "APMC Tirumalagiri"],
  },
  "Vikarabad": {
    "Dharur": ["Dharur", "Dharur APMC"],
    "Marpally": ["Marpally", "Marapally", "Marapally APMC"],
    "Pargi": ["Pargi", "Pargi APMC"],
    "Tandur": ["Tandur", "Tanduru", "Tanduru APMC"],
    "Vikarabad": ["Vikarabad", "Vikarabad APMC"],
  },
  "Wanaparthy": {
    "Atmakur": ["Atmakur", "Atmakur APMC"],
    "Wanaparthy": [
      "Wanaparthy",
      "Wanaparthy Town",
      "Wanaparthy town",
      "Wanaparthy town APMC",
    ],
    "Wanaparthy Road (Pebbair)": [
      "Wanaparthy Road (Pebbair)",
      "Wanaparthy Road",
      "Wanaparthy Road(Prbbair)",
    ],
  },
  "Warangal": {
    "Narsampet": ["Narsampet", "Narsampet APMC"],
    "Narsampet (Nekkonda)": [
      "Narsampet (Nekkonda)",
      "Narsampet(Nekonda)",
      "Nekkonda APMC",
    ],
    "Pochamma Maidan (Rythu Bazar)": [
      "Pochamma Maidan (Rythu Bazar)",
      "Pochamma Maidan,RBZ",
    ],
    "Warangal": ["Warangal", "Warangal APMC"],
    "Wardhannapet": ["Wardhannapet"],
  },
  "Yadadri Bhuvanagiri": {
    "Aler": ["Aler", "Aler APMC"],
    "Bhongir": ["Bhongir", "Bhongir APMC"],
    "Choutuppal": ["Choutuppal"],
    "Mothkur": ["Mothkur"],
    "Ramannapet": ["Ramannapet"],
    "Valigonda": ["Valigonda", "Voligonda"],
    "Valigonda (Ramannapet)": ["Valigonda (Ramannapet)", "Voligonda(Ramannapet)"],
  },
};

const TELANGANA_DATAGOV_MARKET_EXACT = {
  "Adilabad (Rythu Bazar)": "Adilabad(Rythu Bazar)",
  "Alwal (Rythu Bazar)": "Alwal,RBZ",
  "Badepally": "Badepalli",
  "Bejjanki": "Bejjenki APMC",
  "Charla": "Nuguru Charla APMC",
  "Chinnoor": "Chinnoar",
  "Devarakonda (Dindi)": "Devarkonda(Dindi)",
  "Devarakonda (Mallepally)": "Devarkonda(Mallepalli)",
  "Erragadda (Rythu Bazar)": "Erragadda(Rythu Bazar)",
  "Excise Colony (Rythu Bazar)": "Excise Colony,RBZ ",
  "Falaknuma (Rythu Bazar)": "RYTHU BAZAR FALAKNUMA",
  "Fatima (Rythu Bazar)": "Railway Over Bridge./Fatima,RBZ",
  "Hanamkonda (Rythu Bazar)": "Hanmarkonda(Rythu Bazar)",
  "Huzurabad": "Huzzurabad",
  "Huzurnagar (Garidepally)": "Huzumnagar(Garidepally)",
  "Ichoda": "Echoda APMC",
  "Karimnagar (Rythu Bazar)": "Karimnagar(Rythu Bazar)",
  "Kashmir Gadda (Rythu Bazar)": "Kashmir Gadda Area,RBZ",
  "Khammam (Pavilion Ground) (Rythu Bazar)": "Pavilion Ground,Khammam,RBZ",
  "Kodakandla": "Kodakandal",
  "Kukatpally (Rythu Bazar)": "Kukatpally,RBZ",
  "L.B. Nagar": "L B Nagar",
  "Mahabubnagar": "Mahbubnagar",
  "Mahabubnagar (Nawabpet)": "Mahbubnagar(Nawabpet)",
  "Mahabubnagar (Rythu Bazar)": "Mahabubnagar(Rythu Bazar)",
  "Mahboob Mansion": "Mahboob Manison",
  "Manakondur": "Manakodur",
  "Mancherial": "Mancherial APMC",
  "Marpally": "Marapally",
  "Mehdipatnam (Rythu Bazar)": "Mehdipatnam,RBZ",
  "Miryalaguda (Rythu Bazar)": "Miryalguda(Rythu Bazar)",
  "Narsampet (Nekkonda)": "Narsampet(Nekonda)",
  "Narsingi (Babbuguda)": "Narsingi(Babbuguda)",
  "Pochamma Maidan (Rythu Bazar)": "Pochamma Maidan,RBZ",
  "Pullanga X Road (Rythu Bazar)": "Pullanga X Road,RBZ",
  "Qutubullahpur (Rythu Bazar)": "Qutubullahpur,RBZ",
  "Ramakrishnapuram (Rythu Bazar)": "Ramakrisnapuram,RBZ",
  "Ramchandrapuram (Rythu Bazar)": "Ramchandrapuram,RBZ",
  "Saroornagar (Rythu Bazar)": "Saroornagar,RBZ",
  "Sattupalli": "Sattupally APMC",
  "Sattupalli (Rythu Bazar)": "Sathupalli(Rythu Bazar)",
  "Siddipet (Rythu Bazar)": "Siddipet(Rythu Bazar)",
  "Suryapet": "Suryapeta",
  "Tandur": "Tanduru",
  "V. Saidapur": "V.Saidapur APMC",
  "Valigonda": "Voligonda",
  "Valigonda (Ramannapet)": "Voligonda(Ramannapet)",
  "Vanasthalipuram (Rythu Bazar)": "Vanasthalipuram,RBZ",
  "Wanaparthy": "Wanaparthy town APMC",
  "Wanaparthy Road (Pebbair)": "Wanaparthy Road(Prbbair)",
  "Weekly Market Area (Rythu Bazar)": "Weekly Market Area,RBZ",
};

const stripTgApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+(?:apmc|amc)$/i, "")
    .trim();

const TG_BY_DISTRICT_KEY = new Map();
const TG_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(TELANGANA_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeTgKey(a);
      const ks = normalizeTgKey(stripTgApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!TG_OWNER_BY_MARKET_KEY.has(kk)) TG_OWNER_BY_MARKET_KEY.set(kk, new Set());
        TG_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  TG_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredTelanganaMarket = (rawMarket, canonDist = "") => {
  const k = normalizeTgKey(rawMarket);
  if (!k) return true;
  const placeholderSet = canonDist
    ? TG_BLANK_PLACEHOLDER_MARKETS_BY_DISTRICT[normalizeTgKey(canonDist)]
    : null;
  if (placeholderSet && placeholderSet.has(k)) return true;
  return false;
};

const resolveCompositeOverride = (canonDist, marketKey) => {
  if (canonDist === "Karimnagar" && marketKey === "ibrahimpatnam") {
    return "Jagtial";
  }
  return null;
};

const canonicalizeTelanganaMarket = (canonDist, rawMarket) => {
  if (isIgnoredTelanganaMarket(rawMarket, canonDist)) return "";
  const stripped = stripTgApmc(rawMarket);
  const fullKey = normalizeTgKey(rawMarket);
  const strippedKey = normalizeTgKey(stripped);

  const overrideDist =
    resolveCompositeOverride(canonDist, fullKey) ||
    resolveCompositeOverride(canonDist, strippedKey);
  const targetDist = overrideDist || canonDist;

  const distEntry = TG_BY_DISTRICT_KEY.get(targetDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    TG_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TG_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = TG_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveTelanganaOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredTelanganaMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeTgKey(rawMarket);
  const strippedKey = normalizeTgKey(stripTgApmc(rawMarket));
  const overrideDist =
    resolveCompositeOverride(canonDist, fullKey) ||
    resolveCompositeOverride(canonDist, strippedKey);
  if (overrideDist) return overrideDist;

  const owners =
    TG_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TG_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToTelanganaDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredTelanganaMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeTgKey(rawMarket);
  const strippedKey = normalizeTgKey(stripTgApmc(rawMarket));
  const overrideDist =
    resolveCompositeOverride(canonDist, fullKey) ||
    resolveCompositeOverride(canonDist, strippedKey);
  if (overrideDist && overrideDist !== canonDist) return false;

  const distEntry = TG_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    TG_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TG_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getTelanganaMarketsForDistrict = (canonDist) => {
  const distEntry = TG_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getTelanganaMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeTelanganaMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = TG_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getTelanganaQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeTelanganaMarket(canonDist, rawMarket) : "";
  const extraDist = TELANGANA_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? TELANGANA_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getTelanganaDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && TELANGANA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return TELANGANA_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return TELANGANA_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getTelanganaDataGovMarket = (_canonDist, canonMarket) =>
  TELANGANA_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  TELANGANA_CANONICAL_DISTRICTS,
  TELANGANA_DISTRICT_ALIASES,
  TELANGANA_DISTRICT_MARKETS,
  isIgnoredTelanganaMarket,
  canonicalizeTelanganaMarket,
  resolveTelanganaOwnerDistrict,
  belongsToTelanganaDistrict,
  getTelanganaMarketsForDistrict,
  getTelanganaMarketAliases,
  getTelanganaQueryDistrictsForMarket,
  getTelanganaDataGovDistricts,
  getTelanganaDataGovMarket,
};
