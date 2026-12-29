// Authoritative Gujarat (34 Districts including Vav-Tharad notified Oct 2, 2025)
// District & Market catalog, Data.gov.in legacy district/market queries, and Agmarknet aliases.

const normalizeGjKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");

const GUJARAT_CANONICAL_DISTRICTS = [
  "Ahmedabad",
  "Amreli",
  "Anand",
  "Aravalli",
  "Banaskantha",
  "Bharuch",
  "Bhavnagar",
  "Botad",
  "Chhota Udepur",
  "Dahod",
  "Dang",
  "Devbhumi Dwarka",
  "Gandhinagar",
  "Gir Somnath",
  "Jamnagar",
  "Junagadh",
  "Kheda",
  "Kutch",
  "Mahisagar",
  "Mehsana",
  "Morbi",
  "Narmada",
  "Navsari",
  "Panchmahal",
  "Patan",
  "Porbandar",
  "Rajkot",
  "Sabarkantha",
  "Surat",
  "Surendranagar",
  "Tapi",
  "Vadodara",
  "Valsad",
  "Vav-Tharad",
];

const GUJARAT_DISTRICT_ALIASES = {
  "Ahmedabad": ["Ahmedabad", "Ahmadabad"],
  "Aravalli": ["Aravalli", "Arvalli"],
  "Banaskantha": ["Banaskantha", "Banaskanth", "Banas Kantha"],
  "Chhota Udepur": ["Chhota Udepur", "Chhota Udaipur", "Chhotaudepur"],
  "Dahod": ["Dahod", "Dohad"],
  "Dang": ["Dang", "The Dangs", "Dangs"],
  "Devbhumi Dwarka": ["Devbhumi Dwarka", "Devbhoomi Dwarka"],
  "Junagadh": ["Junagadh", "Junagarh"],
  "Kutch": ["Kutch", "Kachchh", "Kachch"],
  "Mehsana": ["Mehsana", "Mahesana"],
  "Panchmahal": ["Panchmahal", "Panchmahals", "Panch Mahals"],
  "Sabarkantha": ["Sabarkantha", "Sabarkatha", "Sabar Kantha"],
  "Vadodara": ["Vadodara", "Vadodara (Baroda)", "Vadodara(Baroda)", "Baroda"],
  "Valsad": ["Valsad", "Bulsar"],
  "Vav-Tharad": ["Vav-Tharad", "Vav Tharad"],
};

const GUJARAT_DATAGOV_DISTRICT_QUERIES = {
  "Aravalli": ["Sabarkantha", "Aravalli"],
  "Banaskantha": ["Banaskanth", "Banaskantha"],
  "Chhota Udepur": ["Chhota Udaipur", "Vadodara(Baroda)", "Chhota Udepur"],
  "Dang": ["The Dangs", "Dang"],
  "Devbhumi Dwarka": ["Devbhumi Dwarka", "Jamnagar"],
  "Junagadh": ["Junagarh", "Junagadh"],
  "Kutch": ["Kachchh", "Kutch"],
  "Mahisagar": ["Panchmahals", "Kheda", "Mahisagar"],
  "Panchmahal": ["Panchmahals", "Panchmahal"],
  "Tapi": ["Surat", "Tapi"],
  "Vadodara": ["Vadodara(Baroda)", "Vadodara"],
  "Vav-Tharad": ["Banaskanth", "Vav-Tharad"],
};

// Specific markets whose Data.gov.in parent district differs from the default district query order
const GUJARAT_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Ahmedabad (Flower Market Jamalpur)": ["Banaskanth", "Ahmedabad"],
  "Balasinor": ["Kheda", "Mahisagar"],
  "Bhatiya": ["Jamnagar", "Devbhumi Dwarka"],
  "Chikhli (Khergam)": ["Valsad", "Navsari"],
  "Kodinar (Dollasa)": ["Junagarh", "Gir Somnath"],
  "Lunavada": ["Panchmahals", "Mahisagar"],
  "Nasvadi": ["Vadodara(Baroda)", "Chhota Udepur"],
  "Santrampur": ["Panchmahals", "Mahisagar"],
  "Talala": ["Gir Somnath", "Junagarh"],
};

const GUJARAT_LEGACY_PARENT_DISTRICTS = {
  "Ahmedabad": ["Banaskanth", "Banaskantha"],
  "Aravalli": ["Sabarkantha"],
  "Chhota Udepur": ["Vadodara(Baroda)", "Vadodara"],
  "Devbhumi Dwarka": ["Jamnagar"],
  "Gir Somnath": ["Junagarh", "Junagadh"],
  "Mahisagar": ["Kheda", "Panchmahals", "Panchmahal"],
  "Navsari": ["Valsad"],
  "Tapi": ["Surat"],
  "Vav-Tharad": ["Banaskanth", "Banaskantha"],
};

/**
 * Verified markets across all 34 Gujarat districts covering Data.gov.in Historical/Live,
 * MongoDB MandiCatalog/MarketPrice, and Kaggle:
 * fixes typos, strips APMC suffixes, reassigns split-district markets (Aravalli, Chhota Udepur,
 * Devbhumi Dwarka, Gir Somnath, Mahisagar, Tapi, Vav-Tharad) & misfiled entries (Jamalpur, Khergam),
 * and excludes bare placeholder names in Sabarkantha/Surendranagar.
 */
const GUJARAT_DISTRICT_MARKETS = {
  "Ahmedabad": {
    "Ahmedabad": ["Ahmedabad", "Ahmedabad APMC"],
    "Ahmedabad (Chimanbhai Patel Market, Vasna)": [
      "Ahmedabad (Chimanbhai Patel Market, Vasna)",
      "Ahmedabad (Chimanbhai Patal Market Vasana)",
      "Ahmedabad(Chimanbhai Patal Market Vasana)",
    ],
    "Ahmedabad (Flower Market Jamalpur)": [
      "Ahmedabad (Flower Market Jamalpur)",
      "Ahmedabad(Flower Market Jamalpur)",
    ],
    "Ahmedabad (Rajnagar Sub Yard)": [
      "Ahmedabad (Rajnagar Sub Yard)",
      "Ahmedabad(Rajnagar sub yard)",
    ],
    "Bavla": ["Bavla", "Bavla APMC"],
    "Dhandhuka": ["Dhandhuka", "Dhandhuka APMC"],
    "Dholka": ["Dholka", "Dholka APMC"],
    "Mandal": ["Mandal", "Mandal APMC"],
    "Sanand": ["Sanand", "Sanand APMC", "Sanad"],
    "Viramgam": ["Viramgam", "Viramgam APMC"],
  },
  "Amreli": {
    "Amreli": ["Amreli", "Amreli APMC"],
    "Babra": ["Babra", "Babra APMC"],
    "Bagasara": ["Bagasara", "Bagasara APMC"],
    "Damnagar": ["Damnagar", "Damnagar APMC"],
    "Dhari": ["Dhari", "Dhari APMC"],
    "Rajula": ["Rajula", "Rajula APMC"],
    "Savarkundla": ["Savarkundla", "Savarkundla APMC"],
  },
  "Anand": {
    "Anand": ["Anand", "Anand APMC"],
    "Anand (Veg. Yard)": ["Anand (Veg. Yard)", "Anand (Veg, Yard, Anand)", "Anand(Veg,Yard,Anand)"],
    "Borsad": ["Borsad", "Borsad APMC"],
    "Khambhat": ["Khambhat", "Khambhat APMC"],
    "Khambhat (Grain Market)": ["Khambhat (Grain Market)", "Khambhat(Grain Market)"],
    "Khambhat (Veg. Yard)": ["Khambhat (Veg. Yard)", "Khambhat (Veg Yard Khambhat)", "Khambhat(Veg Yard Khambhat)"],
    "Petlad": ["Petlad", "Petlad APMC"],
    "Petlad (Veg. Yard)": ["Petlad (Veg. Yard)", "Petlad(Veg Yard, Petlad)"],
    "Tarapur": ["Tarapur", "Tarapur APMC"],
    "Umreth": ["Umreth", "Umreth APMC"],
  },
  "Aravalli": {
    "Bayad": ["Bayad", "Bayad APMC"],
    "Bhiloda": ["Bhiloda", "Bhiloda APMC"],
    "Dhansura": ["Dhansura", "Dhansura APMC"],
    "Meghraj": ["Meghraj", "Meghraj APMC"],
    "Modasa": ["Modasa", "Modasa APMC"],
    "Modasa (Tintoi)": ["Modasa (Tintoi)", "Modasa(Tintoi)"],
  },
  "Banaskantha": {
    "Amirgadh": ["Amirgadh", "Amirgadh APMC"],
    "Deesa": ["Deesa", "Deesa APMC"],
    "Deesa (Bhildi)": ["Deesa (Bhildi)", "Deesa(Bhildi)"],
    "Deesa (Veg. Yard)": ["Deesa (Veg. Yard)", "Deesa(Deesa Veg Yard)"],
    "Dhanera": ["Dhanera", "Dhanera APMC"],
    "Palanpur": ["Palanpur", "Palanpur APMC"],
    "Panthawada": ["Panthawada", "Panthawada APMC"],
    "Thara": ["Thara", "Thara APMC"],
    "Thara (Shihori)": ["Thara (Shihori)", "Thara(Shihori)"],
    "Vadgam": ["Vadgam", "Vadgam APMC"],
  },
  "Bharuch": {
    "Amod": ["Amod", "Amod APMC"],
    "Ankleshwar": ["Ankleshwar", "Ankleshwar APMC"],
    "Bharuch": ["Bharuch", "Bharuch APMC"],
    "Jambusar": ["Jambusar", "Jambusar APMC"],
    "Jambusar (Kaavi)": ["Jambusar (Kaavi)", "Jambusar(Kaavi)"],
    "Jhagadiya": ["Jhagadiya", "Jhagadiya APMC", "Jhagadia"],
    "Valia": ["Valia", "Valia APMC"],
  },
  "Bhavnagar": {
    "Bhavnagar": ["Bhavnagar", "Bhavnagar APMC"],
    "Gariadhar": ["Gariadhar", "Gariadhar APMC", "Gariyadar"],
    "Mahuva (Station Road)": ["Mahuva (Station Road)", "Mahuva(Station Road)", "Mahuva(Station Road) APMC"],
    "Palitana": ["Palitana", "Palitana APMC"],
    "Talaja": ["Talaja", "Talaja APMC", "Taleja", "Taleja APMC"],
  },
  "Botad": {
    "Botad": ["Botad", "Botad APMC"],
    "Botad (Bhabarkot)": ["Botad (Bhabarkot)", "Botad(Bhabarkot)"],
    "Botad (Haddad)": ["Botad (Haddad)", "Botad(Haddad)"],
    "Gadhada": ["Gadhada", "Gadhada APMC", "Gadada"],
  },
  "Chhota Udepur": {
    "Bodeli": ["Bodeli", "Bodeli APMC", "Bodeliu", "Bodeliu APMC"],
    "Hadad": ["Hadad", "Hadad APMC", "Hadad    ", "Hadad     APMC"],
    "Jetpur-Pavi": ["Jetpur-Pavi", "Jetpur-Pavi APMC", "Jetpur-Pavi    ", "Jetpur-Pavi     APMC"],
    "Kalediya": ["Kalediya", "Kalediya APMC"],
    "Modasar": ["Modasar", "Modasar APMC", "Modasar        "],
    "Nasvadi": ["Nasvadi", "Nasvadi APMC", "Naswadi"],
    "Thalkala": ["Thalkala", "Thalkala APMC"],
  },
  "Dahod": {
    "Dahod": ["Dahod", "Dahod APMC"],
    "Dahod (Veg. Market)": ["Dahod (Veg. Market)", "Dahod(Veg. Market)"],
    "Devgadh Baria": ["Devgadh Baria", "Devgadhbaria", "Devgadhbaria APMC"],
    "Jhalod": ["Jhalod", "Jhalod APMC", "Zalod(Zalod)", "Zalod"],
    "Jhalod (Sanjeli)": ["Jhalod (Sanjeli)", "Zalod (Sanjeli)", "Zalod(Sanjeli)"],
    "Limkheda": ["Limkheda", "Limkheda APMC"],
  },
  "Dang": {
    "Ahwa (Dang)": ["Ahwa (Dang)", "Ahwa-Dang", "Ahwa-Dang APMC", "Ahwa"],
    "Vaghai": ["Vaghai", "Vaghai APMC"],
  },
  "Devbhumi Dwarka": {
    "Bhanvad": ["Bhanvad", "Bhanvad APMC"],
    "Bhatiya": ["Bhatiya", "Bhatiya APMC"],
    "Jam Khambhalia": ["Jam Khambhalia", "Jam Khambalia", "Jam Khambalia APMC"],
  },
  "Gandhinagar": {
    "Dehgam": ["Dehgam", "Dehgam APMC"],
    "Dehgam (Rekhiyal)": ["Dehgam (Rekhiyal)", "Dehgam(Rekhiyal)"],
    "Gandhinagar": ["Gandhinagar", "Gandhinagar APMC"],
    "Kalol": ["Kalol", "Kalol APMC"],
    "Kalol (Veg. Market)": ["Kalol (Veg. Market)", "Kalol (Veg, Market, Kalol)", "Kalol(Veg,market,kalol)"],
    "Mansa": ["Mansa", "Mansa APMC"],
    "Mansa (Mansa Veg Yard)": ["Mansa (Mansa Veg Yard)", "Mansa (Manas Veg Yard)", "Mansa(Manas Veg Yard)"],
    "Radheja": ["Radheja", "Radheja APMC"],
  },
  "Gir Somnath": {
    "Kodinar": ["Kodinar", "Kodinar APMC"],
    "Kodinar (Dollasa)": ["Kodinar (Dollasa)", "Kodinar(Dollasa)"],
    "Talala": ["Talala", "Talala APMC", "Talalagir"],
    "Una": ["Una", "Una APMC"],
  },
  "Jamnagar": {
    "Dhrol": ["Dhrol", "Dhrol APMC"],
    "Jam Jodhpur": ["Jam Jodhpur", "Jam Jodhpur APMC"],
    "Jamnagar": ["Jamnagar", "Jamnagar APMC"],
    "Kalawad": ["Kalawad", "Kalawad APMC"],
  },
  "Junagadh": {
    "Bhesan": ["Bhesan", "Bhesan APMC"],
    "Junagadh": ["Junagadh", "Junagadh APMC"],
    "Maliya Hatina": ["Maliya Hatina", "Malia Hatina"],
    "Manavadar": ["Manavadar", "Manavdar", "Manavdar APMC"],
    "Mangrol": ["Mangrol", "Mangrol APMC"],
    "Visavadar": ["Visavadar", "Visavadar APMC"],
  },
  "Kheda": {
    "Kapadvanj": ["Kapadvanj", "Kapadvanj APMC"],
    "Kathlal": ["Kathlal", "Kathlal APMC"],
    "Kheda": ["Kheda", "Kheda APMC"],
    "Matar": ["Matar", "Matar APMC"],
    "Matar (Limbasi)": ["Matar (Limbasi)", "Matar(Limbasi)"],
    "Mehmadabad": ["Mehmadabad", "Mehmadabad APMC"],
    "Mehmadabad (Veg. Market)": ["Mehmadabad (Veg. Market)", "Mehmadabad(Veg ,market)"],
    "Nadiad": ["Nadiad", "Nadiad APMC"],
    "Nadiad (Chaklasi)": ["Nadiad (Chaklasi)", "Nadiyad (Chaklasi)", "Nadiyad(Chaklasi)"],
    "Nadiad (Piplag)": ["Nadiad (Piplag)", "Nadiyad (Piplag)", "Nadiyad(Piplag)"],
    "Thasara": ["Thasara", "Thasara APMC"],
    "Thasara (Dakor)": ["Thasara (Dakor)", "Thasara(Dokar)"],
  },
  "Kutch": {
    "Anjar": ["Anjar", "Anjar APMC"],
    "Anjar (Veg. Sub Yard)": ["Anjar (Veg. Sub Yard)", "Anjar(Veg,Sub Yard)"],
    "Bhachau": ["Bhachau", "Bachau", "Bhachau APMC"],
    "Bhuj": ["Bhuj", "Bhuj APMC"],
    "Mandvi (Kutch)": ["Mandvi (Kutch)", "K.Mandvi", "K. Mandvi", "K.Mandvi APMC"],
    "Mundra": ["Mundra", "Mundra APMC"],
    "Rapar": ["Rapar", "Rapar APMC"],
  },
  "Mahisagar": {
    "Balasinor": ["Balasinor", "Balasinor APMC"],
    "Lunavada": ["Lunavada", "Lunavada APMC"],
    "Santrampur": ["Santrampur", "Santrampur APMC"],
  },
  "Mehsana": {
    "Becharaji": ["Becharaji", "Becharaji APMC"],
    "Kadi": ["Kadi", "Kadi APMC"],
    "Kadi (Cotton Yard)": ["Kadi (Cotton Yard)", "Kadi(Kadi cotton Yard)"],
    "Mehsana": ["Mehsana", "Mehsana APMC"],
    "Mehsana (Jornang)": ["Mehsana (Jornang)", "Mehsana(Jornang)"],
    "Mehsana (Veg. Yard)": ["Mehsana (Veg. Yard)", "Mehsana(Mehsana Veg)"],
    "Unava": ["Unava", "Unava APMC"],
    "Unjha": ["Unjha", "Unjha APMC"],
    "Vijapur": ["Vijapur", "Vijapur APMC"],
    "Vijapur (Gojariya)": ["Vijapur (Gojariya)", "Vijapur(Gojjariya)"],
    "Vijapur (Veg. Yard)": ["Vijapur (Veg. Yard)", "Vijapur(veg)"],
    "Visnagar": ["Visnagar", "Visnagar APMC"],
  },
  "Morbi": {
    "Halvad": ["Halvad", "Halvad APMC"],
    "Morbi": ["Morbi", "Morbi APMC"],
    "Wankaner": ["Wankaner", "Wankaner APMC", "Vankaner"],
  },
  "Narmada": {
    "Dediyapada": ["Dediyapada", "Dediyapada APMC"],
    "Rajpipla": ["Rajpipla", "Rajpipla APMC"],
  },
  "Navsari": {
    "Bilimora": ["Bilimora", "Bilimora APMC"],
    "Chikhli": ["Chikhli", "Chikhali", "Chikhli APMC"],
    "Chikhli (Khergam)": ["Chikhli (Khergam)", "Chikli(Khorgam)", "Khergam"],
    "Navsari": ["Navsari", "Navsari APMC"],
    "Vansda": ["Vansda", "Vansda APMC"],
  },
  "Panchmahal": {
    "Godhra": ["Godhra", "Godhra APMC"],
    "Godhra (Kakanpur)": ["Godhra (Kakanpur)", "Godhra(Kakanpur)", "Godhra Kakanpur APMC"],
    "Godhra (Timba Road)": ["Godhra (Timba Road)", "Godhra(Timbaroad)", "Godhra(Timbaroad) APMC"],
    "Gogamba": ["Gogamba", "Gogamba APMC"],
    "Gogamba (Similiya)": ["Gogamba (Similiya)", "Gogamba(Similiya)", "Gogamba(Similiya) APMC"],
    "Halol": ["Halol", "Halol APMC"],
    "Morwa Hadaf": ["Morwa Hadaf", "Morva Hafad", "Morva Hafad APMC"],
  },
  "Patan": {
    "Chanasma": ["Chanasma", "Chansama"],
    "Harij": ["Harij", "Harij APMC"],
    "Patan": ["Patan", "Patan APMC"],
    "Patan (Veg. Yard)": ["Patan (Veg. Yard)", "Patan(Veg,Yard Patan)"],
    "Radhanpur": ["Radhanpur", "Radhanpur APMC"],
    "Sami": ["Sami", "Sami APMC"],
    "Siddhpur": ["Siddhpur", "Siddhpur APMC"],
  },
  "Porbandar": {
    "Kutiyana": ["Kutiyana", "Kutiyana APMC"],
    "Porbandar": ["Porbandar", "Porbandar APMC"],
  },
  "Rajkot": {
    "Dhoraji": ["Dhoraji", "Dhoraji APMC"],
    "Gondal": ["Gondal", "Gondal APMC"],
    "Gondal (Veg. Market)": [
      "Gondal (Veg. Market)",
      "Gondal (Veg. Market Gondal)",
      "Gondal(Veg.market Gondal)",
      "Gondal(Veg.market Gondal) APMC",
    ],
    "Jamkandorna": ["Jamkandorna", "Jamkandorna APMC"],
    "Jasdan": ["Jasdan", "Jasdan APMC"],
    "Jetpur": ["Jetpur", "Jetpur (Dist. Rajkot)", "Jetpur(Dist.Rajkot)"],
    "Rajkot": ["Rajkot", "Rajkot APMC"],
    "Rajkot (Veg. Sub Yard)": ["Rajkot (Veg. Sub Yard)", "Rajkot(Veg.sub Yard)"],
    "Upleta": ["Upleta", "Upleta APMC"],
  },
  "Sabarkantha": {
    "Himatnagar": ["Himatnagar", "Himatnagar APMC"],
    "Idar": ["Idar", "Idar APMC"],
    "Khedbrahma": ["Khedbrahma", "Khedbrahma APMC"],
    "Prantij": ["Prantij", "Prantij APMC"],
    "Prantij (Salala)": ["Prantij (Salala)", "Prantij(Salala)"],
    "Talod": ["Talod", "Talod APMC"],
    "Vadali": ["Vadali", "Vadali APMC"],
  },
  "Surat": {
    "Bardoli": ["Bardoli", "Bardoli APMC"],
    "Bardoli (Katod)": ["Bardoli (Katod)", "Bardoli(Katod)"],
    "Mahuva": ["Mahuva", "Mahuva APMC"],
    "Mandvi (Surat)": ["Mandvi (Surat)", "S.Mandvi", "S. Mandvi", "Mandvi"],
    "Surat": ["Surat", "Surat APMC"],
  },
  "Surendranagar": {
    "Chotila": ["Chotila", "Chotila APMC"],
    "Dasada-Patadi": ["Dasada-Patadi", "Dasada Patadi", "Dasada Patadi APMC"],
    "Dhrangadhra": ["Dhrangadhra", "Dhragradhra", "Dhragradhra APMC"],
    "Lakhtar": ["Lakhtar", "Lakhtar APMC"],
    "Limbdi": ["Limbdi", "Limdi", "Limdi APMC"],
    "Muli": ["Muli", "Muli APMC"],
    "Sayla": ["Sayla", "Sayala APMC", "Sayla APMC"],
    "Wadhwan": ["Wadhwan", "Vadhvan", "Vadhvan APMC"],
  },
  "Tapi": {
    "Nizar": ["Nizar", "Nizar APMC"],
    "Uchhal": ["Uchhal", "Uchhal APMC"],
    "Valod": ["Valod", "Valod APMC"],
    "Valod (Buhari)": ["Valod (Buhari)", "Valod(Buhari)"],
    "Vyara": ["Vyara", "Vyra", "Vyara APMC"],
    "Vyara (Paati)": ["Vyara (Paati)", "Vyara(Paati)"],
  },
  "Vadodara": {
    "Dabhoi": ["Dabhoi", "Daboi", "Dabhoi APMC"],
    "Karjan": ["Karjan", "Karjan APMC"],
    "Padra": ["Padra", "Padra APMC"],
    "Savli": ["Savli", "Savli APMC"],
    "Savli (Desar)": ["Savli (Desar)", "Savli(Desar)"],
    "Savli (Samlaya)": ["Savli (Samlaya)", "Savli(Samlaya)"],
    "Vadodara": ["Vadodara", "Vadodara APMC"],
    "Vadodara (Navapura)": ["Vadodara (Navapura)", "Vadodara(Navapura)"],
    "Vadodara (Sayajipura)": ["Vadodara (Sayajipura)", "Vadodara(Sayajipura)"],
    "Waghodia": ["Waghodia", "Vagodiya"],
  },
  "Valsad": {
    "Dharampur (Veg. Yard)": ["Dharampur (Veg. Yard)", "Dharampur(veg)"],
    "Pardi": ["Pardi", "Pardi APMC"],
    "Pardi (Motavagachiya)": ["Pardi (Motavagachiya)", "Pardi(Motavagachiya)"],
    "Pardi (Rohinee)": ["Pardi (Rohinee)", "Pardi(Rohinee)"],
    "Pardi (Ugvada)": ["Pardi (Ugvada)", "Pardi(Ugvada)"],
    "Pardi (Vapi)": ["Pardi (Vapi)", "Pardi(Vapi)"],
    "Valsad": ["Valsad", "Valsad APMC"],
  },
  "Vav-Tharad": {
    "Bhabhar": ["Bhabhar", "Bhabhar APMC"],
    "Diyodar": ["Diyodar", "Diyodar APMC", "Deodar"],
    "Lakhani": ["Lakhani", "Lakhni", "Lakhani APMC"],
    "Tharad": ["Tharad", "Tharad APMC"],
    "Tharad (Rah)": ["Tharad (Rah)", "Tharad(Rah)"],
    "Vav": ["Vav", "Vav APMC"],
  },
};

const GUJARAT_DATAGOV_MARKET_EXACT = {
  "Ahmedabad (Chimanbhai Patel Market, Vasna)": "Ahmedabad(Chimanbhai Patal Market Vasana)",
  "Ahmedabad (Flower Market Jamalpur)": "Ahmedabad(Flower Market Jamalpur)",
  "Ahmedabad (Rajnagar Sub Yard)": "Ahmedabad(Rajnagar sub yard)",
  "Ahwa (Dang)": "Ahwa-Dang",
  "Anand (Veg. Yard)": "Anand(Veg,Yard,Anand)",
  "Anjar (Veg. Sub Yard)": "Anjar(Veg,Sub Yard)",
  "Bardoli (Katod)": "Bardoli(Katod)",
  "Bhachau": "Bachau",
  "Bodeli": "Bodeliu",
  "Botad (Bhabarkot)": "Botad(Bhabarkot)",
  "Botad (Haddad)": "Botad(Haddad)",
  "Chanasma": "Chansama",
  "Chikhli (Khergam)": "Chikli(Khorgam)",
  "Chikhli": "Chikhali",
  "Dabhoi": "Daboi",
  "Dahod (Veg. Market)": "Dahod(Veg. Market)",
  "Dasada-Patadi": "Dasada Patadi",
  "Deesa (Bhildi)": "Deesa(Bhildi)",
  "Deesa (Veg. Yard)": "Deesa(Deesa Veg Yard)",
  "Dehgam (Rekhiyal)": "Dehgam(Rekhiyal)",
  "Devgadh Baria": "Devgadhbaria",
  "Dharampur (Veg. Yard)": "Dharampur(veg)",
  "Dhrangadhra": "Dhragradhra",
  "Gadhada": "Gadada",
  "Gariadhar": "Gariyadar",
  "Godhra (Kakanpur)": "Godhra(Kakanpur)",
  "Godhra (Timba Road)": "Godhra(Timbaroad)",
  "Gogamba (Similiya)": "Gogamba(Similiya)",
  "Gondal (Veg. Market)": "Gondal(Veg.market Gondal)",
  "Jam Khambhalia": "Jam Khambalia",
  "Jambusar (Kaavi)": "Jambusar(Kaavi)",
  "Jetpur": "Jetpur(Dist.Rajkot)",
  "Jhalod": "Jhalod",
  "Jhalod (Sanjeli)": "Zalod(Sanjeli)",
  "Kadi (Cotton Yard)": "Kadi(Kadi cotton Yard)",
  "Kalol (Veg. Market)": "Kalol(Veg, Market, Kalol)",
  "Khambhat (Grain Market)": "Khambhat(Grain Market)",
  "Khambhat (Veg. Yard)": "Khambhat(Veg Yard Khambhat)",
  "Kodinar (Dollasa)": "Kodinar(Dollasa)",
  "Limbdi": "Limdi",
  "Mahuva (Station Road)": "Mahuva(Station Road)",
  "Maliya Hatina": "Malia Hatina",
  "Manavadar": "Manavdar",
  "Mandvi (Kutch)": "K.Mandvi",
  "Mandvi (Surat)": "S.Mandvi",
  "Mansa (Mansa Veg Yard)": "Mansa(Manas Veg Yard)",
  "Matar (Limbasi)": "Matar(Limbasi)",
  "Mehmadabad (Veg. Market)": "Mehmadabad(Veg ,market)",
  "Mehsana (Jornang)": "Mehsana(Jornang)",
  "Mehsana (Veg. Yard)": "Mehsana(Mehsana Veg)",
  "Modasa (Tintoi)": "Modasa(Tintoi)",
  "Morwa Hadaf": "Morva Hafad",
  "Nadiad (Chaklasi)": "Nadiyad(Chaklasi)",
  "Nadiad (Piplag)": "Nadiyad(Piplag)",
  "Pardi (Motavagachiya)": "Pardi(Motavagachiya)",
  "Pardi (Rohinee)": "Pardi(Rohinee)",
  "Pardi (Ugvada)": "Pardi(Ugvada)",
  "Pardi (Vapi)": "Pardi(Vapi)",
  "Patan (Veg. Yard)": "Patan(Veg,Yard Patan)",
  "Petlad (Veg. Yard)": "Petlad(Veg Yard, Petlad)",
  "Prantij (Salala)": "Prantij(Salala)",
  "Rajkot (Veg. Sub Yard)": "Rajkot(Veg.sub Yard)",
  "Sanand": "Sanad",
  "Savli (Desar)": "Savli(Desar)",
  "Savli (Samlaya)": "Savli(Samlaya)",
  "Sayla": "Sayala APMC",
  "Talaja": "Taleja",
  "Talala": "Talalagir",
  "Thara (Shihori)": "Thara(Shihori)",
  "Tharad (Rah)": "Tharad(Rah)",
  "Thasara (Dakor)": "Thasara(Dokar)",
  "Vadodara (Navapura)": "Vadodara(Navapura)",
  "Vadodara (Sayajipura)": "Vadodara(Sayajipura)",
  "Valod (Buhari)": "Valod(Buhari)",
  "Vijapur (Gojariya)": "Vijapur(Gojjariya)",
  "Vijapur (Veg. Yard)": "Vijapur(veg)",
  "Vyara": "Vyra",
  "Vyara (Paati)": "Vyara(Paati)",
  "Wadhwan": "Vadhvan",
  "Waghodia": "Vagodiya",
  "Wankaner": "Vankaner",
};

const GUJARAT_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "sabarkantha",
  "surendranagar",
]);

const GJ_BY_DISTRICT_KEY = new Map();
const GJ_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, mktMap] of Object.entries(GUJARAT_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(mktMap)) {
    const bucket = new Set([canonMkt, `${canonMkt} APMC`, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const ak = normalizeGjKey(a);
      aliasKeyToCanon.set(ak, canonMkt);
      if (!GJ_OWNER_BY_MARKET_KEY.has(ak)) {
        GJ_OWNER_BY_MARKET_KEY.set(ak, new Set());
      }
      GJ_OWNER_BY_MARKET_KEY.get(ak).add(canonDist);
    }
  }
  GJ_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const stripGjApmc = (value) =>
  String(value || "")
    .replace(/\s+\bAPMC\b\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

const isIgnoredGujaratMarket = (rawMarket, canonDist = "") => {
  const s = String(rawMarket || "").trim();
  if (!s) return true;
  const distKey = normalizeGjKey(canonDist);
  const mktKey = normalizeGjKey(stripGjApmc(s));
  if (GUJARAT_BLANK_PLACEHOLDER_DISTRICTS.has(distKey) && mktKey === distKey) {
    return true;
  }
  return false;
};

const canonicalizeGujaratMarket = (canonDist, rawMarket) => {
  if (isIgnoredGujaratMarket(rawMarket, canonDist)) return "";
  const stripped = stripGjApmc(rawMarket);
  const fullKey = normalizeGjKey(rawMarket);
  const strippedKey = normalizeGjKey(stripped);

  const distEntry = GJ_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    GJ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    GJ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = GJ_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveGujaratOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredGujaratMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeGjKey(rawMarket);
  const strippedKey = normalizeGjKey(stripGjApmc(rawMarket));
  const owners =
    GJ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    GJ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToGujaratDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredGujaratMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeGjKey(rawMarket);
  const strippedKey = normalizeGjKey(stripGjApmc(rawMarket));
  const distEntry = GJ_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    GJ_OWNER_BY_MARKET_KEY.get(fullKey) ||
    GJ_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getGujaratMarketsForDistrict = (canonDist) => {
  const distEntry = GJ_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getGujaratMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeGujaratMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = GJ_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getGujaratQueryDistrictsForMarket = (canonDist, _canonMarket, baseDistrictAliases = []) => {
  const extra = GUJARAT_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  return [...new Set([...baseDistrictAliases, ...extra].filter(Boolean))];
};

const getGujaratDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && GUJARAT_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return GUJARAT_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return GUJARAT_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getGujaratDataGovMarket = (_canonDist, canonMarket) =>
  GUJARAT_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  GUJARAT_CANONICAL_DISTRICTS,
  GUJARAT_DISTRICT_ALIASES,
  GUJARAT_DISTRICT_MARKETS,
  isIgnoredGujaratMarket,
  canonicalizeGujaratMarket,
  resolveGujaratOwnerDistrict,
  belongsToGujaratDistrict,
  getGujaratMarketsForDistrict,
  getGujaratMarketAliases,
  getGujaratQueryDistrictsForMarket,
  getGujaratDataGovDistricts,
  getGujaratDataGovMarket,
};
