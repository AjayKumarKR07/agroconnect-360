// Authoritative Madhya Pradesh (55 Official Districts)
// District & Market catalog, Data.gov.in legacy district/market queries,
// bifurcation mappings (Agar Malwa, Maihar, Mauganj, Niwari, Pandhurna, Singrauli),
// Khandwa/Khargone cleanup, and Agmarknet typo normalizations.

const normalizeMpKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const MADHYA_PRADESH_CANONICAL_DISTRICTS = [
  "Agar Malwa",
  "Alirajpur",
  "Anuppur",
  "Ashoknagar",
  "Balaghat",
  "Barwani",
  "Betul",
  "Bhind",
  "Bhopal",
  "Burhanpur",
  "Chhatarpur",
  "Chhindwara",
  "Damoh",
  "Datia",
  "Dewas",
  "Dhar",
  "Dindori",
  "Guna",
  "Gwalior",
  "Harda",
  "Indore",
  "Jabalpur",
  "Jhabua",
  "Katni",
  "Khandwa",
  "Khargone",
  "Maihar",
  "Mandla",
  "Mandsaur",
  "Mauganj",
  "Morena",
  "Narmadapuram",
  "Narsinghpur",
  "Neemuch",
  "Niwari",
  "Pandhurna",
  "Panna",
  "Raisen",
  "Rajgarh",
  "Ratlam",
  "Rewa",
  "Sagar",
  "Satna",
  "Sehore",
  "Seoni",
  "Shahdol",
  "Shajapur",
  "Sheopur",
  "Shivpuri",
  "Sidhi",
  "Singrauli",
  "Tikamgarh",
  "Ujjain",
  "Umaria",
  "Vidisha",
];

const MADHYA_PRADESH_DISTRICT_ALIASES = {
  "Anuppur": ["Anuppur", "Anupur"],
  "Barwani": ["Barwani", "Badwani"],
  "Khandwa": ["Khandwa", "East Nimar", "Khandwa (East Nimar)"],
  "Khargone": ["Khargone", "West Nimar", "Khargone (West Nimar)"],
  "Narmadapuram": ["Narmadapuram", "Hoshangabad", "Hoshangabad (Narmadapuram)"],
  "Narsinghpur": ["Narsinghpur", "Narsimhapur"],
  "Niwari": ["Niwari", "Niwadi"],
  "Singrauli": ["Singrauli", "Singroli"],
  "Ujjain": ["Ujjain", "Nagda"],
  "Umaria": ["Umaria", "Umariya"],
};

const MADHYA_PRADESH_DATAGOV_DISTRICT_QUERIES = {
  "Agar Malwa": ["Agar Malwa", "Shajapur"],
  "Anuppur": ["Anupur", "Anuppur"],
  "Barwani": ["Badwani", "Barwani"],
  "Maihar": ["Maihar", "Satna"],
  "Mauganj": ["Mauganj", "Rewa"],
  "Narmadapuram": ["Narmadapuram", "Hoshangabad"],
  "Niwari": ["Tikamgarh", "Niwari"],
  "Pandhurna": ["Pandhurna", "Chhindwara"],
  "Singrauli": ["Singroli", "Singrauli", "Sidhi"],
  "Umaria": ["Umariya", "Umaria"],
};

const MADHYA_PRADESH_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Badod": ["Shajapur", "Agar Malwa"],
  "Barwaha (F&V)": ["Khandwa", "Khargone"],
  "Sanawad (F&V)": ["Khandwa", "Khargone"],
  "Mauganj": ["Rewa", "Mauganj"],
  "Niwari": ["Tikamgarh", "Niwari"],
  "Prithvipur": ["Tikamgarh", "Niwari"],
};

const MADHYA_PRADESH_LEGACY_PARENT_DISTRICTS = {
  "Agar Malwa": ["Shajapur"],
  "Maihar": ["Satna"],
  "Mauganj": ["Rewa"],
  "Niwari": ["Tikamgarh"],
  "Pandhurna": ["Chhindwara"],
  "Singrauli": ["Sidhi"],
};

const MADHYA_PRADESH_MARKET_QUERY_DISTRICTS = {
  "Barwaha (F&V)": ["Khandwa"],
  "Sanawad (F&V)": ["Khandwa"],
};

// Districts where district === market ONLY reflects blank-market CSV seeding placeholders
const MP_BLANK_PLACEHOLDER_DISTRICTS = new Set(["gwalior", "rajgarh", "sheopur"]);

/**
 * Verified Madhya Pradesh markets across all 55 official districts combining
 * Data.gov.in Live & Historical, MongoDB MandiCatalog/MarketPrice, and Kaggle.
 */
const MADHYA_PRADESH_DISTRICT_MARKETS = {
  "Agar Malwa": {
    "Agar": ["Agar", "Agar APMC"],
    "Agar (F&V)": ["Agar (F&V)", "Agar(F&V)", "Agar(F&V) APMC"],
    "Badod": ["Badod", "Badod APMC"],
    "Nalkheda": ["Nalkheda", "Nalkheda APMC", "Nalkehda"],
    "Nalkheda (F&V)": ["Nalkheda (F&V)", "Nalkheda(F&V)"],
    "Soyatkalan": ["Soyatkalan", "Soyatkalan APMC"],
    "Soyatkalan (F&V)": [
      "Soyatkalan (F&V)",
      "Soyatkalan(F&V)",
      "Soyatkalan(F&V) APMC",
    ],
    "Susner": ["Susner", "Susner APMC"],
  },
  "Alirajpur": {
    "Alirajpur": ["Alirajpur", "Alirajpur APMC"],
    "Alirajpur (F&V)": ["Alirajpur (F&V)", "Alirajpur(F&V)", "Alirajpur(f&v)"],
    "Jobat": ["Jobat", "Jobat APMC"],
  },
  "Anuppur": {
    "Anuppur": ["Anuppur", "Anupur", "Anuppur APMC"],
    "Anuppur (F&V)": ["Anuppur (F&V)", "Anuppur(F&V) APMC"],
    "Jaithari": ["Jaithari", "Jaithari APMC"],
    "Kotma": ["Kotma", "Kotma APMC"],
  },
  "Ashoknagar": {
    "Ashoknagar": ["Ashoknagar"],
    "Chanderi": ["Chanderi"],
    "Isagarh": ["Isagarh"],
    "Mungawali": ["Mungawali"],
    "Piprai": ["Piprai"],
    "Shadora": ["Shadora"],
  },
  "Balaghat": {
    "Balaghat": ["Balaghat", "Balaghat APMC"],
    "Katangi": ["Katangi"],
    "Lalbarra": ["Lalbarra"],
    "Mohgaon": ["Mohgaon", "Mohgaon APMC"],
    "Paraswada": ["Paraswada", "Praswada"],
    "Waraseoni": ["Waraseoni", "Varaseoni"],
  },
  "Barwani": {
    "Anjad": ["Anjad", "Anjad APMC"],
    "Balwadi": ["Balwadi"],
    "Barwani": ["Barwani", "Badwani"],
    "Barwani (F&V)": ["Barwani (F&V)", "Badwani(F&V)", "Badwani (F&V)"],
    "Khetia": ["Khetia", "Khetia APMC"],
    "Sendhwa": ["Sendhwa"],
    "Sendhwa (F&V)": ["Sendhwa (F&V)", "Sendhwa(F&V)", "Sendhwa(F&V) APMC"],
  },
  "Betul": {
    "Betul": ["Betul"],
    "Bhainsdehi": ["Bhainsdehi", "Bhensdehi"],
    "Multai": ["Multai"],
  },
  "Bhind": {
    "Alampur": ["Alampur"],
    "Bhind": ["Bhind"],
    "Gohad": ["Gohad"],
    "Lahar": ["Lahar"],
    "Mehgaon": ["Mehgaon"],
    "Mow": ["Mow", "Mau"],
  },
  "Bhopal": {
    "Berasia": ["Berasia"],
    "Bhopal": ["Bhopal", "Bhopal APMC"],
    "Bhopal (F&V)": ["Bhopal (F&V)", "Bhopal(F&V)", "Bhopal(f&v)"],
  },
  "Burhanpur": {
    "Burhanpur": ["Burhanpur", "Burhanpur APMC"],
    "Burhanpur (F&V)": [
      "Burhanpur (F&V)",
      "Burhanpur(F&V)",
      "Burhanpur(F&V) APMC",
    ],
  },
  "Chhatarpur": {
    "Badamalhera": ["Badamalhera", "Bada Malhera"],
    "Bakswaha": ["Bakswaha"],
    "Bijawar": ["Bijawar"],
    "Chhatarpur": ["Chhatarpur"],
    "Harpalpur": ["Harpalpur"],
    "Lavkush Nagar (Laundi)": [
      "Lavkush Nagar (Laundi)",
      "LavKush Nagar(Laundi)",
      "Lavkush Nagar(laundi)",
    ],
    "Naugaon": ["Naugaon", "Nowgong"],
    "Rajnagar": ["Rajnagar"],
  },
  "Chhindwara": {
    "Amarwara": ["Amarwara", "Amarwda", "Amarwda APMC"],
    "Chaurai": ["Chaurai", "Chaurai APMC"],
    "Chhindwara": ["Chhindwara"],
    "Chhindwara (F&V)": [
      "Chhindwara (F&V)",
      "Chhindwara(F&V)",
      "Chhindwara(f&v)",
      "Chindwara (F&V)",
      "Chindwara(F&V)",
      "Chindwara(f&v)",
    ],
  },
  "Damoh": {
    "Damoh": ["Damoh"],
    "Damoh (F&V)": ["Damoh (F&V)", "Damoh(F&V)", "Damoh(f&v)"],
    "Hatta": ["Hatta", "Hata"],
    "Jabera": ["Jabera", "Javera"],
    "Patharia": ["Patharia"],
  },
  "Datia": {
    "Bhander": ["Bhander", "Bhander APMC"],
    "Datia": ["Datia", "Datia APMC"],
    "Seondha": ["Seondha", "Sevda", "Sevda APMC"],
  },
  "Dewas": {
    "Bagli": ["Bagli"],
    "Dewas": ["Dewas"],
    "Dewas (F&V)": ["Dewas (F&V)", "Dewas(F&V)", "Dewas(f&v)"],
    "Hatpipliya": ["Hatpipliya", "Haatpipliya"],
    "Kannod": ["Kannod"],
    "Khategaon": ["Khategaon"],
    "Loharda": ["Loharda"],
    "Sonkatch": ["Sonkatch", "Sonkachh"],
    "Sonkatch (F&V)": ["Sonkatch (F&V)", "Sonkachh (F&V)", "Sonkachh(f&v)"],
  },
  "Dhar": {
    "Badnawar": ["Badnawar"],
    "Badnawar (F&V)": ["Badnawar (F&V)", "Badnawar(F&V)", "Badnawar(f&v)"],
    "Dhamnod": ["Dhamnod", "Dhamnod APMC"],
    "Dhamnod (F&V)": ["Dhamnod (F&V)", "Dhamnod(F&V)", "Dhamnod(f&v)"],
    "Dhar": ["Dhar", "Dhar APMC"],
    "Dhar (F&V)": ["Dhar (F&V)", "Dhar(F&V)", "Dhar(f&v)"],
    "Gandhwani": ["Gandhwani", "Gandhwani APMC"],
    "Kukshi": ["Kukshi", "Kukshi APMC"],
    "Manawar": ["Manawar"],
    "Manawar (F&V)": ["Manawar (F&V)", "Manawar(F&V)", "Manawar(f&v)", "Manawar(F&V) APMC"],
    "Rajgarh": ["Rajgarh"],
  },
  "Dindori": {
    "Dindori": ["Dindori"],
    "Gorakhpur": ["Gorakhpur"],
    "Shahpura": ["Shahpura"],
  },
  "Guna": {
    "Aron": ["Aron"],
    "Binaganj": ["Binaganj"],
    "Guna": ["Guna"],
    "Guna (F&V)": ["Guna (F&V)", "Guna(F&V)", "Guna(f&v)"],
    "Kumbhraj": ["Kumbhraj"],
    "Maksudangarh": ["Maksudangarh"],
    "Raghogarh": ["Raghogarh"],
  },
  "Gwalior": {
    "Bhitarwar": ["Bhitarwar"],
    "Dabra": ["Dabra"],
    "Lashkar": ["Lashkar", "Lashkar APMC"],
    "Lashkar (F&V)": ["Lashkar (F&V)", "Lashkar(F&V)", "Lashkar(f&v)"],
  },
  "Harda": {
    "Harda": ["Harda"],
    "Harda (F&V)": ["Harda (F&V)", "Harda(F&V)", "Harda(f&v)"],
    "Khirkiya": ["Khirkiya", "Khirakiya"],
    "Sirali": ["Sirali"],
    "Timarni": ["Timarni"],
    "Timarni (F&V)": ["Timarni (F&V)", "Timarni(F&V)", "Timarni(f&v)"],
  },
  "Indore": {
    "Gautampura": ["Gautampura", "Gautampura APMC"],
    "Indore": ["Indore", "Indore APMC"],
    "Indore (F&V)": ["Indore (F&V)", "Indore(F&V)", "Indore(f&v)"],
    "Mhow": ["Mhow"],
    "Mhow (F&V)": ["Mhow (F&V)", "Mhow(F&V)", "Mhow(f&v)"],
    "Sanwer": ["Sanwer"],
  },
  "Jabalpur": {
    "Jabalpur": ["Jabalpur", "Jabalpur APMC"],
    "Jabalpur (F&V)": ["Jabalpur (F&V)", "Jabalpur(F&V)", "Jabalpur(f&v)"],
    "Patan": ["Patan", "Paatan"],
    "Shahpura (Jabalpur)": ["Shahpura (Jabalpur)", "Shahpura(Jabalpur)", "Shahpura(jabalpur)"],
    "Shahpura Bhitoni (F&V)": ["Shahpura Bhitoni (F&V)", "Shahpura Bhitoni (F&v)"],
    "Sihora": ["Sihora", "Sehora"],
  },
  "Jhabua": {
    "Jhabua": ["Jhabua", "Jhabua APMC"],
    "Petlawad": ["Petlawad", "Petlawad APMC"],
    "Petlawad (F&V)": ["Petlawad (F&V)", "Petlawad(F&V)", "Petlawad(f&v)"],
    "Thandla": ["Thandla", "Thandla APMC"],
  },
  "Katni": {
    "Katni": ["Katni", "Katni APMC"],
    "Katni (F&V)": ["Katni (F&V)", "Katni(F&V)", "Katni(f&v)"],
  },
  "Khandwa": {
    "Harsood": ["Harsood", "Harsud"],
    "Khandwa": ["Khandwa"],
    "Khandwa (F&V)": ["Khandwa (F&V)", "Khandwa(F&V)", "Khandwa(f&v)"],
    "Mundi": ["Mundi", "Mundi APMC"],
    "Pandhana": ["Pandhana", "Pandhana APMC"],
    "Pandhana (F&V)": ["Pandhana (F&V)", "Pandhana(F&V)", "Pandhana(f&v)"],
  },
  "Khargone": {
    "Barwaha": ["Barwaha", "Badwaha", "Badwaha APMC"],
    "Barwaha (F&V)": ["Barwaha (F&V)", "Badwah (F&V)", "Badwah(f&v)", "Barwaha(F&V)"],
    "Bhikangaon": ["Bhikangaon"],
    "Karhi": ["Karhi", "Karhi APMC"],
    "Kasrawad": ["Kasrawad"],
    "Khargone": ["Khargone", "Khargone APMC"],
    "Sanawad": ["Sanawad", "Sanawad APMC"],
    "Sanawad (F&V)": ["Sanawad (F&V)", "Sanawad(F&V)", "Sanawad(f&v)"],
    "Segaon": ["Segaon", "Segaon APMC"],
  },
  "Maihar": {
    "Amarpatan": ["Amarpatan", "Amarpatan APMC"],
    "Maihar": ["Maihar", "Maihar APMC", "Mehar"],
    "Maihar (F&V)": ["Maihar (F&V)", "Maihar(F&V) APMC", "Maihar(F&V)"],
    "Ramnagar": ["Ramnagar", "Ramnagar APMC"],
  },
  "Mandla": {
    "Bichhiya": ["Bichhiya", "Bichiya"],
    "Bichhiya (F&V)": ["Bichhiya (F&V)", "Bichiya(F&V)", "Bichiya (F&V)"],
    "Mandla": ["Mandla"],
    "Nainpur": ["Nainpur"],
  },
  "Mandsaur": {
    "Bhanpura": ["Bhanpura"],
    "Daloda": ["Daloda"],
    "Garoth": ["Garoth"],
    "Garoth (F&V)": ["Garoth (F&V)", "Garoth(F&V) APMC", "Garoth(F&V)"],
    "Mandsaur": ["Mandsaur"],
    "Mandsaur (F&V)": ["Mandsaur (F&V)", "Mandsaur(F&V)", "Mandsaur(f&v)"],
    "Pipliya": ["Pipliya", "Piplya"],
    "Shamgarh": ["Shamgarh"],
    "Shamgarh (F&V)": ["Shamgarh (F&V)", "Shamgarh(F&V)", "Shamgarh(f&v)"],
    "Sitamau": ["Sitamau", "Sitmau"],
    "Sitamau (F&V)": ["Sitamau (F&V)", "Sitamau(F&V)", "Sitamau(f&v)"],
    "Suvasra": ["Suvasra"],
  },
  "Mauganj": {
    "Hanumana": ["Hanumana", "Hanumana APMC"],
    "Hanumana (F&V)": ["Hanumana (F&V)", "Hanumana(F&V) APMC", "Hanumana(F&V)"],
    "Mauganj": ["Mauganj", "Mauganj APMC"],
  },
  "Morena": {
    "Ambaha": ["Ambaha"],
    "Banmore Kalan": ["Banmore Kalan", "Banmorkalan"],
    "Joura": ["Joura", "Jora"],
    "Kailaras": ["Kailaras", "Kailaras APMC"],
    "Morena": ["Morena"],
    "Morena (F&V)": ["Morena (F&V)", "Morena(F&V)", "Morena(f&v)"],
    "Porsa": ["Porsa", "Porsa APMC"],
    "Porsa (F&V)": ["Porsa (F&V)", "Porsa(F&V)", "Porsa(f&v)"],
    "Sabalgarh": ["Sabalgarh"],
    "Sabalgarh (F&V)": ["Sabalgarh (F&V)", "Sabalgarh(F&V)", "Sabalgarh(f&v)"],
  },
  "Narmadapuram": {
    "Babai (Makhan Nagar)": ["Babai (Makhan Nagar)", "Babai (Makhan Nagar) APMC", "Babai"],
    "Banapura": ["Banapura", "Banapura APMC"],
    "Bankhedi": ["Bankhedi", "Bankhedi APMC"],
    "Itarsi": ["Itarsi", "Itarsi APMC"],
    "Itarsi (F&V)": ["Itarsi (F&V)", "Itarsi(F&V) APMC", "Itarsi(F&V)"],
    "Narmadapuram": ["Narmadapuram", "Narmadapuram APMC", "Hoshangabad"],
    "Narmadapuram (F&V)": [
      "Narmadapuram (F&V)",
      "Narmadapuram (F&V) APMC",
      "Hoshangabad (F&V)",
      "Hoshangabad(F&V)",
      "Hoshangabad(f&v)",
    ],
    "Pipariya": ["Pipariya", "Pipariya APMC"],
    "Pipariya (F&V)": [
      "Pipariya (F&V)",
      "Pipariya(F&V) APMC",
      "Pipariya(F&V)",
      "Pipariya(f&v)",
    ],
    "Semri Harchand": ["Semri Harchand", "Semriharchand", "Semriharchand APMC"],
  },
  "Narsinghpur": {
    "Gadarwara": ["Gadarwara", "Gadarwada"],
    "Gotegaon": ["Gotegaon"],
    "Gotegaon (F&V)": ["Gotegaon (F&V)", "Gotegaon(F&V)"],
    "Kareli": ["Kareli", "Kareli APMC"],
    "Kareli (F&V)": ["Kareli (F&V)", "Kareli(F&V)"],
    "Narsinghpur": ["Narsinghpur"],
    "Tendukheda": ["Tendukheda", "Tendukheda APMC"],
  },
  "Neemuch": {
    "Jawad": ["Jawad", "Javad"],
    "Manasa": ["Manasa"],
    "Neemuch": ["Neemuch"],
  },
  "Niwari": {
    "Niwari": ["Niwari", "Niwadi", "Niwari APMC", "Niwadi APMC"],
    "Prithvipur": ["Prithvipur", "Prithvipur APMC"],
  },
  "Pandhurna": {
    "Pandhurna": ["Pandhurna", "Pandhurna APMC"],
    "Sausar": ["Sausar", "Saunsar", "Saunsar APMC"],
    "Sausar (F&V)": ["Sausar (F&V)", "Saunsar (F&V) APMC", "Saunsar (F&V)"],
  },
  "Panna": {
    "Ajaygarh": ["Ajaygarh", "Ajaigarh"],
    "Devendranagar": ["Devendranagar", "Devandranagar"],
    "Panna": ["Panna"],
    "Pawai": ["Pawai"],
    "Simariya": ["Simariya"],
  },
  "Raisen": {
    "Bareli": ["Bareli"],
    "Begumganj": ["Begumganj", "Begamganj"],
    "Gairatganj": ["Gairatganj"],
    "Obaidullaganj": ["Obaidullaganj", "Obedullaganj", "Obedullaganj APMC"],
    "Raisen": ["Raisen", "Raisen APMC"],
    "Silwani": ["Silwani", "Silvani"],
    "Udaipura": ["Udaipura"],
  },
  "Rajgarh": {
    "Biaora": ["Biaora"],
    "Chhapiheda": ["Chhapiheda"],
    "Jirapur": ["Jirapur", "Jeerapur"],
    "Jirapur (F&V)": ["Jirapur (F&V)", "Jeerapur (F&V)", "Jeerapur (F&V) APMC"],
    "Khilchipur": ["Khilchipur"],
    "Khujner": ["Khujner"],
    "Kurawar": ["Kurawar"],
    "Machalpur": ["Machalpur"],
    "Narsinghgarh": ["Narsinghgarh"],
    "Pachore": ["Pachore", "Pachaur"],
    "Sarangpur": ["Sarangpur", "Sarangpur APMC"],
    "Suthalia": ["Suthalia"],
  },
  "Ratlam": {
    "Alot": ["Alot", "A Lot", "A lot"],
    "Alot (F&V)": ["Alot (F&V)", "Alot(f&v)"],
    "Jaora": ["Jaora"],
    "Jaora (F&V)": ["Jaora (F&V)", "Jawra(F&V)", "Jawra (F&V)"],
    "Ratlam": ["Ratlam"],
    "Ratlam (F&V)": ["Ratlam (F&V)", "Ratlam(F&V)", "Ratlam(f&v)"],
    "Sailana": ["Sailana", "Sailana APMC"],
    "Sailana (F&V)": ["Sailana (F&V)", "Sailana(F&V)", "Sailana(f&v)"],
    "Tal": ["Tal", "Taal"],
  },
  "Rewa": {
    "Baikunthpur": ["Baikunthpur"],
    "Chakghat": ["Chakghat", "Chaakghat"],
    "Rewa": ["Rewa"],
    "Rewa (F&V)": ["Rewa (F&V)", "Rewa(F&V)", "Rewa(f&v)"],
  },
  "Sagar": {
    "Bamora": ["Bamora"],
    "Banda": ["Banda"],
    "Bina": ["Bina"],
    "Deori": ["Deori"],
    "Deori (F&V)": ["Deori (F&V)", "Devri (F&V)", "Devri(f&v)"],
    "Garhakota": ["Garhakota", "Gadakota", "Gadakota APMC"],
    "Jaisinagar": ["Jaisinagar"],
    "Kesli": ["Kesli"],
    "Khurai": ["Khurai"],
    "Khurai (F&V)": ["Khurai (F&V)", "Khurai(F&V)", "Khurai(f&v)"],
    "Malthone": ["Malthone"],
    "Rahatgarh": ["Rahatgarh"],
    "Rehli": ["Rehli"],
    "Sagar": ["Sagar"],
    "Sagar (F&V)": ["Sagar (F&V)", "Sagar(F&V)", "Sagar(f&v)"],
    "Shahgarh": ["Shahgarh", "Shahagarh"],
  },
  "Satna": {
    "Nagod": ["Nagod"],
    "Satna": ["Satna"],
    "Satna (F&V)": ["Satna (F&V)", "Satna(F&V)", "Satna(f&v)"],
  },
  "Sehore": {
    "Ashta": ["Ashta"],
    "Baktara": ["Baktara"],
    "Ichhawar": ["Ichhawar"],
    "Nasrullaganj": ["Nasrullaganj"],
    "Rehti": ["Rehti", "Rehati"],
    "Sehore": ["Sehore"],
    "Shyampur": ["Shyampur"],
  },
  "Seoni": {
    "Barghat": ["Barghat"],
    "Chhapara": ["Chhapara", "Chhpara", "Chhpara APMC"],
    "Chhapara (F&V)": ["Chhapara (F&V)", "Chhapara(F&V)"],
    "Ghansour": ["Ghansour", "Ghansour APMC"],
    "Keolari": ["Keolari", "Keolari APMC"],
    "Keolari (F&V)": ["Keolari (F&V)", "Kewalri(F&V)", "Kewalri (F&V)"],
    "Lakhnadon": ["Lakhnadon"],
    "Palari": ["Palari"],
    "Seoni": ["Seoni", "Seoni APMC"],
  },
  "Shahdol": {
    "Beohari": ["Beohari"],
    "Budhar": ["Budhar", "Burhar"],
    "Jaisinghnagar": ["Jaisinghnagar"],
    "Shahdol": ["Shahdol"],
  },
  "Shajapur": {
    "Akodia": ["Akodia", "Akodiya"],
    "Bercha": ["Bercha", "Berachha"],
    "Kalapipal": ["Kalapipal"],
    "Kalapipal (F&V)": ["Kalapipal (F&V)", "Kalapipal(F&V)", "Kalapipal(f&v)"],
    "Moman Badodiya": ["Moman Badodiya", "Momanbadodiya"],
    "Shajapur": ["Shajapur", "Sajapur", "Shajapur APMC"],
    "Shajapur (F&V)": ["Shajapur (F&V)", "Shajapur(F&V)", "Shajapur(f&v)"],
    "Shujalpur": ["Shujalpur"],
    "Shujalpur (F&V)": ["Shujalpur (F&V)", "Shujalpur(F&V)", "Shujalpur(f&v)"],
  },
  "Sheopur": {
    "Sheopur Badod": ["Sheopur Badod", "Sheopurbadod"],
    "Sheopurkalan": ["Sheopurkalan", "Sheopurkalan APMC", "Sheopur Kalan"],
    "Sheopurkalan (F&V)": [
      "Sheopurkalan (F&V)",
      "Sheopurkalan(F&V)",
      "Sheopurkalan(f&v)",
      "Syopurkalan (F&V)",
      "Syopurkalan(F&V)",
      "Syopurkalan(f&v)",
    ],
    "Vijaypur": ["Vijaypur"],
  },
  "Shivpuri": {
    "Badarwas": ["Badarwas"],
    "Barad": ["Barad"],
    "Karera": ["Karera"],
    "Karera (F&V)": ["Karera (F&V)", "Karera(F&V)", "Karera(F&V) APMC"],
    "Khaniadhana": ["Khaniadhana"],
    "Khatora": ["Khatora"],
    "Kolaras": ["Kolaras"],
    "Magroni": ["Magroni"],
    "Pichhore": ["Pichhore", "Pichhour"],
    "Pohari": ["Pohari"],
    "Rannod": ["Rannod"],
    "Shivpuri": ["Shivpuri"],
    "Shivpuri (F&V)": ["Shivpuri (F&V)", "Shivpuri(F&V)", "Shivpuri(f&v)"],
  },
  "Sidhi": {
    "Sidhi": ["Sidhi"],
  },
  "Singrauli": {
    "Deosar": ["Deosar"],
    "Singrauli": ["Singrauli", "Singroli", "Waidhan"],
    "Singrauli (F&V)": ["Singrauli (F&V)", "Singroli(F&V)"],
  },
  "Tikamgarh": {
    "Jatara": ["Jatara"],
    "Khargapur": ["Khargapur"],
    "Palera": ["Palera"],
    "Tikamgarh": ["Tikamgarh"],
  },
  "Ujjain": {
    "Barnagar": ["Barnagar", "Badnagar"],
    "Khachrod": ["Khachrod"],
    "Mahidpur": ["Mahidpur", "Mahidpur APMC"],
    "Mahidpur (F&V)": ["Mahidpur (F&V)", "Mahidpur(F&V)", "Mahidpur(f&v)"],
    "Nagda": ["Nagda"],
    "Tarana": ["Tarana", "Tarana APMC"],
    "Ujjain": ["Ujjain"],
    "Ujjain (F&V)": ["Ujjain (F&V)", "Ujjain(F&V)", "Ujjain(f&v)"],
    "Unhel": ["Unhel"],
  },
  "Umaria": {
    "Umaria": ["Umaria", "Umariya", "Umariya APMC"],
  },
  "Vidisha": {
    "Ganj Basoda": ["Ganj Basoda", "Ganjbasoda"],
    "Gulabganj": ["Gulabganj"],
    "Kurwai": ["Kurwai"],
    "Lateri": ["Lateri"],
    "Shamshabad": ["Shamshabad"],
    "Sironj": ["Sironj"],
    "Vidisha": ["Vidisha"],
  },
};

const MADHYA_PRADESH_DATAGOV_MARKET_EXACT = {
  "Akodia": "Akodiya",
  "Alot": "A lot",
  "Amarwara": "Amarwda",
  "Babai (Makhan Nagar)": "Babai (Makhan Nagar) APMC",
  "Banmore Kalan": "Banmorkalan",
  "Barnagar": "Badnagar",
  "Barwaha": "Badwaha",
  "Barwaha (F&V)": "Badwah (F&V)",
  "Barwani": "Badwani",
  "Barwani (F&V)": "Badwani(F&V)",
  "Begumganj": "Begamganj",
  "Bercha": "Berachha",
  "Bhainsdehi": "Bhensdehi",
  "Bichhiya (F&V)": "Bichiya(F&V)",
  "Chakghat": "Chaakghat",
  "Chhapara": "Chhpara",
  "Devendranagar": "Devandranagar",
  "Gadarwara": "Gadarwada",
  "Ganj Basoda": "Ganjbasoda",
  "Hatpipliya": "Haatpipliya",
  "Hatta": "Hata",
  "Jabera": "Javera",
  "Jaora (F&V)": "Jawra(F&V)",
  "Jawad": "Javad",
  "Jirapur": "Jeerapur",
  "Joura": "Jora",
  "Keolari (F&V)": "Kewalri(F&V)",
  "Khirkiya": "Khirakiya",
  "Lavkush Nagar (Laundi)": "LavKush Nagar(Laundi)",
  "Maihar": "Mehar",
  "Moman Badodiya": "Momanbadodiya",
  "Nalkheda": "Nalkehda",
  "Narmadapuram": "Hoshangabad",
  "Narmadapuram (F&V)": "Narmadapuram (F&V) APMC",
  "Niwari": "Niwadi",
  "Obaidullaganj": "Obedullaganj",
  "Pachore": "Pachaur",
  "Paraswada": "Praswada",
  "Patan": "Paatan",
  "Pichhore": "Pichhour",
  "Pipliya": "Piplya",
  "Rehti": "Rehati",
  "Sausar": "Saunsar",
  "Sausar (F&V)": "Saunsar (F&V) APMC",
  "Semri Harchand": "Semriharchand",
  "Seondha": "Sevda",
  "Shahgarh": "Shahagarh",
  "Shahpura (Jabalpur)": "Shahpura(Jabalpur)",
  "Sheopur Badod": "Sheopurbadod",
  "Silwani": "Silvani",
  "Singrauli": "Singroli",
  "Singrauli (F&V)": "Singroli(F&V)",
  "Sitamau": "Sitmau",
  "Sonkatch (F&V)": "Sonkachh (F&V)",
  "Tal": "Taal",
  "Umaria": "Umariya",
  "Waraseoni": "Varaseoni",
};

const MP_BY_DISTRICT_KEY = new Map();
const MP_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(MADHYA_PRADESH_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeMpKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!MP_OWNER_BY_MARKET_KEY.has(ak)) {
        MP_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      MP_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  MP_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripMpApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredMadhyaPradeshMarket = (rawMarket, canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  const distKey = normalizeMpKey(canonDist);
  const mktKey = normalizeMpKey(stripMpApmc(s));
  if (MP_BLANK_PLACEHOLDER_DISTRICTS.has(distKey) && mktKey === distKey) {
    return true;
  }
  return false;
};

const canonicalizeMadhyaPradeshMarket = (canonDist, rawMarket) => {
  if (isIgnoredMadhyaPradeshMarket(rawMarket, canonDist)) return "";
  const stripped = stripMpApmc(rawMarket);
  const fullKey = normalizeMpKey(rawMarket);
  const strippedKey = normalizeMpKey(stripped);

  const distEntry = MP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    MP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = MP_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveMadhyaPradeshOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredMadhyaPradeshMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeMpKey(rawMarket);
  const strippedKey = normalizeMpKey(stripMpApmc(rawMarket));
  const owners =
    MP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToMadhyaPradeshDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredMadhyaPradeshMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeMpKey(rawMarket);
  const strippedKey = normalizeMpKey(stripMpApmc(rawMarket));
  const distEntry = MP_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    MP_OWNER_BY_MARKET_KEY.get(fullKey) ||
    MP_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getMadhyaPradeshMarketsForDistrict = (canonDist) => {
  const distEntry = MP_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getMadhyaPradeshMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeMadhyaPradeshMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = MP_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getMadhyaPradeshQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeMadhyaPradeshMarket(canonDist, rawMarket) : "";
  const extraDist = MADHYA_PRADESH_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? MADHYA_PRADESH_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getMadhyaPradeshDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && MADHYA_PRADESH_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return MADHYA_PRADESH_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return MADHYA_PRADESH_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getMadhyaPradeshDataGovMarket = (_canonDist, canonMarket) =>
  MADHYA_PRADESH_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  MADHYA_PRADESH_CANONICAL_DISTRICTS,
  MADHYA_PRADESH_DISTRICT_ALIASES,
  MADHYA_PRADESH_DISTRICT_MARKETS,
  isIgnoredMadhyaPradeshMarket,
  canonicalizeMadhyaPradeshMarket,
  resolveMadhyaPradeshOwnerDistrict,
  belongsToMadhyaPradeshDistrict,
  getMadhyaPradeshMarketsForDistrict,
  getMadhyaPradeshMarketAliases,
  getMadhyaPradeshQueryDistrictsForMarket,
  getMadhyaPradeshDataGovDistricts,
  getMadhyaPradeshDataGovMarket,
};
