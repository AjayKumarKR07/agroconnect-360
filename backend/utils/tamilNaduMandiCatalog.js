// Authoritative Tamil Nadu (38 Official Districts)
// District & Market catalog covering all 7,471,577 Data.gov.in Historical records,
// 3,976 Live records (124+ markets), MongoDB MandiCatalog/MarketPrice, Kaggle, and CSV:
// - Handles 38 official districts (post-reorganizations: Chengalpattu, Kallakurichi,
//   Mayiladuthurai, Ranipet, Tenkasi, Tirupathur, Tiruppur, Ariyalur)
// - Routes cross-district legacy markets (Coimbatore/Erode -> Tiruppur, Kancheepuram ->
//   Chengalpattu/Tiruvallur, Nagapattinam -> Mayiladuthurai, Vellore -> Ranipet/Tirupathur,
//   Villupuram -> Kallakurichi, Tirunelveli -> Tenkasi, Ramanathapuram|Sivagangai -> Sivaganga,
//   Salem|Tiruchengode (Agri. Coop. Marketing Society) -> Namakkal)
// - Normalizes Regulated Markets (RM / APMC suffixes) separately from Uzhavar Sandhais,
//   preserves Sivaganga|Tiruppathur (Uzhavar Sandhai) separate from Tirupathur district,
//   and strips blank-market placeholders for Kanyakumari, Nilgiris, and Ranipet.

const normalizeTnKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/uzhavar\s+santhai/gi, "uzhavarsandhai")
    .replace(/[^a-z0-9]/g, "");

const TAMIL_NADU_CANONICAL_DISTRICTS = [
  "Ariyalur",
  "Chengalpattu",
  "Chennai",
  "Coimbatore",
  "Cuddalore",
  "Dharmapuri",
  "Dindigul",
  "Erode",
  "Kallakurichi",
  "Kanchipuram",
  "Kanyakumari",
  "Karur",
  "Krishnagiri",
  "Madurai",
  "Mayiladuthurai",
  "Nagapattinam",
  "Namakkal",
  "Nilgiris",
  "Perambalur",
  "Pudukkottai",
  "Ramanathapuram",
  "Ranipet",
  "Salem",
  "Sivaganga",
  "Tenkasi",
  "Thanjavur",
  "Theni",
  "Thoothukudi",
  "Tiruchirappalli",
  "Tirunelveli",
  "Tirupathur",
  "Tiruppur",
  "Tiruvallur",
  "Tiruvannamalai",
  "Tiruvarur",
  "Vellore",
  "Viluppuram",
  "Virudhunagar",
];

const TAMIL_NADU_DISTRICT_ALIASES = {
  "Chengalpattu": ["Chengalpattu", "Chengalpet", "Chingleput"],
  "Chennai": ["Chennai", "Madras"],
  "Kallakurichi": ["Kallakurichi", "Kallakuruchi"],
  "Kanchipuram": ["Kanchipuram", "Kancheepuram"],
  "Kanyakumari": [
    "Kanyakumari",
    "Kanniyakumari",
    "Kannyiakumari",
    "Nagercoil (Kannyiakumari)",
    "Nagercoil (Kanniyakumari)",
  ],
  "Nilgiris": ["Nilgiris", "The Nilgiris"],
  "Pudukkottai": ["Pudukkottai", "Pudukottai"],
  "Ramanathapuram": ["Ramanathapuram", "Ramnad"],
  "Sivaganga": ["Sivaganga", "Sivagangai"],
  "Tenkasi": ["Tenkasi", "Thenkasi"],
  "Thanjavur": ["Thanjavur", "Tanjore"],
  "Thoothukudi": ["Thoothukudi", "Tuticorin"],
  "Tiruchirappalli": ["Tiruchirappalli", "Thiruchirappalli", "Tiruchirapalli", "Trichy"],
  "Tirunelveli": ["Tirunelveli", "Thirunelveli"],
  "Tirupathur": ["Tirupathur", "Thirupathur", "Tirupattur"],
  "Tiruppur": ["Tiruppur", "Thiruppur", "Thirupur", "Tirupur"],
  "Tiruvallur": ["Tiruvallur", "Thiruvallur", "Thiruvellore", "Tiruvellore"],
  "Tiruvannamalai": ["Tiruvannamalai", "Thiruvannamalai"],
  "Tiruvarur": ["Tiruvarur", "Thiruvarur"],
  "Viluppuram": ["Viluppuram", "Villupuram"],
};

const TAMIL_NADU_DATAGOV_DISTRICT_QUERIES = {
  "Chengalpattu": ["Chengalpattu", "Chengalpet", "Kancheepuram"],
  "Kallakurichi": ["Kallakuruchi", "Kallakurichi", "Villupuram"],
  "Kanchipuram": ["Kancheepuram", "Kanchipuram"],
  "Kanyakumari": ["Nagercoil (Kannyiakumari)", "Kannyiakumari", "Kanyakumari"],
  "Mayiladuthurai": ["Mayiladuthurai", "Nagapattinam"],
  "Nilgiris": ["The Nilgiris", "Nilgiris"],
  "Pudukkottai": ["Pudukkottai", "Pudukottai"],
  "Ranipet": ["Ranipet", "Vellore"],
  "Sivaganga": ["Sivaganga", "Sivagangai", "Ramanathapuram"],
  "Tenkasi": ["Tenkasi", "Thenkasi", "Thirunelveli", "Tirunelveli"],
  "Thoothukudi": ["Tuticorin", "Thoothukudi"],
  "Tiruchirappalli": ["Thiruchirappalli", "Tiruchirappalli"],
  "Tirunelveli": ["Thirunelveli", "Tirunelveli"],
  "Tirupathur": ["Thirupathur", "Vellore", "Tirupathur"],
  "Tiruppur": ["Thirupur", "Thiruppur", "Coimbatore", "Erode"],
  "Tiruvallur": ["Thiruvellore", "Thiruvallur", "Kancheepuram"],
  "Tiruvannamalai": ["Thiruvannamalai", "Tiruvannamalai"],
  "Tiruvarur": ["Thiruvarur", "Tiruvarur"],
  "Viluppuram": ["Villupuram", "Viluppuram"],
};

// Specific markets whose Data.gov.in Historical/Live district differs from current official district
const TAMIL_NADU_DATAGOV_MARKET_PARENT_DISTRICT = {
  "Acharapakkam": ["Kancheepuram", "Chengalpattu"],
  "Alangiyam": ["Erode", "Thiruppur"],
  "Ambur": ["Thirupathur", "Vellore"],
  "Ammoor": ["Ranipet", "Vellore"],
  "Arakkonam": ["Vellore", "Ranipet"],
  "Arcot": ["Ranipet", "Vellore"],
  "Arcot (Uzhavar Sandhai)": ["Ranipet"],
  "Chengalpattu": ["Kancheepuram", "Chengalpattu"],
  "Chinnasalem": ["Villupuram", "Kallakurichi"],
  "Dharapuram": ["Thirupur", "Erode"],
  "Dharapuram (Uzhavar Sandhai)": ["Thirupur", "Thiruppur"],
  "Gummidipoondi": ["Kancheepuram", "Thiruvellore"],
  "Kalavai": ["Ranipet", "Vellore"],
  "Kallakurichi": ["Villupuram", "Kallakurichi"],
  "Kallakurichi (Uzhavar Sandhai)": ["Kallakuruchi", "Kallakurichi"],
  "Kangeyam": ["Thirupur", "Erode"],
  "Kangeyam (Uzhavar Sandhai)": ["Thirupur", "Thiruppur"],
  "Kaveripakkam": ["Vellore", "Ranipet"],
  "Kunnathur": ["Erode", "Thiruppur"],
  "Kuttalam": ["Mayiladuthurai", "Nagapattinam"],
  "Madathukulam": ["Thiruppur", "Coimbatore"],
  "Maduranthagam": ["Chengalpet", "Kancheepuram"],
  "Manalurpet": ["Villupuram", "Kallakurichi"],
  "Mayiladuthurai": ["Nagapattinam", "Mayiladuthurai"],
  "Mayiladuthurai (Uzhavar Sandhai)": ["Mayiladuthurai", "Nagapattinam"],
  "Mulanur": ["Erode", "Thiruppur"],
  "Muthur": ["Erode", "Thiruppur"],
  "Natrampalli (Uzhavar Sandhai)": ["Thirupathur"],
  "Nazarethpettai": ["Kancheepuram", "Thiruvellore"],
  "Palladam": ["Thirupur", "Coimbatore", "Thiruppur"],
  "Palladam (Uzhavar Sandhai)": ["Thirupur", "Thiruppur"],
  "Pallipattu": ["Kancheepuram", "Thiruvellore"],
  "Pethappampatti": ["Thiruppur", "Coimbatore"],
  "Pongalur": ["Thiruppur", "Coimbatore"],
  "Ponneri": ["Kancheepuram", "Thiruvellore"],
  "Pudupalayam": ["Coimbatore", "Thiruppur"],
  "Ranipet (Uzhavar Sandhai)": ["Ranipet"],
  "Sankarankovil": ["Thirunelveli", "Thenkasi"],
  "Sankarankovil (Uzhavar Sandhai)": ["Tenkasi", "Thenkasi"],
  "Sankarapuram": ["Villupuram", "Kallakurichi"],
  "Sankarapuram (Uzhavar Sandhai)": ["Kallakuruchi", "Kallakurichi"],
  "Sembanarkoil": ["Nagapattinam", "Mayiladuthurai"],
  "Sevur": ["Coimbatore", "Thiruppur"],
  "Sirkali": ["Nagapattinam", "Mayiladuthurai"],
  "Sirkali (Uzhavar Sandhai)": ["Mayiladuthurai", "Nagapattinam"],
  "Sivaganga": ["Ramanathapuram", "Sivaganga"],
  "Tenkasi": ["Thirunelveli", "Tenkasi"],
  "Thirukalukundram": ["Kancheepuram", "Chengalpattu"],
  "Thirukovilur": ["Villupuram", "Kallakurichi"],
  "Thirunavalur": ["Kallakuruchi", "Kallakurichi"],
  "Thiyagadurgam": ["Villupuram", "Kallakurichi"],
  "Tiruchengode (Agri. Coop. Marketing Society)": ["Salem", "Namakkal"],
  "Tiruppathur (Uzhavar Sandhai)": ["Sivaganga", "Sivagangai"],
  "Tirupathur": ["Vellore", "Thirupathur"],
  "Tiruppur": ["Coimbatore", "Thiruppur"],
  "Tiruttani": ["Thiruvallur", "Kancheepuram", "Thiruvellore"],
  "Udumalpet": ["Coimbatore", "Thiruppur"],
  "Ulundurpettai": ["Villupuram", "Kallakurichi"],
  "Uthukottai": ["Kancheepuram", "Thiruvallur"],
  "Vaniyambadi": ["Vellore", "Thirupathur"],
  "Vaniyambadi (Uzhavar Sandhai)": ["Thirupathur"],
  "Vellakovil": ["Erode", "Thiruppur"],
};

const TAMIL_NADU_LEGACY_PARENT_DISTRICTS = {
  "Chengalpattu": ["Kanchipuram", "Kancheepuram"],
  "Kallakurichi": ["Villupuram", "Viluppuram"],
  "Mayiladuthurai": ["Nagapattinam"],
  "Namakkal": ["Salem"],
  "Ranipet": ["Vellore"],
  "Sivaganga": ["Ramanathapuram"],
  "Tenkasi": ["Tirunelveli", "Thirunelveli"],
  "Tirupathur": ["Vellore"],
  "Tiruppur": ["Coimbatore", "Erode"],
  "Tiruvallur": ["Kanchipuram", "Kancheepuram"],
};

const TAMIL_NADU_MARKET_QUERY_DISTRICTS = {
  "Tiruchengode (Agri. Coop. Marketing Society)": ["Salem"],
  "Sivaganga": ["Ramanathapuram"],
};

// Districts where district === market ONLY reflects blank-market CSV seeding placeholders
const TN_BLANK_PLACEHOLDER_DISTRICTS = new Set([
  "kanyakumari",
  "nilgiris",
  "ranipet",
]);

/**
 * Verified Tamil Nadu markets across all 38 districts covering all 7,471,577
 * Data.gov.in Historical rows, Live API (124+ markets), MongoDB, and Kaggle/CSV.
 */
const TAMIL_NADU_DISTRICT_MARKETS = {
  "Ariyalur": {
    "Andimadam": ["Andimadam", "Andimadam RM", "Andimadom", "Andimadom APMC"],
    "Ariyalur": ["Ariyalur", "Ariyalur RM", "Ariyalur Market", "Ariyalur Market APMC"],
    "Ariyalur (Uzhavar Sandhai)": [
      "Ariyalur (Uzhavar Sandhai)",
      "Ariyalur(Uzhavar Sandhai)",
      "Ariyalur(Uzhavar Sandhai) APMC",
    ],
    "Jayankondam": [
      "Jayankondam",
      "Jayankondam RM",
      "Jayankondam  RM",
      "Jayamkondam",
      "Jayamkondam APMC",
    ],
    "Jayankondam (Uzhavar Sandhai)": [
      "Jayankondam (Uzhavar Sandhai)",
      "Jeyankondam (Uzhavar Sandhai )",
      "Jeyankondam (Uzhavar Sandhai ) APMC",
    ],
  },
  "Chengalpattu": {
    "Acharapakkam": ["Acharapakkam", "Acharapakkam APMC"],
    "Chengalpattu": ["Chengalpattu", "Chengalpattu APMC"],
    "Chengalpattu (Uzhavar Sandhai)": [
      "Chengalpattu (Uzhavar Sandhai)",
      "Chengalpet (Uzhavar Sandhai)",
      "Chengalpet(Uzhavar Sandhai )",
      "Chengalpet(Uzhavar Sandhai ) APMC",
    ],
    "Guduvancheri (Uzhavar Sandhai)": [
      "Guduvancheri (Uzhavar Sandhai)",
      "Guduvancheri(Uzhavar Sandhai )",
      "Guduvancheri(Uzhavar Sandhai ) APMC",
    ],
    "Jameenrayapettai (Uzhavar Sandhai)": [
      "Jameenrayapettai (Uzhavar Sandhai)",
      "Jameenrayapettai(Uzhavar Sandhai )",
      "Jameenrayapettai(Uzhavar Sandhai ) APMC",
    ],
    "Maduranthagam": ["Maduranthagam", "Maduranthagam APMC", "Madurantagam RM"],
    "Maduranthagam (Uzhavar Sandhai)": [
      "Maduranthagam (Uzhavar Sandhai)",
      "Madhuranthagam (Uzhavar Sandhai)",
      "Madhuranthagam(Uzhavar Sandhai )",
      "Madhuranthagam(Uzhavar Sandhai ) APMC",
    ],
    "Medavakkam (Uzhavar Sandhai)": [
      "Medavakkam (Uzhavar Sandhai)",
      "Medavakkam(Uzhavar Sandhai )",
      "Medavakkam(Uzhavar Sandhai ) APMC",
    ],
    "Nanganallur (Uzhavar Sandhai)": [
      "Nanganallur (Uzhavar Sandhai)",
      "Nanganallur(Uzhavar Sandhai )",
      "Nanganallur(Uzhavar Sandhai ) APMC",
    ],
    "Pallavaram (Uzhavar Sandhai)": [
      "Pallavaram (Uzhavar Sandhai)",
      "Pallavaram(Uzhavar Sandhai )",
      "Pallavaram(Uzhavar Sandhai ) APMC",
    ],
    "Thirukalukundram": ["Thirukalukundram", "Thirukkalukundram", "Thirukkalukundram APMC"],
    "Thirukalukundram (Uzhavar Sandhai)": [
      "Thirukalukundram (Uzhavar Sandhai)",
      "Thirukalukundram(Uzhavar Sandhai )",
      "Thirukalukundram(Uzhavar Sandhai ) APMC",
    ],
  },
  "Chennai": {
    "Chennai": ["Chennai"],
    "Koyambedu": ["Koyambedu"],
  },
  "Coimbatore": {
    "Anaimalai": ["Anaimalai"],
    "Annur": ["Annur"],
    "Coimbatore": ["Coimbatore", "Coimbatore APMC"],
    "Karamadai": ["Karamadai"],
    "Kinathukadavu": ["Kinathukadavu", "Kianthukadavu"],
    "Kurichi (Uzhavar Sandhai)": [
      "Kurichi (Uzhavar Sandhai)",
      "Kurichi(Uzhavar Sandhai )",
      "Kurichi(Uzhavar Sandhai ) APMC",
    ],
    "Mettupalayam (Uzhavar Sandhai)": [
      "Mettupalayam (Uzhavar Sandhai)",
      "Mettupalayam(Uzhavar Sandhai )",
      "Mettupalayam(Uzhavar Sandhai ) APMC",
    ],
    "Negamam": ["Negamam"],
    "Pollachi": ["Pollachi"],
    "Pollachi (Uzhavar Sandhai)": [
      "Pollachi (Uzhavar Sandhai)",
      "Pollachi(Uzhavar Sandhai )",
      "Pollachi(Uzhavar Sandhai ) APMC",
    ],
    "R.S. Puram (Uzhavar Sandhai)": [
      "R.S. Puram (Uzhavar Sandhai)",
      "Rspuram (Uzhavar Sandhai)",
      "RSPuram(Uzhavar Sandhai )",
      "RSPuram(Uzhavar Sandhai ) APMC",
    ],
    "Senjeri": ["Senjeri", "Chengeri"],
    "Singanallur (Uzhavar Sandhai)": [
      "Singanallur (Uzhavar Sandhai)",
      "Singanallur(Uzhavar Sandhai )",
      "Singanallur(Uzhavar Sandhai ) APMC",
    ],
    "Sulur": ["Sulur", "Sulur RM"],
    "Sulur (Uzhavar Sandhai)": [
      "Sulur (Uzhavar Sandhai)",
      "Sulur(Uzhavar Sandhai )",
      "Sulur(Uzhavar Sandhai ) APMC",
    ],
    "Sundarapuram (Uzhavar Sandhai)": [
      "Sundarapuram (Uzhavar Sandhai)",
      "Sundarapuram(Uzhavar Sandhai )",
      "Sundarapuram(Uzhavar Sandhai ) APMC",
    ],
    "Thondamuthur": ["Thondamuthur", "Thondamuthur RM"],
    "Vadavalli (Uzhavar Sandhai)": [
      "Vadavalli (Uzhavar Sandhai)",
      "Vadavalli(Uzhavar Sandhai )",
      "Vadavalli(Uzhavar Sandhai ) APMC",
    ],
  },
  "Cuddalore": {
    "Chidambaram": ["Chidambaram"],
    "Chidambaram (Uzhavar Sandhai)": [
      "Chidambaram (Uzhavar Sandhai)",
      "Chidambaram(Uzhavar Sandhai )",
      "Chidambaram(Uzhavar Sandhai ) APMC",
    ],
    "Cuddalore": ["Cuddalore"],
    "Cuddalore (Uzhavar Sandhai)": [
      "Cuddalore (Uzhavar Sandhai)",
      "Cuddalore(Uzhavar Sandhai )",
      "Cuddalore(Uzhavar Sandhai ) APMC",
    ],
    "Kattumannarkoil": ["Kattumannarkoil", "Kattumaner koil"],
    "Kurinjipadi": ["Kurinjipadi", "Kurinchipadi", "Kurunchipadi RM"],
    "Panruti": ["Panruti", "Panruti APMC", "Panruti RM"],
    "Panruti (Uzhavar Sandhai)": [
      "Panruti (Uzhavar Sandhai)",
      "Panruti(Uzhavar Sandhai )",
      "Panruti(Uzhavar Sandhai ) APMC",
    ],
    "Sethiathoppu": ["Sethiathoppu", "Sethiyathope"],
    "Srimushnam": ["Srimushnam", "Shrimushnam", "Srimushnam RM"],
    "Tittakudi": ["Tittakudi"],
    "Vadalur (Uzhavar Sandhai)": [
      "Vadalur (Uzhavar Sandhai)",
      "Vadalur(Uzhavar Sandhai )",
      "Vadalur(Uzhavar Sandhai ) APMC",
    ],
    "Veppur": ["Veppur", "Veppur APMC", "Veppur RM"],
    "Virudhachalam": ["Virudhachalam", "Virudhachalam RM"],
    "Virudhachalam (Uzhavar Sandhai)": [
      "Virudhachalam (Uzhavar Sandhai)",
      "Viruthachalam (Uzhavar Sandhai)",
      "Viruthachalam(Uzhavar Sandhai )",
      "Viruthachalam(Uzhavar Sandhai ) APMC",
    ],
  },
  "Dharmapuri": {
    "Ajattihalli (Uzhavar Sandhai)": [
      "Ajattihalli (Uzhavar Sandhai)",
      "A. Jattihalli (Uzhavar Sandhai)",
      "A.Jattihalli(Uzhavar Sandhai )",
      "AJattihalli(Uzhavar Sandhai )",
      "AJattihalli(Uzhavar Sandhai ) APMC",
    ],
    "Dharmapuri": ["Dharmapuri", "Dharampuri", "Dharampuri RM"],
    "Dharmapuri (Uzhavar Sandhai)": [
      "Dharmapuri (Uzhavar Sandhai)",
      "Dharmapuri(Uzhavar Sandhai )",
      "Dharmapuri(Uzhavar Sandhai ) APMC",
    ],
    "Harur": ["Harur", "Harur RM", "Arur"],
    "Harur (Uzhavar Sandhai)": [
      "Harur (Uzhavar Sandhai)",
      "Harur(Uzhavar Sandhai )",
      "Harur(Uzhavar Sandhai ) APMC",
    ],
    "Kambainallur": ["Kambainallur"],
    "Karimangalam (Uzhavar Sandhai)": [
      "Karimangalam (Uzhavar Sandhai)",
      "Karimangalam(Uzhavar Sandhai)",
    ],
    "Palacode": ["Palacode", "Palakode"],
    "Palacode (Uzhavar Sandhai)": [
      "Palacode (Uzhavar Sandhai)",
      "Palacode(Uzhavar Sandhai )",
      "Palacode(Uzhavar Sandhai ) APMC",
    ],
    "Papparapatti": ["Papparapatti"],
    "Pappireddipatti": ["Pappireddipatti"],
    "Pennagaram": ["Pennagaram", "Pennagaram APMC"],
    "Pennagaram (Uzhavar Sandhai)": [
      "Pennagaram (Uzhavar Sandhai)",
      "Pennagaram(Uzhavar Sandhai )",
      "Pennagaram(Uzhavar Sandhai ) APMC",
    ],
  },
  "Dindigul": {
    "Batlagundu": ["Batlagundu", "Vathlagundu"],
    "Batlagundu (Uzhavar Sandhai)": [
      "Batlagundu (Uzhavar Sandhai)",
      "Batlagundu(Uzhavar Sandhai )",
    ],
    "Chinnalapatti (Uzhavar Sandhai)": [
      "Chinnalapatti (Uzhavar Sandhai)",
      "Chinnalapatti(Uzhavar Sandhai )",
      "Chinnalapatti(Uzhavar Sandhai ) APMC",
    ],
    "Dindigul": ["Dindigul"],
    "Dindigul (Uzhavar Sandhai)": [
      "Dindigul (Uzhavar Sandhai)",
      "Dindigul(Uzhavar Sandhai )",
      "Dindigul(Uzhavar Sandhai ) APMC",
    ],
    "Gopalpatti": ["Gopalpatti"],
    "Kodaikanal (Uzhavar Sandhai)": [
      "Kodaikanal (Uzhavar Sandhai)",
      "Kodaikkanal(Uzhavar Sandhai)",
      "Kodaikkanal(Uzhavar Sandhai ) APMC",
    ],
    "Natham": ["Natham"],
    "Oddanchatram": ["Oddanchatram", "Oddunchairum"],
    "Palani": ["Palani", "Palani APMC"],
    "Palani (Uzhavar Sandhai)": [
      "Palani (Uzhavar Sandhai)",
      "Palani(Uzhavar Sandhai )",
      "Palani(Uzhavar Sandhai ) APMC",
    ],
    "Vadamadurai": ["Vadamadurai", "Vadamadurai  "],
    "Vedasandur": ["Vedasandur", "Vedachandur"],
    "Vedasandur (Uzhavar Sandhai)": [
      "Vedasandur (Uzhavar Sandhai)",
      "Vedasandur(Uzhavar Sandhai )",
      "Vedasanthur (Uzhavar Sandhai)",
      "Vedasanthur(Uzhavar Sandhai )",
      "Vedasanthur(Uzhavar Sandhai ) APMC",
    ],
  },
  "Erode": {
    "Anthiyur": ["Anthiyur"],
    "Avalpoondurai": ["Avalpoondurai", "Avalpoonthurai"],
    "Bhavani": ["Bhavani"],
    "Boothapadi": ["Boothapadi"],
    "Chithode": ["Chithode"],
    "Elumathur": ["Elumathur", "Elumathur APMC"],
    "Erode": ["Erode", "Erode APMC", "Erode RM"],
    "Gobichettipalayam": ["Gobichettipalayam"],
    "Gobichettipalayam (Uzhavar Sandhai)": [
      "Gobichettipalayam (Uzhavar Sandhai)",
      "Gobichettipalayam(Uzhavar Sandhai )",
      "Gobichettipalayam(Uzhavar Sandhai ) APMC",
    ],
    "Kavindapadi": ["Kavindapadi", "Kavunthapadi"],
    "Kodumudi": ["Kodumudi"],
    "Mylampadi": ["Mylampadi", "Maylampadi"],
    "Nambiyur": ["Nambiyur"],
    "Periyar Nagar (Uzhavar Sandhai)": [
      "Periyar Nagar (Uzhavar Sandhai)",
      "Periyar Nagar(Uzhavar Sandhai )",
      "Periyar Nagar(Uzhavar Sandhai ) APMC",
    ],
    "Perundurai": ["Perundurai", "Perundurai APMC", "Perundurai RM"],
    "Perundurai (Uzhavar Sandhai)": [
      "Perundurai (Uzhavar Sandhai)",
      "Perundurai(Uzhavar Sandhai )",
      "Perundurai(Uzhavar Sandhai ) APMC",
    ],
    "Punchaipuliampatti": ["Punchaipuliampatti", "Punchaipuliyampatti"],
    "Sampath Nagar (Uzhavar Sandhai)": [
      "Sampath Nagar (Uzhavar Sandhai)",
      "Sampath Nagar(Uzhavar Sandhai )",
      "Sampath Nagar(Uzhavar Sandhai ) APMC",
    ],
    "Sathyamangalam": ["Sathyamangalam", "Sathyamangalam APMC"],
    "Sathyamangalam (Uzhavar Sandhai)": [
      "Sathyamangalam (Uzhavar Sandhai)",
      "Sathiyamagalam (Uzhavar Sandhai)",
      "Sathiyamagalam(Uzhavar Sandhai )",
      "Sathiyamagalam(Uzhavar Sandhai ) APMC",
    ],
    "Sivagiri": ["Sivagiri"],
    "Thalavadi": ["Thalavadi"],
    "Thalavadi (Uzhavar Sandhai)": [
      "Thalavadi (Uzhavar Sandhai)",
      "Thalavadi(Uzhavar Sandhai )",
      "Thalavadi(Uzhavar Sandhai ) APMC",
    ],
  },
  "Kallakurichi": {
    "Chinnasalem": ["Chinnasalem", "Chinnasalem APMC", "Chinnasalem RM"],
    "Kallakurichi": ["Kallakurichi", "Kallakurichi APMC", "Kallakurichi RM"],
    "Kallakurichi (Uzhavar Sandhai)": [
      "Kallakurichi (Uzhavar Sandhai)",
      "Kallakurichi(Uzhavar Sandhai )",
      "Kallakurichi(Uzhavar Sandhai ) APMC",
    ],
    "Manalurpet": [
      "Manalurpet",
      "Manalurpet APMC",
      "Manalurpet RM",
      "Manalurpettai",
      "Manalurpettai APMC",
    ],
    "Sankarapuram": [
      "Sankarapuram",
      "Sankarapuram RM",
      "Sangarapuram",
      "Sangarapuram APMC",
    ],
    "Sankarapuram (Uzhavar Sandhai)": [
      "Sankarapuram (Uzhavar Sandhai)",
      "Sankarapuram(Uzhavar Sandhai )",
      "Sankarapuram(Uzhavar Sandhai ) APMC",
    ],
    "Thirukovilur": ["Thirukovilur", "Thirukovilur APMC", "Thirukoilur RM"],
    "Thirunavalur": ["Thirunavalur", "Thirunavalur APMC", "Thirunavalur RM"],
    "Thiyagadurgam": ["Thiyagadurgam", "Thiryagadurgam"],
    "Ulundurpettai": ["Ulundurpettai", "Ulundurpettai APMC", "Ulundurpet RM"],
  },
  "Kanchipuram": {
    "Kanchipuram": ["Kanchipuram", "Kanchipuram APMC"],
    "Kanchipuram (Uzhavar Sandhai)": [
      "Kanchipuram (Uzhavar Sandhai)",
      "Kancheepuram (Uzhavar Sandhai)",
      "Kancheepuram(Uzhavar Sandhai )",
      "Kancheepuram(Uzhavar Sandhai ) APMC",
    ],
    "Kundrathur (Uzhavar Sandhai)": [
      "Kundrathur (Uzhavar Sandhai)",
      "Kundrathur(Uzhavar Sandhai )",
      "Kundrathur(Uzhavar Sandhai ) APMC",
    ],
    "Padappai (Uzhavar Sandhai)": [
      "Padappai (Uzhavar Sandhai)",
      "Padappai(Uzhavar Sandhai )",
      "Padappai(Uzhavar Sandhai ) APMC",
    ],
    "Sunguvarchatram": ["Sunguvarchatram", "Sunguvarchatram APMC"],
    "Sunguvarchatram (Uzhavar Sandhai)": [
      "Sunguvarchatram (Uzhavar Sandhai)",
      "Sunguvarchatram(Uzhavar Sandhai )",
      "Sunguvarchatram(Uzhavar Sandhai ) APMC",
    ],
    "Uthiramerur": ["Uthiramerur", "Uthiramerur APMC", "Uthiramerur RM"],
  },
  "Kanyakumari": {
    "Eathamozhi": ["Eathamozhi"],
    "Kaliyakkavilai": ["Kaliyakkavilai", "Kalliakavillai"],
    "Kulasekaram": ["Kulasekaram"],
    "Monday Market": ["Monday Market", "Monday Market APMC", "Monday Market RM"],
    "Myladi (Uzhavar Sandhai)": [
      "Myladi (Uzhavar Sandhai)",
      "Myladi(Uzhavar Sandhai )",
      "Myladi(Uzhavar Sandhai ) APMC",
    ],
    "Thoduvetty": ["Thoduvetty"],
    "Vadaseri": ["Vadaseri", "Vadaseri APMC", "Vadaseri RM"],
  },
  "Karur": {
    "Chinnadharapuram": ["Chinnadharapuram", "Chinnadharapuram APMC"],
    "Gandhigramam (Uzhavar Sandhai)": [
      "Gandhigramam (Uzhavar Sandhai)",
      "Gandhigramam(Uzhavar Sandhai)",
    ],
    "Karur": ["Karur", "Karur APMC"],
    "Karur (Uzhavar Sandhai)": [
      "Karur (Uzhavar Sandhai)",
      "Karur(Uzhavar Sandhai )",
      "Karur(Uzhavar Sandhai ) APMC",
    ],
    "Kulithalai": ["Kulithalai", "Kulithalai APMC"],
    "Kulithalai (Uzhavar Sandhai)": [
      "Kulithalai (Uzhavar Sandhai)",
      "Kulithalai(Uzhavar Sandhai )",
      "Kulithalai(Uzhavar Sandhai ) APMC",
    ],
    "Pallapatti (Uzhavar Sandhai)": [
      "Pallapatti (Uzhavar Sandhai)",
      "Pallapatti (Uzhavar Sandhai )",
      "Pallapatti (Uzhavar Sandhai ) APMC",
    ],
    "Velayuthampalayam (Uzhavar Sandhai)": [
      "Velayuthampalayam (Uzhavar Sandhai)",
      "Velayuthampalayam(Uzhavar Sandhai )",
      "Velayuthampalayam(Uzhavar Sandhai ) APMC",
    ],
    "Vengamedu (Uzhavar Sandhai)": [
      "Vengamedu (Uzhavar Sandhai)",
      "Vengamedu(Uzhavar Sandhai )",
      "Vengamedu(Uzhavar Sandhai ) APMC",
    ],
  },
  "Krishnagiri": {
    "Avallapalli (Uzhavar Sandhai)": [
      "Avallapalli (Uzhavar Sandhai)",
      "Avallapalli(Uzhavar Sandhai )",
      "Avallapalli(Uzhavar Sandhai ) APMC",
    ],
    "Bargur": ["Bargur"],
    "Denkanikottai": ["Denkanikottai"],
    "Denkanikottai (Uzhavar Sandhai)": [
      "Denkanikottai (Uzhavar Sandhai)",
      "Denkanikottai(Uzhavar Sandhai )",
      "Denkanikottai(Uzhavar Sandhai ) APMC",
    ],
    "Hosur": ["Hosur"],
    "Hosur (Uzhavar Sandhai)": [
      "Hosur (Uzhavar Sandhai)",
      "Hosur(Uzhavar Sandhai )",
      "Hosur(Uzhavar Sandhai ) APMC",
    ],
    "Kaveripattinam (Uzhavar Sandhai)": [
      "Kaveripattinam (Uzhavar Sandhai)",
      "Kaveripattinam(Uzhavar Sandhai )",
      "Kaveripattinam(Uzhavar Sandhai ) APMC",
    ],
    "Krishnagiri": ["Krishnagiri", "Krishnagiri APMC"],
    "Krishnagiri (Uzhavar Sandhai)": [
      "Krishnagiri (Uzhavar Sandhai)",
      "Krishnagiri(Uzhavar Sandhai )",
      "Krishnagiri(Uzhavar Sandhai ) APMC",
    ],
    "Pochampalli": ["Pochampalli"],
    "Uthangarai": ["Uthangarai"],
  },
  "Madurai": {
    "Anaiyur (Uzhavar Sandhai)": [
      "Anaiyur (Uzhavar Sandhai)",
      "Anaiyur(Uzhavar Sandhai )",
      "Anaiyur(Uzhavar Sandhai ) APMC",
    ],
    "Anna Nagar (Uzhavar Sandhai)": [
      "Anna Nagar (Uzhavar Sandhai)",
      "Anna nagar(Uzhavar Sandhai )",
      "Anna nagar(Uzhavar Sandhai ) APMC",
    ],
    "Chokkikulam (Uzhavar Sandhai)": [
      "Chokkikulam (Uzhavar Sandhai)",
      "Chokkikulam(Uzhavar Sandhai )",
      "Chokkikulam(Uzhavar Sandhai ) APMC",
    ],
    "Madurai": ["Madurai", "Madurai APMC", "Madurai RM"],
    "Melur": ["Melur"],
    "Melur (Uzhavar Sandhai)": [
      "Melur (Uzhavar Sandhai)",
      "Melur(Uzhavar Sandhai )",
      "Melur(Uzhavar Sandhai ) APMC",
    ],
    "Palanganatham (Uzhavar Sandhai)": [
      "Palanganatham (Uzhavar Sandhai)",
      "Palanganatham(Uzhavar Sandhai )",
      "Palanganatham(Uzhavar Sandhai ) APMC",
    ],
    "Thirumangalam": ["Thirumangalam", "Thirumangalam APMC", "Thirumangalam RM"],
    "Thirumangalam (Uzhavar Sandhai)": [
      "Thirumangalam (Uzhavar Sandhai)",
      "Thirumangalam(Uzhavar Sandhai )",
      "Thirumangalam(Uzhavar Sandhai ) APMC",
    ],
    "Usilampatti": ["Usilampatti", "Usilampatti RM", "Usilampatty", "Usilampatty APMC"],
    "Usilampatti (Uzhavar Sandhai)": [
      "Usilampatti (Uzhavar Sandhai)",
      "Usilampatti(Uzhavar Sandhai )",
      "Usilampatti(Uzhavar Sandhai ) APMC",
    ],
  },
  "Mayiladuthurai": {
    "Kuttalam": ["Kuttalam", "Kuttalam RM", "Kuttulam"],
    "Mayiladuthurai": ["Mayiladuthurai", "Mayiladuthurai RM", "Mailaduthurai"],
    "Mayiladuthurai (Uzhavar Sandhai)": [
      "Mayiladuthurai (Uzhavar Sandhai)",
      "Mayiladuthurai(Uzhavar Sandhai )",
      "Mayiladuthurai(Uzhavar Sandhai ) APMC",
    ],
    "Sembanarkoil": ["Sembanarkoil", "Sembanarkoil APMC", "Sembanarkoil RM"],
    "Sirkali": ["Sirkali", "Sirkazhi", "Sirkazhi RM"],
    "Sirkali (Uzhavar Sandhai)": [
      "Sirkali (Uzhavar Sandhai)",
      "Sirkali(Uzhavar Sandhai )",
      "Sirkali(Uzhavar Sandhai ) APMC",
    ],
  },
  "Nagapattinam": {
    "Kilvelur": ["Kilvelur"],
    "Nagapattinam": ["Nagapattinam"],
    "Nagapattinam (Uzhavar Sandhai)": [
      "Nagapattinam (Uzhavar Sandhai)",
      "Nagapattinam(Uzhavar Sandhai )",
      "Nagapattinam(Uzhavar Sandhai ) APMC",
    ],
    "Thirupoondi": ["Thirupoondi"],
    "Vedaranyam": ["Vedaranyam"],
    "Vedaranyam (Uzhavar Sandhai)": [
      "Vedaranyam (Uzhavar Sandhai)",
      "Vedaranyam(Uzhavar Sandhai)",
    ],
  },
  "Namakkal": {
    "Kumarapalayam (Uzhavar Sandhai)": [
      "Kumarapalayam (Uzhavar Sandhai)",
      "Kumarapalayam(Uzhavar Sandhai )",
      "Kumarapalayam(Uzhavar Sandhai ) APMC",
    ],
    "Mohanur (Uzhavar Sandhai)": [
      "Mohanur (Uzhavar Sandhai)",
      "Mohanur(Uzhavar Sandhai )",
      "Mohanur(Uzhavar Sandhai ) APMC",
    ],
    "Namagiripettai": ["Namagiripettai", "Namagiripettai RM"],
    "Namakkal": ["Namakkal", "Namakkal APMC", "Namakkal RM"],
    "Namakkal (Agri. Coop. Marketing Society)": [
      "Namakkal (Agri. Coop. Marketing Society)",
      "Namakkal(Agri. Coop. Marketing Society)",
    ],
    "Namakkal (Uzhavar Sandhai)": [
      "Namakkal (Uzhavar Sandhai)",
      "Namakkal(Uzhavar Sandhai )",
      "Namakkal(Uzhavar Sandhai ) APMC",
    ],
    "Paramathivelur (Uzhavar Sandhai)": [
      "Paramathivelur (Uzhavar Sandhai)",
      "Paramathivelur(Uzhavar Sandhai )",
      "Paramathivelur(Uzhavar Sandhai ) APMC",
    ],
    "Rasipuram": ["Rasipuram", "Rasipuram APMC", "Rasipuram RM"],
    "Rasipuram (Uzhavar Sandhai)": [
      "Rasipuram (Uzhavar Sandhai)",
      "Rasipuram(Uzhavar Sandhai )",
      "Rasipuram(Uzhavar Sandhai ) APMC",
    ],
    "Tiruchengode": [
      "Tiruchengode",
      "Tiruchengode APMC",
      "Tiruchengode RM",
      "Thiruchengodu RM",
    ],
    "Tiruchengode (Agri. Coop. Marketing Society)": [
      "Tiruchengode (Agri. Coop. Marketing Society)",
      "Tiruchengode(Agri. Coop. Marketing Society)",
    ],
    "Velur": ["Velur"],
  },
  "Nilgiris": {
    "Coonoor (Uzhavar Sandhai)": [
      "Coonoor (Uzhavar Sandhai)",
      "Coonoor(Uzhavar Sandhai )",
      "Coonoor(Uzhavar Sandhai ) APMC",
    ],
    "Gudalur (Uzhavar Sandhai)": [
      "Gudalur (Uzhavar Sandhai)",
      "Gudalur(Uzhavar Sandhai )",
      "Gudalur(Uzhavar Sandhai ) APMC",
    ],
    "Kotagiri": ["Kotagiri", "Kothagiri", "Kothagiri APMC", "Kothagiri RM"],
    "Kotagiri (Uzhavar Sandhai)": [
      "Kotagiri (Uzhavar Sandhai)",
      "Kothagiri (Uzhavar Sandhai)",
      "Kothagiri(Uzhavar Sandhai )",
    ],
    "Udhagamandalam (Uzhavar Sandhai)": [
      "Udhagamandalam (Uzhavar Sandhai)",
      "Udhagamandalam(Uzhavar Sandhai )",
      "Udhagamandalam(Uzhavar Sandhai ) APMC",
    ],
  },
  "Perambalur": {
    "Perambalur": ["Perambalur", "Perambalur APMC", "Perambalur RM"],
    "Perambalur (Uzhavar Sandhai)": [
      "Perambalur (Uzhavar Sandhai)",
      "Perambalur(Uzhavar Sandhai )",
      "Perambalur(Uzhavar Sandhai ) APMC",
    ],
  },
  "Pudukkottai": {
    "Alangudi": ["Alangudi"],
    "Alangudi (Uzhavar Sandhai)": [
      "Alangudi (Uzhavar Sandhai)",
      "Alangudi(Uzhavar Sandhai )",
      "Alangudi(Uzhavar Sandhai ) APMC",
    ],
    "Aranthangi": ["Aranthangi", "Aranthangi APMC"],
    "Aranthangi (Uzhavar Sandhai)": [
      "Aranthangi (Uzhavar Sandhai)",
      "Aranthangi(Uzhavar Sandhai )",
      "Aranthangi(Uzhavar Sandhai ) APMC",
    ],
    "Avudaiyarkovil": ["Avudaiyarkovil", "Avudaiyarkoil", "Avudaiyarkovil APMC"],
    "Gandarvakottai (Uzhavar Sandhai)": [
      "Gandarvakottai (Uzhavar Sandhai)",
      "Gandarvakottai(Uzhavar Sandhai )",
      "Gandarvakottai(Uzhavar Sandhai ) APMC",
    ],
    "Karambakkudi (Uzhavar Sandhai)": [
      "Karambakkudi (Uzhavar Sandhai)",
      "Karambakkudi(Uzhavar Sandhai )",
      "Karambakkudi(Uzhavar Sandhai ) APMC",
    ],
    "Ponnamaravathi (Uzhavar Sandhai)": [
      "Ponnamaravathi (Uzhavar Sandhai)",
      "Ponnamaravathi(Uzhavar Sandhai)",
    ],
    "Pudukkottai": ["Pudukkottai", "Pudukottai", "Pudukottai APMC"],
    "Pudukkottai (Uzhavar Sandhai)": [
      "Pudukkottai (Uzhavar Sandhai)",
      "Pudukottai (Uzhavar Sandhai)",
      "Pudukottai(Uzhavar Sandhai )",
      "Pudukottai(Uzhavar Sandhai ) APMC",
    ],
    "Viralimalai (Uzhavar Sandhai)": [
      "Viralimalai (Uzhavar Sandhai)",
      "Viralimalai(Uzhavar Sandhai )",
      "Viralimalai(Uzhavar Sandhai ) APMC",
    ],
  },
  "Ramanathapuram": {
    "Kamuthi": ["Kamuthi", "Kamuthi APMC"],
    "Kamuthi (Uzhavar Sandhai)": [
      "Kamuthi (Uzhavar Sandhai)",
      "Kamuthi(Uzhavar Sandhai )",
      "Kamuthi(Uzhavar Sandhai ) APMC",
    ],
    "Paramakudi": ["Paramakudi", "Paramakudi APMC"],
    "Paramakudi (Uzhavar Sandhai)": [
      "Paramakudi (Uzhavar Sandhai)",
      "Paramakudi(Uzhavar Sandhai )",
      "Paramakudi(Uzhavar Sandhai ) APMC",
    ],
    "Rajasingamangalam": ["Rajasingamangalam"],
    "Ramanathapuram": ["Ramanathapuram", "Ramanathapuram APMC", "Ramanathapuram RM"],
    "Ramanathapuram (Phase 3)": [
      "Ramanathapuram (Phase 3)",
      "Ramanathapuram(phase 3)",
      "Ramanathapuram(phase 3) APMC",
    ],
    "Ramanathapuram (Uzhavar Sandhai)": [
      "Ramanathapuram (Uzhavar Sandhai)",
      "Ramanathapuram(Uzhavar Sandhai )",
      "Ramanathapuram(Uzhavar Sandhai ) APMC",
    ],
  },
  "Ranipet": {
    "Ammoor": ["Ammoor", "Ammoor RM"],
    "Arakkonam": ["Arakkonam", "Arkonam"],
    "Arcot": ["Arcot", "Arcot RM"],
    "Arcot (Uzhavar Sandhai)": [
      "Arcot (Uzhavar Sandhai)",
      "Arcot(Uzhavar Sandhai )",
      "Arcot(Uzhavar Sandhai ) APMC",
    ],
    "Kalavai": ["Kalavai", "Kalavai RM"],
    "Kaveripakkam": ["Kaveripakkam"],
    "Ranipet (Uzhavar Sandhai)": [
      "Ranipet (Uzhavar Sandhai)",
      "Ranipettai (Uzhavar Sandhai)",
      "Ranipettai(Uzhavar Sandhai )",
      "Ranipettai(Uzhavar Sandhai ) APMC",
    ],
  },
  "Salem": {
    "Ammapet (Uzhavar Sandhai)": [
      "Ammapet (Uzhavar Sandhai)",
      "Ammapet(Uzhavar Sandhai )",
      "Ammapet(Uzhavar Sandhai ) APMC",
    ],
    "Attayampatti (Uzhavar Sandhai)": [
      "Attayampatti (Uzhavar Sandhai)",
      "Attayampatti(Uzhavar Sandhai )",
      "Attayampatti(Uzhavar Sandhai ) APMC",
    ],
    "Attur": ["Attur"],
    "Attur (Uzhavar Sandhai)": [
      "Attur (Uzhavar Sandhai)",
      "Athur (Uzhavar Sandhai)",
      "Athur(Uzhavar Sandhai )",
      "Athur(Uzhavar Sandhai ) APMC",
    ],
    "Edappadi": ["Edappadi"],
    "Edappadi (Uzhavar Sandhai)": [
      "Edappadi (Uzhavar Sandhai)",
      "Edapadi (Uzhavar Sandhai)",
      "Edapadi (Uzhavar Sandhai )",
      "Edapadi (Uzhavar Sandhai ) APMC",
    ],
    "Elampillai (Uzhavar Sandhai)": [
      "Elampillai (Uzhavar Sandhai)",
      "Elampillai(Uzhavar Sandhai )",
      "Elampillai(Uzhavar Sandhai ) APMC",
    ],
    "Gangavalli": ["Gangavalli"],
    "Hasthampatti (Uzhavar Sandhai)": [
      "Hasthampatti (Uzhavar Sandhai)",
      "Hasthampatti(Uzhavar Sandhai )",
      "Hasthampatti(Uzhavar Sandhai ) APMC",
    ],
    "Jalagandapuram (Uzhavar Sandhai)": [
      "Jalagandapuram (Uzhavar Sandhai)",
      "Jalagandapuram(Uzhavar Sandhai )",
      "Jalagandapuram(Uzhavar Sandhai ) APMC",
    ],
    "Kadayampatti": ["Kadayampatti", "Kadaiyampatti"],
    "Karumandurai": ["Karumandurai", "Karumanturai"],
    "Kolathur": ["Kolathur"],
    "Konganapuram": ["Konganapuram"],
    "Mecheri (Uzhavar Sandhai)": [
      "Mecheri (Uzhavar Sandhai)",
      "Mecheri(Uzhavar Sandhai)",
    ],
    "Mettur (Uzhavar Sandhai)": [
      "Mettur (Uzhavar Sandhai)",
      "Mettur(Uzhavar Sandhai )",
      "Mettur(Uzhavar Sandhai ) APMC",
    ],
    "Omalur": ["Omalur"],
    "Salem": ["Salem"],
    "Sooramangalam (Uzhavar Sandhai)": [
      "Sooramangalam (Uzhavar Sandhai)",
      "Sooramangalam(Uzhavar Sandhai )",
      "Sooramangalam(Uzhavar Sandhai ) APMC",
    ],
    "Thalaivasal": ["Thalaivasal"],
    "Thammampatti": ["Thammampatti", "Thammampatti RM", "Thammampati", "Thammampati APMC"],
    "Thammampatti (Uzhavar Sandhai)": [
      "Thammampatti (Uzhavar Sandhai)",
      "Thammampatti (Uzhavar Sandhai )",
      "Thammampatti (Uzhavar Sandhai ) APMC",
    ],
    "Thathakapatti (Uzhavar Sandhai)": [
      "Thathakapatti (Uzhavar Sandhai)",
      "Thathakapatti(Uzhavar Sandhai )",
      "Thathakapatti(Uzhavar Sandhai ) APMC",
    ],
    "Vazhapadi": ["Vazhapadi"],
    "Vazhapadi (Uzhavar Sandhai)": [
      "Vazhapadi (Uzhavar Sandhai)",
      "Vazhapadi(Uzhavar Sandhai)",
    ],
  },
  "Sivaganga": {
    "Devakottai": ["Devakottai", "Devakottai APMC", "Devakottai RM"],
    "Devakottai (Uzhavar Sandhai)": [
      "Devakottai (Uzhavar Sandhai)",
      "Devakottai (Uzhavar Sandhai )",
      "Devakottai (Uzhavar Sandhai ) APMC",
    ],
    "Karaikudi": ["Karaikudi", "Karaikudi APMC"],
    "Karaikudi (Uzhavar Sandhai)": [
      "Karaikudi (Uzhavar Sandhai)",
      "Karaikudi(Uzhavar Sandhai )",
      "Karaikudi(Uzhavar Sandhai ) APMC",
    ],
    "Manamadurai": [
      "Manamadurai",
      "Manamadurai  ",
      "Manamadurai  APMC",
      "Manamadurai  RM",
      "Manamadurai RM",
    ],
    "Singampunari": ["Singampunari", "Singampuneri", "Singampuneri RM"],
    "Singampunari (Uzhavar Sandhai)": [
      "Singampunari (Uzhavar Sandhai)",
      "Singampunari(Uzhavar Sandhai )",
      "Singampunari(Uzhavar Sandhai ) APMC",
    ],
    "Sivaganga": ["Sivaganga", "Sivagangai"],
    "Sivaganga (Uzhavar Sandhai)": [
      "Sivaganga (Uzhavar Sandhai)",
      "Sivagangai (Uzhavar Sandhai)",
      "Sivagangai (Uzhavar Sandhai )",
      "Sivagangai (Uzhavar Sandhai ) APMC",
    ],
    "Tiruppathur (Uzhavar Sandhai)": [
      "Tiruppathur (Uzhavar Sandhai)",
      "Tirupatthur (Uzhavar Sandhai)",
      "Tirupatthur(Uzhavar Sandhai )",
      "Tirupatthur(Uzhavar Sandhai ) APMC",
    ],
  },
  "Tenkasi": {
    "Alangulam": ["Alangulam", "Alangulam APMC", "Alangulam RM"],
    "Kadayanallur": ["Kadayanallur", "Kadayanallur APMC"],
    "Pavoorchatram": ["Pavoorchatram", "Pavoorchatram APMC", "Pavoorchatram RM"],
    "Sankarankovil": ["Sankarankovil", "Sankarankovil APMC", "Sankarankovil RM"],
    "Sankarankovil (Uzhavar Sandhai)": [
      "Sankarankovil (Uzhavar Sandhai)",
      "Sankarankoil (Uzhavar Sandhai)",
      "Sankarankoil(Uzhavar Sandhai )",
      "Sankarankoil(Uzhavar Sandhai ) APMC",
    ],
    "Tenkasi": ["Tenkasi", "Thenkasi", "Thenkasi APMC"],
    "Tenkasi (Uzhavar Sandhai)": [
      "Tenkasi (Uzhavar Sandhai)",
      "Tenkasi(Uzhavar Sandhai )",
      "Tenkasi(Uzhavar Sandhai ) APMC",
    ],
    "Tiruvenkadam": ["Tiruvenkadam", "Tiruvenkadam APMC", "Tiruvenkadam RM"],
  },
  "Thanjavur": {
    "Budalur": ["Budalur", "Budalur APMC", "Budalur RM"],
    "Kumbakonam": ["Kumbakonam", "Kumbakonam APMC"],
    "Kumbakonam (Uzhavar Sandhai)": [
      "Kumbakonam (Uzhavar Sandhai)",
      "Kumbakonam (Uzhavar Sandhai )",
      "Kumbakonam (Uzhavar Sandhai ) APMC",
    ],
    "Orathanadu": ["Orathanadu"],
    "Papanadu": ["Papanadu", "Papanadu APMC"],
    "Papanasam": ["Papanasam", "Papanasam APMC"],
    "Papanasam (Uzhavar Sandhai)": [
      "Papanasam (Uzhavar Sandhai)",
      "Papanasam(Uzhavar Sandhai )",
      "Papanasam(Uzhavar Sandhai ) APMC",
    ],
    "Pattukottai": ["Pattukottai", "Pattukottai APMC"],
    "Pattukottai (Uzhavar Sandhai)": [
      "Pattukottai (Uzhavar Sandhai)",
      "Pattukottai(Uzhavar Sandhai )",
      "Pattukottai(Uzhavar Sandhai ) APMC",
    ],
    "Peravurani (Uzhavar Sandhai)": [
      "Peravurani (Uzhavar Sandhai)",
      "Peravurani(Uzhavar Sandhai)",
    ],
    "Thanjavur": ["Thanjavur", "Thanjavur APMC"],
    "Thanjavur (Uzhavar Sandhai)": [
      "Thanjavur (Uzhavar Sandhai)",
      "Thanjavur(Uzhavar Sandhai )",
      "Thanjavur(Uzhavar Sandhai ) APMC",
    ],
    "Thirukkattupalli (Uzhavar Sandhai)": [
      "Thirukkattupalli (Uzhavar Sandhai)",
      "Tirukattupalli (Uzhavar Sandhai)",
      "Tirukattupalli(Uzhavar Sandhai )",
      "Tirukattupalli(Uzhavar Sandhai ) APMC",
    ],
    "Thiruppanandal": ["Thiruppanandal", "Thiruppananthal"],
    "Vallam": ["Vallam", "Vallam APMC"],
  },
  "Theni": {
    "Andipatti (Uzhavar Sandhai)": [
      "Andipatti (Uzhavar Sandhai)",
      "Andipatti(Uzhavar Sandhai )",
      "Andipatti(Uzhavar Sandhai ) APMC",
    ],
    "Bodinayakanur": ["Bodinayakanur", "Bodinayakkanur"],
    "Bodinayakanur (Uzhavar Sandhai)": [
      "Bodinayakanur (Uzhavar Sandhai)",
      "Bodinayakanur(Uzhavar Sandhai )",
      "Bodinayakanur(Uzhavar Sandhai ) APMC",
    ],
    "Chinnamanur": ["Chinnamanur"],
    "Chinnamanur (Uzhavar Sandhai)": [
      "Chinnamanur (Uzhavar Sandhai)",
      "Chinnamanur(Uzhavar Sandhai )",
      "Chinnamanur(Uzhavar Sandhai ) APMC",
    ],
    "Cumbum": ["Cumbum"],
    "Devaram (Uzhavar Sandhai)": [
      "Devaram (Uzhavar Sandhai)",
      "Devaram(Uzhavar Sandhai )",
      "Devaram(Uzhavar Sandhai ) APMC",
    ],
    "Kambam (Uzhavar Sandhai)": [
      "Kambam (Uzhavar Sandhai)",
      "Kambam(Uzhavar Sandhai )",
      "Kambam(Uzhavar Sandhai ) APMC",
    ],
    "Periyakulam (Uzhavar Sandhai)": [
      "Periyakulam (Uzhavar Sandhai)",
      "Periyakulam(Uzhavar Sandhai )",
      "Periyakulam(Uzhavar Sandhai ) APMC",
    ],
    "Theni": ["Theni", "Theni APMC"],
    "Theni (Uzhavar Sandhai)": [
      "Theni (Uzhavar Sandhai)",
      "Theni(Uzhavar Sandhai )",
      "Theni(Uzhavar Sandhai ) APMC",
    ],
  },
  "Thoothukudi": {
    "Ettayapuram": ["Ettayapuram", "Ettayapuram APMC", "Ettayapuram RM"],
    "Kadambur": ["Kadambur", "Kadambur APMC", "Kadambur RM"],
    "Kalugumalai": ["Kalugumalai", "Kalugumalai APMC", "Kalugumalai RM"],
    "Kovilpatti": ["Kovilpatti", "Kovilpatti APMC", "Kovilpatti RM"],
    "Kovilpatti (Uzhavar Sandhai)": [
      "Kovilpatti (Uzhavar Sandhai)",
      "Kovilpatti(Uzhavar Sandhai )",
      "Kovilpatti(Uzhavar Sandhai ) APMC",
    ],
    "Pudur": ["Pudur", "Pudur APMC"],
    "Sathankulam": ["Sathankulam", "Sathankulam APMC", "Sathankulam RM"],
    "Thoothukudi": ["Thoothukudi", "Thoothukudi APMC", "Thoothukudi RM"],
    "Thoothukudi (Uzhavar Sandhai)": [
      "Thoothukudi (Uzhavar Sandhai)",
      "Tuticorin (Uzhavar Sandhai)",
      "Tuticorin(Uzhavar Sandhai )",
      "Tuticorin(Uzhavar Sandhai ) APMC",
    ],
    "Vilathikulam": ["Vilathikulam"],
  },
  "Tiruchirappalli": {
    "K.K. Nagar (Uzhavar Sandhai)": [
      "K.K. Nagar (Uzhavar Sandhai)",
      "KKNagar(Uzhavar Sandhai )",
      "KKNagar(Uzhavar Sandhai ) APMC",
    ],
    "Lalgudi": ["Lalgudi", "Lalgudi APMC"],
    "Lalgudi (Uzhavar Sandhai)": [
      "Lalgudi (Uzhavar Sandhai)",
      "Lalgudi(Uzhavar Sandhai )",
      "Lalgudi(Uzhavar Sandhai ) APMC",
    ],
    "Manachanallur": ["Manachanallur", "Manachanallur APMC"],
    "Manachanallur (Uzhavar Sandhai)": [
      "Manachanallur (Uzhavar Sandhai)",
      "Manachanallur(Uzhavar Sandhai )",
      "Manachanallur(Uzhavar Sandhai ) APMC",
    ],
    "Manapparai": ["Manapparai"],
    "Manapparai (Uzhavar Sandhai)": [
      "Manapparai (Uzhavar Sandhai)",
      "Manapparai(Uzhavar Sandhai )",
      "Manapparai(Uzhavar Sandhai ) APMC",
    ],
    "Musiri (Uzhavar Sandhai)": [
      "Musiri (Uzhavar Sandhai)",
      "Musiri(Uzhavar Sandhai )",
      "Musiri(Uzhavar Sandhai ) APMC",
    ],
    "Thathaiyangarpet": ["Thathaiyangarpet", "Thathaiyangarpet RM"],
    "Thiruverumbur (Uzhavar Sandhai)": [
      "Thiruverumbur (Uzhavar Sandhai)",
      "Thiruverumbur(Uzhavar Sandhai )",
      "Thiruverumbur(Uzhavar Sandhai ) APMC",
    ],
    "Thuraiyur": ["Thuraiyur", "Thuraiyur APMC", "Thuraiyur RM"],
    "Tiruchirappalli": ["Tiruchirappalli", "Trichy", "Trichy APMC"],
  },
  "Tirunelveli": {
    "Ambasamudram": ["Ambasamudram", "Ambasamudram APMC", "Ambasamudram RM"],
    "Ambasamudram (Uzhavar Sandhai)": [
      "Ambasamudram (Uzhavar Sandhai)",
      "Ambasamudram(Uzhavar Sandhai )",
      "Ambasamudram(Uzhavar Sandhai ) APMC",
    ],
    "Kandiyaperi (Uzhavar Sandhai)": [
      "Kandiyaperi (Uzhavar Sandhai)",
      "Kandiyaperi(Uzhavar Sandhai )",
      "Kandiyaperi(Uzhavar Sandhai ) APMC",
    ],
    "Melapalayam (Uzhavar Sandhai)": [
      "Melapalayam (Uzhavar Sandhai)",
      "Melapalayam(Uzhavar Sandhai )",
      "Melapalayam(Uzhavar Sandhai ) APMC",
    ],
    "NGO Colony (Uzhavar Sandhai)": [
      "NGO Colony (Uzhavar Sandhai)",
      "Ngo Colony (Uzhavar Sandhai)",
      "NGO Colony(Uzhavar Sandhai )",
      "NGO Colony(Uzhavar Sandhai ) APMC",
    ],
    "Palayamkottai (Uzhavar Sandhai)": [
      "Palayamkottai (Uzhavar Sandhai)",
      "Palayamkottai(Uzhavar Sandhai )",
      "Palayamkottai(Uzhavar Sandhai ) APMC",
    ],
    "Tirunelveli": [
      "Tirunelveli",
      "Tirunelveli APMC",
      "Tirunelveli RM",
      "Tirunelvali",
      "Tirunelvali APMC",
    ],
    "Tisayanvilai": ["Tisayanvilai", "Tisayanvilai APMC", "Thisayanvilai RM"],
    "Vallioor": ["Vallioor", "Vallioor APMC", "Valliyur RM"],
  },
  "Tirupathur": {
    "Ambur": ["Ambur", "Ambur RM"],
    "Natrampalli (Uzhavar Sandhai)": [
      "Natrampalli (Uzhavar Sandhai)",
      "Natrampalli(Uzhavar Sandhai )",
      "Natrampalli(Uzhavar Sandhai ) APMC",
    ],
    "Tirupathur": ["Tirupathur", "Thirupathur", "Thirupathur APMC", "Thirupathur RM"],
    "Vaniyambadi": ["Vaniyambadi", "Vaniyambadi RM"],
    "Vaniyambadi (Uzhavar Sandhai)": [
      "Vaniyambadi (Uzhavar Sandhai)",
      "Vaniyampadi (Uzhavar Sandhai)",
      "Vaniyampadi(Uzhavar Sandhai )",
      "Vaniyampadi(Uzhavar Sandhai ) APMC",
    ],
  },
  "Tiruppur": {
    "Alangiyam": ["Alangiyam", "Alangiam RM", "Alangeyam", "Alangeyam APMC"],
    "Dharapuram": ["Dharapuram"],
    "Dharapuram (Uzhavar Sandhai)": [
      "Dharapuram (Uzhavar Sandhai)",
      "Dharapuram(Uzhavar Sandhai )",
      "Dharapuram(Uzhavar Sandhai ) APMC",
    ],
    "Kangeyam": ["Kangeyam", "Kangayam"],
    "Kangeyam (Uzhavar Sandhai)": [
      "Kangeyam (Uzhavar Sandhai)",
      "Kangayam (Uzhavar Sandhai)",
      "Kangayam(Uzhavar Sandhai )",
      "Kangayam(Uzhavar Sandhai ) APMC",
    ],
    "Kunnathur": ["Kunnathur"],
    "Madathukulam": ["Madathukulam", "Madathukkulam RM"],
    "Mulanur": ["Mulanur", "Moolanur"],
    "Muthur": ["Muthur"],
    "Palladam": ["Palladam", "Palladam RM"],
    "Palladam (Uzhavar Sandhai)": [
      "Palladam (Uzhavar Sandhai)",
      "Palladam(Uzhavar Sandhai )",
      "Palladam(Uzhavar Sandhai ) APMC",
    ],
    "Pethappampatti": ["Pethappampatti", "Pethappampatti RM"],
    "Pongalur": ["Pongalur", "Pongalur RM"],
    "Pudupalayam": ["Pudupalayam"],
    "Sevur": ["Sevur"],
    "Tiruppur": ["Tiruppur", "Thiruppur", "Thiruppur APMC", "Thiruppur RM"],
    "Tiruppur (North) (Uzhavar Sandhai)": [
      "Tiruppur (North) (Uzhavar Sandhai)",
      "Tiruppur (North) (Uzhavar Sandhai )",
      "Tiruppur (North) (Uzhavar Sandhai ) APMC",
    ],
    "Tiruppur (South) (Uzhavar Sandhai)": [
      "Tiruppur (South) (Uzhavar Sandhai)",
      "Tiruppur (South) (Uzhavar Sandhai )",
      "Tiruppur (South) (Uzhavar Sandhai ) APMC",
    ],
    "Udumalpet": ["Udumalpet", "Udumalpet APMC", "Udumalpettai RM"],
    "Vellakovil": ["Vellakovil", "Vellakkoil"],
  },
  "Tiruvallur": {
    "Ambattur (Uzhavar Sandhai)": [
      "Ambattur (Uzhavar Sandhai)",
      "Ambattur(Uzhavar Sandhai )",
      "Ambattur(Uzhavar Sandhai ) APMC",
    ],
    "Gummidipoondi": ["Gummidipoondi", "Gummidipoondy", "Gummidipoondy APMC"],
    "Naravarikuppam (Uzhavar Sandhai)": [
      "Naravarikuppam (Uzhavar Sandhai)",
      "Naravarikuppam(Uzhavar Sandhai )",
      "Naravarikuppam(Uzhavar Sandhai ) APMC",
    ],
    "Nazarethpettai": ["Nazarethpettai", "Nazerethpet"],
    "Pallipattu": ["Pallipattu", "Pallipattu APMC"],
    "Paruthipattu (Uzhavar Sandhai)": [
      "Paruthipattu (Uzhavar Sandhai)",
      "Paruthipattu(Uzhavar Sandhai )",
      "Paruthipattu(Uzhavar Sandhai ) APMC",
    ],
    "Perambakkam (Uzhavar Sandhai)": [
      "Perambakkam (Uzhavar Sandhai)",
      "Perambakkam(Uzhavar Sandhai )",
      "Perambakkam(Uzhavar Sandhai ) APMC",
    ],
    "Ponneri": ["Ponneri", "Ponner", "Ponner APMC"],
    "Red Hills": ["Red Hills", "Redhills", "Redhills APMC"],
    "Tiruttani": ["Tiruttani", "Tiruttani APMC", "Tiruttani RM"],
    "Tiruttani (Uzhavar Sandhai)": [
      "Tiruttani (Uzhavar Sandhai)",
      "Tiruthani (Uzhavar Sandhai)",
      "Tiruthani(Uzhavar Sandhai )",
      "Tiruthani(Uzhavar Sandhai ) APMC",
    ],
    "Tiruvallur": ["Tiruvallur", "Thiruvallur RM", "Tiruvellore", "Tiruvellore APMC"],
    "Tiruvallur (Uzhavar Sandhai)": [
      "Tiruvallur (Uzhavar Sandhai)",
      "Tiruvallur(Uzhavar Sandhai )",
      "Tiruvallur(Uzhavar Sandhai ) APMC",
    ],
    "Uthukottai": ["Uthukottai", "Uthukottai APMC", "Uthukottai RM"],
  },
  "Tiruvannamalai": {
    "Arani": ["Arani", "Arani RM"],
    "Arani (Uzhavar Sandhai)": [
      "Arani (Uzhavar Sandhai)",
      "Arani(Uzhavar Sandhai )",
    ],
    "Chengam": ["Chengam"],
    "Chengam (Uzhavar Sandhai)": [
      "Chengam (Uzhavar Sandhai)",
      "Chengam(Uzhavar Sandhai )",
    ],
    "Chetpet": ["Chetpet", "Chetpet APMC", "Chetpet RM", "Chethupattu"],
    "Cheyyar": ["Cheyyar", "Cheyyar APMC"],
    "Cheyyar (Uzhavar Sandhai)": [
      "Cheyyar (Uzhavar Sandhai)",
      "Cheyyar(Uzhavar Sandhai )",
    ],
    "Desur": ["Desur", "Desur APMC", "Desur RM"],
    "Dusi": ["Dusi"],
    "Kilpennathur": ["Kilpennathur", "Kilpennathur APMC", "Kilpennathur RM"],
    "Kilpennathur (Uzhavar Sandhai)": [
      "Kilpennathur (Uzhavar Sandhai)",
      "Keelpennathur (Uzhavar Sandhai)",
      "Keelpennathur(Uzhavar Sandhai )",
    ],
    "Polur": [
      "Polur",
      "Polur RM",
      "Polur (Thiruvannamalai)",
      "Polur(Thiruvannamalai)",
      "Polur(Thiruvannamalai) APMC",
    ],
    "Polur (Uzhavar Sandhai)": [
      "Polur (Uzhavar Sandhai)",
      "Polur(Uzhavar Sandhai )",
    ],
    "Tamarainagar (Uzhavar Sandhai)": [
      "Tamarainagar (Uzhavar Sandhai)",
      "Tamarainagar(Uzhavar Sandhai )",
    ],
    "Tiruvannamalai": ["Tiruvannamalai", "Thiruvannamalai"],
    "Tiruvannamalai (Uzhavar Sandhai)": [
      "Tiruvannamalai (Uzhavar Sandhai)",
      "Tiruvannamalai(Uzhavar Sandhai )",
    ],
    "Vanapuram": ["Vanapuram"],
    "Vandavasi": ["Vandavasi", "Vandavasi APMC", "Vandavasi RM"],
    "Vandavasi (Uzhavar Sandhai)": [
      "Vandavasi (Uzhavar Sandhai)",
      "Vandavasi(Uzhavar Sandhai )",
    ],
    "Vettavalam": ["Vettavalam"],
  },
  "Tiruvarur": {
    "Koradacheri": ["Koradacheri"],
    "Kudavasal": ["Kudavasal"],
    "Mannargudi": ["Mannargudi", "Mannarkudi"],
    "Mannargudi I (Uzhavar Sandhai)": [
      "Mannargudi I (Uzhavar Sandhai)",
      "Mannargudi I(Uzhavar Sandhai )",
      "Mannargudi I(Uzhavar Sandhai ) APMC",
    ],
    "Mannargudi II (Uzhavar Sandhai)": [
      "Mannargudi II (Uzhavar Sandhai)",
      "Mannargudi Ii (Uzhavar Sandhai)",
      "Mannargudi II(Uzhavar Sandhai )",
      "Mannargudi II(Uzhavar Sandhai ) APMC",
    ],
    "Muthupettai (Uzhavar Sandhai)": [
      "Muthupettai (Uzhavar Sandhai)",
      "Muthupettai(Uzhavar Sandhai )",
      "Muthupettai(Uzhavar Sandhai ) APMC",
    ],
    "Needamangalam (Uzhavar Sandhai)": [
      "Needamangalam (Uzhavar Sandhai)",
      "Needamangalam(Uzhavar Sandhai )",
      "Needamangalam(Uzhavar Sandhai ) APMC",
    ],
    "Poonthottam": ["Poonthottam"],
    "Tiruthuraipoondi": ["Tiruthuraipoondi"],
    "Tiruthuraipoondi (Uzhavar Sandhai)": [
      "Tiruthuraipoondi (Uzhavar Sandhai)",
      "Tiruthuraipoondi(Uzhavar Sandhai )",
      "Tiruthuraipoondi(Uzhavar Sandhai ) APMC",
    ],
    "Tiruvarur": ["Tiruvarur", "Thiruvarur"],
    "Tiruvarur (Uzhavar Sandhai)": [
      "Tiruvarur (Uzhavar Sandhai)",
      "Tiruvarur(Uzhavar Sandhai )",
      "Tiruvarur(Uzhavar Sandhai ) APMC",
    ],
    "Vaduvur": ["Vaduvur"],
    "Valangaiman": ["Valangaiman", "Valangaiman APMC", "Valangaiman RM"],
  },
  "Vellore": {
    "Gudiyatham": ["Gudiyatham", "Gudiyatham RM"],
    "Gudiyatham (Uzhavar Sandhai)": [
      "Gudiyatham (Uzhavar Sandhai)",
      "Gudiyatham(Uzhavar Sandhai )",
      "Gudiyatham(Uzhavar Sandhai ) APMC",
    ],
    "Kahithapattarai (Uzhavar Sandhai)": [
      "Kahithapattarai (Uzhavar Sandhai)",
      "Kahithapattarai(Uzhavar Sandhai )",
      "Kahithapattarai(Uzhavar Sandhai ) APMC",
    ],
    "Katpadi": ["Katpadi"],
    "Katpadi (Uzhavar Sandhai)": [
      "Katpadi (Uzhavar Sandhai)",
      "Katpadi (Uzhavar Sandhai )",
      "Katpadi (Uzhavar Sandhai ) APMC",
      "Katpadi (Uzhavar Santhai)",
      "Katpadi(Uzhavar Santhai)",
    ],
    "Pallikonda (Uzhavar Sandhai)": [
      "Pallikonda (Uzhavar Sandhai)",
      "Pallikonda(Uzhavar Sandhai)",
    ],
    "Perampet (Uzhavar Sandhai)": [
      "Perampet (Uzhavar Sandhai)",
      "Perampet(Uzhavar Sandhai)",
    ],
    "Vellore": ["Vellore", "Vellore APMC", "Vellore RM"],
  },
  "Viluppuram": {
    "Ananthapuram": ["Ananthapuram"],
    "Avalurpet": ["Avalurpet", "Avalurpet APMC", "Avalurpet RM"],
    "Gingee": ["Gingee", "Gingee APMC"],
    "Gingee (Uzhavar Sandhai)": [
      "Gingee (Uzhavar Sandhai)",
      "Gingee(Uzhavar Sandhai )",
      "Gingee(Uzhavar Sandhai ) APMC",
    ],
    "Marakkanam": ["Marakkanam"],
    "Thiruvennainallur": ["Thiruvennainallur", "Tiruvennainallur"],
    "Tindivanam": ["Tindivanam", "Tindivanam APMC", "Tindivanam RM"],
    "Valathi": ["Valathi"],
    "Vikravandi": ["Vikravandi", "Vikkiravandi", "Vikkiravandi APMC"],
    "Viluppuram": ["Viluppuram", "Villupuram", "Villupuram APMC", "Villupuram RM"],
    "Viluppuram (Uzhavar Sandhai)": [
      "Viluppuram (Uzhavar Sandhai)",
      "Villupuram (Uzhavar Sandhai)",
      "Villupuram(Uzhavar Sandhai )",
    ],
  },
  "Virudhunagar": {
    "Aruppukottai": ["Aruppukottai", "Aruppukottai APMC"],
    "Aruppukottai (Uzhavar Sandhai)": [
      "Aruppukottai (Uzhavar Sandhai)",
      "Aruppukottai(Uzhavar Sandhai )",
      "Aruppukottai(Uzhavar Sandhai ) APMC",
    ],
    "Kariyapatti (Uzhavar Sandhai)": [
      "Kariyapatti (Uzhavar Sandhai)",
      "Kariyapatti(Uzhavar Sandhai )",
      "Kariyapatti(Uzhavar Sandhai ) APMC",
    ],
    "Rajapalayam": ["Rajapalayam", "Rajapalayam APMC"],
    "Rajapalayam (Uzhavar Sandhai)": [
      "Rajapalayam (Uzhavar Sandhai)",
      "Rajapalayam(Uzhavar Sandhai )",
      "Rajapalayam(Uzhavar Sandhai ) APMC",
    ],
    "Sathur": ["Sathur", "Sathur APMC", "Sattur"],
    "Sathur (Uzhavar Sandhai)": [
      "Sathur (Uzhavar Sandhai)",
      "Sathur(Uzhavar Sandhai )",
      "Sathur(Uzhavar Sandhai ) APMC",
    ],
    "Sivakasi (Uzhavar Sandhai)": [
      "Sivakasi (Uzhavar Sandhai)",
      "Sivakasi(Uzhavar Sandhai )",
      "Sivakasi(Uzhavar Sandhai ) APMC",
    ],
    "Srivilliputhur (Uzhavar Sandhai)": [
      "Srivilliputhur (Uzhavar Sandhai)",
      "Srivilliputhur(Uzhavar Sandhai )",
      "Srivilliputhur(Uzhavar Sandhai ) APMC",
    ],
    "Thalavaipuram (Uzhavar Sandhai)": [
      "Thalavaipuram (Uzhavar Sandhai)",
      "Thalavaipuram(Uzhavar Sandhai )",
      "Thalavaipuram(Uzhavar Sandhai ) APMC",
    ],
    "Virudhunagar": ["Virudhunagar", "Virudhunagar RM"],
    "Virudhunagar (Uzhavar Sandhai)": [
      "Virudhunagar (Uzhavar Sandhai)",
      "Virudhunagar(Uzhavar Sandhai )",
      "Virudhunagar(Uzhavar Sandhai ) APMC",
    ],
  },
};

const TAMIL_NADU_DATAGOV_MARKET_EXACT = {
  "Ajattihalli (Uzhavar Sandhai)": "A.Jattihalli(Uzhavar Sandhai )",
  "Alangiyam": "Alangiam RM",
  "Ammapet (Uzhavar Sandhai)": "Ammapet(Uzhavar Sandhai )",
  "Anaiyur (Uzhavar Sandhai)": "Anaiyur(Uzhavar Sandhai )",
  "Andimadam": "Andimadam RM",
  "Andipatti (Uzhavar Sandhai)": "Andipatti(Uzhavar Sandhai )",
  "Anna Nagar (Uzhavar Sandhai)": "Anna nagar(Uzhavar Sandhai )",
  "Arani (Uzhavar Sandhai)": "Arani(Uzhavar Sandhai )",
  "Aranthangi (Uzhavar Sandhai)": "Aranthangi(Uzhavar Sandhai )",
  "Ariyalur": "Ariyalur RM",
  "Ariyalur (Uzhavar Sandhai)": "Ariyalur(Uzhavar Sandhai)",
  "Aruppukottai (Uzhavar Sandhai)": "Aruppukottai(Uzhavar Sandhai )",
  "Attayampatti (Uzhavar Sandhai)": "Attayampatti(Uzhavar Sandhai )",
  "Attur (Uzhavar Sandhai)": "Athur(Uzhavar Sandhai )",
  "Avallapalli (Uzhavar Sandhai)": "Avallapalli(Uzhavar Sandhai )",
  "Batlagundu": "Vathlagundu",
  "Batlagundu (Uzhavar Sandhai)": "Batlagundu(Uzhavar Sandhai )",
  "Bodinayakanur": "Bodinayakkanur",
  "Bodinayakanur (Uzhavar Sandhai)": "Bodinayakanur(Uzhavar Sandhai )",
  "Chengalpattu (Uzhavar Sandhai)": "Chengalpet(Uzhavar Sandhai )",
  "Cheyyar (Uzhavar Sandhai)": "Cheyyar(Uzhavar Sandhai )",
  "Chidambaram (Uzhavar Sandhai)": "Chidambaram(Uzhavar Sandhai )",
  "Chinnalapatti (Uzhavar Sandhai)": "Chinnalapatti(Uzhavar Sandhai )",
  "Chinnamanur (Uzhavar Sandhai)": "Chinnamanur(Uzhavar Sandhai )",
  "Chokkikulam (Uzhavar Sandhai)": "Chokkikulam(Uzhavar Sandhai )",
  "Coonoor (Uzhavar Sandhai)": "Coonoor(Uzhavar Sandhai )",
  "Cuddalore (Uzhavar Sandhai)": "Cuddalore(Uzhavar Sandhai )",
  "Denkanikottai (Uzhavar Sandhai)": "Denkanikottai(Uzhavar Sandhai )",
  "Devakottai (Uzhavar Sandhai)": "Devakottai (Uzhavar Sandhai )",
  "Devaram (Uzhavar Sandhai)": "Devaram(Uzhavar Sandhai )",
  "Dharapuram (Uzhavar Sandhai)": "Dharapuram(Uzhavar Sandhai )",
  "Dharmapuri": "Dharampuri",
  "Dharmapuri (Uzhavar Sandhai)": "Dharmapuri(Uzhavar Sandhai )",
  "Dindigul (Uzhavar Sandhai)": "Dindigul(Uzhavar Sandhai )",
  "Edappadi (Uzhavar Sandhai)": "Edapadi (Uzhavar Sandhai )",
  "Elampillai (Uzhavar Sandhai)": "Elampillai(Uzhavar Sandhai )",
  "Gandhigramam (Uzhavar Sandhai)": "Gandhigramam(Uzhavar Sandhai)",
  "Gingee (Uzhavar Sandhai)": "Gingee(Uzhavar Sandhai )",
  "Gobichettipalayam (Uzhavar Sandhai)": "Gobichettipalayam(Uzhavar Sandhai )",
  "Gudalur (Uzhavar Sandhai)": "Gudalur(Uzhavar Sandhai )",
  "Gudiyatham (Uzhavar Sandhai)": "Gudiyatham(Uzhavar Sandhai )",
  "Guduvancheri (Uzhavar Sandhai)": "Guduvancheri(Uzhavar Sandhai )",
  "Harur (Uzhavar Sandhai)": "Harur(Uzhavar Sandhai )",
  "Hasthampatti (Uzhavar Sandhai)": "Hasthampatti(Uzhavar Sandhai )",
  "Hosur (Uzhavar Sandhai)": "Hosur(Uzhavar Sandhai )",
  "Jalagandapuram (Uzhavar Sandhai)": "Jalagandapuram(Uzhavar Sandhai )",
  "Jameenrayapettai (Uzhavar Sandhai)": "Jameenrayapettai(Uzhavar Sandhai )",
  "Jayankondam (Uzhavar Sandhai)": "Jeyankondam (Uzhavar Sandhai )",
  "Kahithapattarai (Uzhavar Sandhai)": "Kahithapattarai(Uzhavar Sandhai )",
  "Kaliyakkavilai": "Kalliakavillai",
  "Kallakurichi (Uzhavar Sandhai)": "Kallakurichi(Uzhavar Sandhai )",
  "Kanchipuram (Uzhavar Sandhai)": "Kancheepuram(Uzhavar Sandhai )",
  "Kangeyam": "Kangayam",
  "Kangeyam (Uzhavar Sandhai)": "Kangayam(Uzhavar Sandhai )",
  "Karaikudi (Uzhavar Sandhai)": "Karaikudi(Uzhavar Sandhai )",
  "Karimangalam (Uzhavar Sandhai)": "Karimangalam(Uzhavar Sandhai)",
  "Kariyapatti (Uzhavar Sandhai)": "Kariyapatti(Uzhavar Sandhai )",
  "Karur (Uzhavar Sandhai)": "Karur(Uzhavar Sandhai )",
  "Katpadi (Uzhavar Sandhai)": "Katpadi (Uzhavar Sandhai )",
  "Kattumannarkoil": "Kattumaner koil",
  "Kaveripattinam (Uzhavar Sandhai)": "Kaveripattinam(Uzhavar Sandhai )",
  "Kilpennathur (Uzhavar Sandhai)": "Keelpennathur(Uzhavar Sandhai )",
  "Kodaikanal (Uzhavar Sandhai)": "Kodaikkanal(Uzhavar Sandhai)",
  "Kotagiri": "Kothagiri RM",
  "Kotagiri (Uzhavar Sandhai)": "Kothagiri(Uzhavar Sandhai )",
  "Kovilpatti (Uzhavar Sandhai)": "Kovilpatti(Uzhavar Sandhai )",
  "Krishnagiri (Uzhavar Sandhai)": "Krishnagiri(Uzhavar Sandhai )",
  "Kulithalai (Uzhavar Sandhai)": "Kulithalai(Uzhavar Sandhai )",
  "Kumbakonam (Uzhavar Sandhai)": "Kumbakonam (Uzhavar Sandhai )",
  "Kundrathur (Uzhavar Sandhai)": "Kundrathur(Uzhavar Sandhai )",
  "Kurichi (Uzhavar Sandhai)": "Kurichi(Uzhavar Sandhai )",
  "Kurinjipadi": "Kurunchipadi RM",
  "Lalgudi (Uzhavar Sandhai)": "Lalgudi(Uzhavar Sandhai )",
  "Maduranthagam": "Madurantagam RM",
  "Maduranthagam (Uzhavar Sandhai)": "Madhuranthagam(Uzhavar Sandhai )",
  "Manachanallur (Uzhavar Sandhai)": "Manachanallur(Uzhavar Sandhai )",
  "Manapparai (Uzhavar Sandhai)": "Manapparai(Uzhavar Sandhai )",
  "Mannargudi I (Uzhavar Sandhai)": "Mannargudi I(Uzhavar Sandhai )",
  "Mannargudi II (Uzhavar Sandhai)": "Mannargudi II(Uzhavar Sandhai )",
  "Mayiladuthurai (Uzhavar Sandhai)": "Mayiladuthurai(Uzhavar Sandhai )",
  "Mecheri (Uzhavar Sandhai)": "Mecheri(Uzhavar Sandhai)",
  "Medavakkam (Uzhavar Sandhai)": "Medavakkam(Uzhavar Sandhai )",
  "Melapalayam (Uzhavar Sandhai)": "Melapalayam(Uzhavar Sandhai )",
  "Melur (Uzhavar Sandhai)": "Melur(Uzhavar Sandhai )",
  "Mettupalayam (Uzhavar Sandhai)": "Mettupalayam(Uzhavar Sandhai )",
  "Mettur (Uzhavar Sandhai)": "Mettur(Uzhavar Sandhai )",
  "Mohanur (Uzhavar Sandhai)": "Mohanur(Uzhavar Sandhai )",
  "Musiri (Uzhavar Sandhai)": "Musiri(Uzhavar Sandhai )",
  "Muthupettai (Uzhavar Sandhai)": "Muthupettai(Uzhavar Sandhai )",
  "Myladi (Uzhavar Sandhai)": "Myladi(Uzhavar Sandhai )",
  "Nagapattinam (Uzhavar Sandhai)": "Nagapattinam(Uzhavar Sandhai )",
  "Namakkal (Uzhavar Sandhai)": "Namakkal(Uzhavar Sandhai )",
  "Nanganallur (Uzhavar Sandhai)": "Nanganallur(Uzhavar Sandhai )",
  "Naravarikuppam (Uzhavar Sandhai)": "Naravarikuppam(Uzhavar Sandhai )",
  "Natrampalli (Uzhavar Sandhai)": "Natrampalli(Uzhavar Sandhai )",
  "Nazarethpettai": "Nazerethpet",
  "Needamangalam (Uzhavar Sandhai)": "Needamangalam(Uzhavar Sandhai )",
  "NGO Colony (Uzhavar Sandhai)": "NGO Colony(Uzhavar Sandhai )",
  "Oddanchatram": "Oddunchairum",
  "Padappai (Uzhavar Sandhai)": "Padappai(Uzhavar Sandhai )",
  "Palacode (Uzhavar Sandhai)": "Palacode(Uzhavar Sandhai )",
  "Palanganatham (Uzhavar Sandhai)": "Palanganatham(Uzhavar Sandhai )",
  "Palani (Uzhavar Sandhai)": "Palani(Uzhavar Sandhai )",
  "Palayamkottai (Uzhavar Sandhai)": "Palayamkottai(Uzhavar Sandhai )",
  "Palladam (Uzhavar Sandhai)": "Palladam(Uzhavar Sandhai )",
  "Pallapatti (Uzhavar Sandhai)": "Pallapatti (Uzhavar Sandhai )",
  "Pallavaram (Uzhavar Sandhai)": "Pallavaram(Uzhavar Sandhai )",
  "Panruti (Uzhavar Sandhai)": "Panruti(Uzhavar Sandhai )",
  "Papanasam (Uzhavar Sandhai)": "Papanasam(Uzhavar Sandhai )",
  "Paramakudi (Uzhavar Sandhai)": "Paramakudi(Uzhavar Sandhai )",
  "Paramathivelur (Uzhavar Sandhai)": "Paramathivelur(Uzhavar Sandhai )",
  "Paruthipattu (Uzhavar Sandhai)": "Paruthipattu(Uzhavar Sandhai )",
  "Pattukottai (Uzhavar Sandhai)": "Pattukottai(Uzhavar Sandhai )",
  "Pennagaram (Uzhavar Sandhai)": "Pennagaram(Uzhavar Sandhai )",
  "Perambakkam (Uzhavar Sandhai)": "Perambakkam(Uzhavar Sandhai )",
  "Perambalur (Uzhavar Sandhai)": "Perambalur(Uzhavar Sandhai )",
  "Peravurani (Uzhavar Sandhai)": "Peravurani(Uzhavar Sandhai)",
  "Periyar Nagar (Uzhavar Sandhai)": "Periyar Nagar(Uzhavar Sandhai )",
  "Perundurai (Uzhavar Sandhai)": "Perundurai(Uzhavar Sandhai )",
  "Pollachi (Uzhavar Sandhai)": "Pollachi(Uzhavar Sandhai )",
  "Polur (Uzhavar Sandhai)": "Polur(Uzhavar Sandhai )",
  "Ponnamaravathi (Uzhavar Sandhai)": "Ponnamaravathi(Uzhavar Sandhai)",
  "Ponneri": "Ponner",
  "Pudukkottai": "Pudukottai",
  "Pudukkottai (Uzhavar Sandhai)": "Pudukottai(Uzhavar Sandhai )",
  "R.S. Puram (Uzhavar Sandhai)": "RSPuram(Uzhavar Sandhai )",
  "Rajapalayam (Uzhavar Sandhai)": "Rajapalayam(Uzhavar Sandhai )",
  "Ramanathapuram (Uzhavar Sandhai)": "Ramanathapuram(Uzhavar Sandhai )",
  "Ranipet (Uzhavar Sandhai)": "Ranipettai(Uzhavar Sandhai )",
  "Rasipuram (Uzhavar Sandhai)": "Rasipuram(Uzhavar Sandhai )",
  "Sankarankovil (Uzhavar Sandhai)": "Sankarankoil(Uzhavar Sandhai )",
  "Sankarapuram": "Sankarapuram RM",
  "Sankarapuram (Uzhavar Sandhai)": "Sankarapuram(Uzhavar Sandhai )",
  "Sathur (Uzhavar Sandhai)": "Sathur(Uzhavar Sandhai )",
  "Sathyamangalam (Uzhavar Sandhai)": "Sathiyamagalam(Uzhavar Sandhai )",
  "Singampunari (Uzhavar Sandhai)": "Singampunari(Uzhavar Sandhai )",
  "Singanallur (Uzhavar Sandhai)": "Singanallur(Uzhavar Sandhai )",
  "Sirkali": "Sirkazhi RM",
  "Sirkali (Uzhavar Sandhai)": "Sirkali(Uzhavar Sandhai )",
  "Sivaganga": "Sivagangai",
  "Sivaganga (Uzhavar Sandhai)": "Sivagangai (Uzhavar Sandhai )",
  "Sivakasi (Uzhavar Sandhai)": "Sivakasi(Uzhavar Sandhai )",
  "Sooramangalam (Uzhavar Sandhai)": "Sooramangalam(Uzhavar Sandhai )",
  "Srivilliputhur (Uzhavar Sandhai)": "Srivilliputhur(Uzhavar Sandhai )",
  "Sulur (Uzhavar Sandhai)": "Sulur(Uzhavar Sandhai )",
  "Sundarapuram (Uzhavar Sandhai)": "Sundarapuram(Uzhavar Sandhai )",
  "Sunguvarchatram (Uzhavar Sandhai)": "Sunguvarchatram(Uzhavar Sandhai )",
  "Tenkasi": "Thenkasi",
  "Tenkasi (Uzhavar Sandhai)": "Tenkasi(Uzhavar Sandhai )",
  "Thalavaipuram (Uzhavar Sandhai)": "Thalavaipuram(Uzhavar Sandhai )",
  "Thanjavur (Uzhavar Sandhai)": "Thanjavur(Uzhavar Sandhai )",
  "Theni (Uzhavar Sandhai)": "Theni(Uzhavar Sandhai )",
  "Thirukalukundram (Uzhavar Sandhai)": "Thirukalukundram(Uzhavar Sandhai )",
  "Thirukkattupalli (Uzhavar Sandhai)": "Tirukattupalli(Uzhavar Sandhai )",
  "Thirumangalam (Uzhavar Sandhai)": "Thirumangalam(Uzhavar Sandhai )",
  "Thiruverumbur (Uzhavar Sandhai)": "Thiruverumbur(Uzhavar Sandhai )",
  "Thoothukudi (Uzhavar Sandhai)": "Tuticorin(Uzhavar Sandhai )",
  "Tiruchirappalli": "Trichy",
  "Tirupathur": "Thirupathur RM",
  "Tiruppathur (Uzhavar Sandhai)": "Tirupatthur(Uzhavar Sandhai )",
  "Tiruppur": "Thiruppur",
  "Tiruthuraipoondi (Uzhavar Sandhai)": "Tiruthuraipoondi(Uzhavar Sandhai )",
  "Tiruttani (Uzhavar Sandhai)": "Tiruthani(Uzhavar Sandhai )",
  "Tiruvallur (Uzhavar Sandhai)": "Tiruvallur(Uzhavar Sandhai )",
  "Tiruvannamalai (Uzhavar Sandhai)": "Tiruvannamalai(Uzhavar Sandhai )",
  "Tiruvarur (Uzhavar Sandhai)": "Tiruvarur(Uzhavar Sandhai )",
  "Udhagamandalam (Uzhavar Sandhai)": "Udhagamandalam(Uzhavar Sandhai )",
  "Usilampatti (Uzhavar Sandhai)": "Usilampatti(Uzhavar Sandhai )",
  "Vadavalli (Uzhavar Sandhai)": "Vadavalli(Uzhavar Sandhai )",
  "Vadalur (Uzhavar Sandhai)": "Vadalur(Uzhavar Sandhai )",
  "Vandavasi (Uzhavar Sandhai)": "Vandavasi(Uzhavar Sandhai )",
  "Vaniyambadi (Uzhavar Sandhai)": "Vaniyampadi(Uzhavar Sandhai )",
  "Vedasandur (Uzhavar Sandhai)": "Vedasanthur(Uzhavar Sandhai )",
  "Velayuthampalayam (Uzhavar Sandhai)": "Velayuthampalayam(Uzhavar Sandhai )",
  "Vellakovil": "Vellakkoil",
  "Vengamedu (Uzhavar Sandhai)": "Vengamedu(Uzhavar Sandhai )",
  "Viluppuram": "Villupuram",
  "Viluppuram (Uzhavar Sandhai)": "Villupuram(Uzhavar Sandhai )",
  "Viralimalai (Uzhavar Sandhai)": "Viralimalai(Uzhavar Sandhai )",
  "Virudhachalam (Uzhavar Sandhai)": "Viruthachalam(Uzhavar Sandhai )",
  "Virudhunagar (Uzhavar Sandhai)": "Virudhunagar(Uzhavar Sandhai )",
  "Ambattur (Uzhavar Sandhai)": "Ambattur(Uzhavar Sandhai )",
  "Ambasamudram (Uzhavar Sandhai)": "Ambasamudram(Uzhavar Sandhai )",
  "Arcot (Uzhavar Sandhai)": "Arcot(Uzhavar Sandhai )",
  "Arakkonam": "Arkonam",
  "Kandiyaperi (Uzhavar Sandhai)": "Kandiyaperi(Uzhavar Sandhai )",
  "Karambakkudi (Uzhavar Sandhai)": "Karambakkudi(Uzhavar Sandhai )",
  "K.K. Nagar (Uzhavar Sandhai)": "KKNagar(Uzhavar Sandhai )",
  "Pollachi (Uzhavar Sandhai)": "Pollachi(Uzhavar Sandhai )",
  "Tamarainagar (Uzhavar Sandhai)": "Tamarainagar(Uzhavar Sandhai )",
  "Thirunavalur": "Thirunavalur RM",
  "Thiyagadurgam": "Thiryagadurgam",
  "Ulundurpettai": "Ulundurpet RM",
  "Alangudi (Uzhavar Sandhai)": "Alangudi(Uzhavar Sandhai )",
  "Chengam (Uzhavar Sandhai)": "Chengam(Uzhavar Sandhai )",
};

const stripTnApmc = (value) =>
  String(value || "")
    .replace(/^(?:apmc\s+)+/i, "")
    .replace(/\s+apmc$/i, "")
    .trim();

const TN_BY_DISTRICT_KEY = new Map();
const TN_OWNER_BY_MARKET_KEY = new Map();

for (const [canonDist, markets] of Object.entries(TAMIL_NADU_DISTRICT_MARKETS)) {
  const aliasKeyToCanon = new Map();
  const canonToAliases = new Map();
  for (const [canonMkt, aliases] of Object.entries(markets)) {
    const bucket = new Set([canonMkt, ...aliases]);
    canonToAliases.set(canonMkt, bucket);
    for (const a of bucket) {
      const k = normalizeTnKey(a);
      const ks = normalizeTnKey(stripTnApmc(a));
      if (k) aliasKeyToCanon.set(k, canonMkt);
      if (ks) aliasKeyToCanon.set(ks, canonMkt);
      for (const kk of [k, ks]) {
        if (!kk) continue;
        if (!TN_OWNER_BY_MARKET_KEY.has(kk)) TN_OWNER_BY_MARKET_KEY.set(kk, new Set());
        TN_OWNER_BY_MARKET_KEY.get(kk).add(canonDist);
      }
    }
  }
  TN_BY_DISTRICT_KEY.set(canonDist, { aliasKeyToCanon, canonToAliases });
}

const isIgnoredTamilNaduMarket = (rawMarket, canonDist = "") => {
  const k = normalizeTnKey(rawMarket);
  if (!k) return true;
  if (canonDist && TN_BLANK_PLACEHOLDER_DISTRICTS.has(normalizeTnKey(canonDist))) {
    const distAliases = [canonDist, ...(TAMIL_NADU_DISTRICT_ALIASES[canonDist] || [])];
    if (distAliases.some((a) => normalizeTnKey(a) === k)) return true;
  }
  return false;
};

const canonicalizeTamilNaduMarket = (canonDist, rawMarket) => {
  if (isIgnoredTamilNaduMarket(rawMarket, canonDist)) return "";
  const stripped = stripTnApmc(rawMarket);
  const fullKey = normalizeTnKey(rawMarket);
  const strippedKey = normalizeTnKey(stripped);

  const distEntry = TN_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry) {
    if (distEntry.aliasKeyToCanon.has(fullKey)) return distEntry.aliasKeyToCanon.get(fullKey);
    if (distEntry.aliasKeyToCanon.has(strippedKey)) return distEntry.aliasKeyToCanon.get(strippedKey);
  }

  const owners =
    TN_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TN_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size === 1) {
    const [onlyOwner] = owners;
    const ownerEntry = TN_BY_DISTRICT_KEY.get(onlyOwner);
    if (ownerEntry?.aliasKeyToCanon.has(fullKey)) return ownerEntry.aliasKeyToCanon.get(fullKey);
    if (ownerEntry?.aliasKeyToCanon.has(strippedKey)) return ownerEntry.aliasKeyToCanon.get(strippedKey);
  }

  return stripped;
};

const resolveTamilNaduOwnerDistrict = (canonDist, rawMarket) => {
  if (!rawMarket || isIgnoredTamilNaduMarket(rawMarket, canonDist)) return canonDist;
  const fullKey = normalizeTnKey(rawMarket);
  const strippedKey = normalizeTnKey(stripTnApmc(rawMarket));
  const owners =
    TN_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TN_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (!owners || owners.size === 0) return canonDist;
  if (owners.has(canonDist)) return canonDist;
  if (owners.size === 1) return [...owners][0];
  return canonDist;
};

const belongsToTamilNaduDistrict = (canonDist, rawMarket) => {
  if (!canonDist) return true;
  if (isIgnoredTamilNaduMarket(rawMarket, canonDist)) return false;
  const fullKey = normalizeTnKey(rawMarket);
  const strippedKey = normalizeTnKey(stripTnApmc(rawMarket));
  const distEntry = TN_BY_DISTRICT_KEY.get(canonDist);
  if (distEntry && (distEntry.aliasKeyToCanon.has(fullKey) || distEntry.aliasKeyToCanon.has(strippedKey))) {
    return true;
  }
  const owners =
    TN_OWNER_BY_MARKET_KEY.get(fullKey) ||
    TN_OWNER_BY_MARKET_KEY.get(strippedKey);
  if (owners && owners.size > 0) {
    return owners.has(canonDist);
  }
  return true;
};

const getTamilNaduMarketsForDistrict = (canonDist) => {
  const distEntry = TN_BY_DISTRICT_KEY.get(canonDist);
  if (!distEntry) return [];
  return [...distEntry.canonToAliases.keys()].sort((a, b) => a.localeCompare(b));
};

const getTamilNaduMarketAliases = (canonDist, rawMarket) => {
  const canonMkt = canonicalizeTamilNaduMarket(canonDist, rawMarket);
  if (!canonMkt) return [];
  const distEntry = TN_BY_DISTRICT_KEY.get(canonDist);
  const bucket = distEntry?.canonToAliases.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt, `${canonMkt} APMC`];
  const raw = String(rawMarket || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getTamilNaduQueryDistrictsForMarket = (canonDist, rawMarket = "", baseDistrictAliases = []) => {
  const canonMkt = rawMarket ? canonicalizeTamilNaduMarket(canonDist, rawMarket) : "";
  const extraDist = TAMIL_NADU_LEGACY_PARENT_DISTRICTS[canonDist] || [];
  const extraMkt = canonMkt ? TAMIL_NADU_MARKET_QUERY_DISTRICTS[canonMkt] || [] : [];
  return [...new Set([...baseDistrictAliases, ...extraDist, ...extraMkt].filter(Boolean))];
};

const getTamilNaduDataGovDistricts = (canonDist, canonMarket = "") => {
  if (canonMarket && TAMIL_NADU_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket]) {
    return TAMIL_NADU_DATAGOV_MARKET_PARENT_DISTRICT[canonMarket];
  }
  return TAMIL_NADU_DATAGOV_DISTRICT_QUERIES[canonDist] || [canonDist];
};

const getTamilNaduDataGovMarket = (_canonDist, canonMarket) =>
  TAMIL_NADU_DATAGOV_MARKET_EXACT[canonMarket] || canonMarket;

module.exports = {
  TAMIL_NADU_CANONICAL_DISTRICTS,
  TAMIL_NADU_DISTRICT_ALIASES,
  TAMIL_NADU_DISTRICT_MARKETS,
  isIgnoredTamilNaduMarket,
  canonicalizeTamilNaduMarket,
  resolveTamilNaduOwnerDistrict,
  belongsToTamilNaduDistrict,
  getTamilNaduMarketsForDistrict,
  getTamilNaduMarketAliases,
  getTamilNaduQueryDistrictsForMarket,
  getTamilNaduDataGovDistricts,
  getTamilNaduDataGovMarket,
};
