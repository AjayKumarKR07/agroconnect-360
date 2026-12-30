export const FARM_INPUT_CATEGORIES = [
  {
    id: "seeds",
    iconKey: "Sprout",
    label: "Seeds & Saplings",
    items: [
      { id: "s1",  name: "Hybrid Tomato Seeds",          brand: "Syngenta",       price: 350,  unit: "50g pkt",     rating: 4.8, stock: "in",  img: "🍅", desc: "High-yield hybrid variety. Resistant to TMV and Fusarium wilt." },
      { id: "s2",  name: "BT Cotton Seeds",              brand: "Mahyco",         price: 820,  unit: "450g pkt",    rating: 4.5, stock: "in",  img: "🌿", desc: "Bollworm-resistant transgenic cotton. Suitable for black soil regions." },
      { id: "s3",  name: "Paddy Seeds (IR-64)",          brand: "TNAU",           price: 180,  unit: "1 kg",        rating: 4.7, stock: "in",  img: "🌾", desc: "High-yielding semi-dwarf variety. Suitable for irrigated lowlands." },
      { id: "s4",  name: "Onion Seeds (Nasik Red)",      brand: "Advanta",        price: 290,  unit: "50g pkt",     rating: 4.6, stock: "in",  img: "🧅", desc: "Popular bulb onion variety with deep red colour and pungent taste." },
      { id: "s5",  name: "Maize Hybrid Seeds",           brand: "Pioneer",        price: 540,  unit: "5 kg bag",    rating: 4.7, stock: "in",  img: "🌽", desc: "High-yielding hybrid maize. 90-day crop with drought tolerance." },
      { id: "s6",  name: "Chilli Seeds (Jwala)",         brand: "East-West Seed", price: 210,  unit: "10g pkt",     rating: 4.5, stock: "in",  img: "🌶️", desc: "Traditional long green chilli. Pungent with high oleoresin content." },
      { id: "s7",  name: "Groundnut Seeds (TAG-24)",     brand: "ICRISAT",        price: 130,  unit: "1 kg",        rating: 4.6, stock: "in",  img: "🥜", desc: "Bold-seeded runner variety. Suitable for rain-fed conditions." },
      { id: "s8",  name: "Ragi Seeds (GPU-28)",          brand: "UAS Dharwad",    price: 95,   unit: "1 kg",        rating: 4.5, stock: "low", img: "🌾", desc: "Nutritious finger millet variety. Tolerant to moisture stress." },
      { id: "s9",  name: "Potato Seed Tubers",           brand: "CPRI",           price: 650,  unit: "10 kg net",   rating: 4.7, stock: "in",  img: "🥔", desc: "Certified disease-free tubers. Variety: Kufri Jyoti." },
      { id: "s10", name: "Vegetable Seed Kit",           brand: "Kisaan Store",   price: 399,  unit: "10 varieties",rating: 4.6, stock: "in",  img: "🥗", desc: "Includes tomato, brinjal, capsicum, okra, cucumber and more." },
      { id: "s11", name: "Alphonso Mango Graft Sapling", brand: "IIHR Nursery",   price: 220,  unit: "per sapling", rating: 4.8, stock: "in",  img: "🥭", desc: "Certified true-to-type grafted Alphonso sapling for orchard planting." },
      { id: "s12", name: "Banana G-9 Tissue Culture",    brand: "Jain Agri",      price: 32,   unit: "per plant",   rating: 4.7, stock: "in",  img: "🍌", desc: "Uniform disease-free Grand Naine banana plantlets for high bunch weight." },
      { id: "s13", name: "Okra / Bhindi (Arka Anamika)", brand: "IIHR",           price: 175,  unit: "100g pkt",    rating: 4.6, stock: "in",  img: "🫛", desc: "Yellow Vein Mosaic Virus resistant okra variety for continuous harvests." },
      { id: "s14", name: "Watermelon (Sugar Baby)",      brand: "Nunhems",        price: 410,  unit: "50g pkt",     rating: 4.7, stock: "in",  img: "🍉", desc: "Sweet deep-red flesh hybrid watermelon maturing in 75–80 days." },
      { id: "s15", name: "Wheat Seeds (HD-2967)",        brand: "IARI",           price: 240,  unit: "5 kg bag",    rating: 4.8, stock: "in",  img: "🌾", desc: "Popular high-yielding wheat variety with rust resistance and bold grain." },
    ],
  },
  {
    id: "fertilizers",
    iconKey: "FlaskConical",
    label: "Fertilizers",
    items: [
      { id: "f1",  name: "DAP (18-46-0)",                brand: "IFFCO",          price: 1350, unit: "50 kg bag",   rating: 4.9, stock: "in",  img: "🪣", desc: "Di-ammonium phosphate. Best for root development and flowering." },
      { id: "f2",  name: "Urea (46% N)",                 brand: "NFL",            price: 266,  unit: "45 kg bag",   rating: 4.8, stock: "in",  img: "🪣", desc: "High nitrogen fertilizer. Promotes leafy growth in all crops." },
      { id: "f3",  name: "NPK 12-32-16",                 brand: "Coromandel",     price: 1250, unit: "50 kg bag",   rating: 4.6, stock: "in",  img: "🧴", desc: "Balanced NPK for all-round crop nutrition." },
      { id: "f4",  name: "Vermicompost",                 brand: "Organic India",  price: 450,  unit: "25 kg bag",   rating: 4.7, stock: "in",  img: "🌿", desc: "Pure worm castings. Improves soil structure and microbial activity." },
      { id: "f5",  name: "Potash (MOP 60%)",             brand: "IPL",            price: 780,  unit: "50 kg bag",   rating: 4.7, stock: "in",  img: "🪣", desc: "Muriate of Potash. Improves fruit quality, size and shelf life." },
      { id: "f6",  name: "Neem Cake Fertilizer",         brand: "Agro Products",  price: 280,  unit: "10 kg bag",   rating: 4.5, stock: "in",  img: "🌿", desc: "Organic neem seed cake. Natural soil conditioner and pest repellent." },
      { id: "f7",  name: "Zinc Sulphate 21%",            brand: "Tata Chemicals", price: 320,  unit: "5 kg bag",    rating: 4.6, stock: "in",  img: "🧴", desc: "Corrects zinc deficiency. Improves grain filling and yield." },
      { id: "f8",  name: "Micronutrient Mix",            brand: "Multiplex",      price: 490,  unit: "5 kg bag",    rating: 4.5, stock: "low", img: "🧪", desc: "Complete mix of Zn, Fe, Mn, Cu, B, Mo for deficiency correction." },
      { id: "f9",  name: "Organic Compost",              brand: "Godrej Agrovet", price: 350,  unit: "20 kg bag",   rating: 4.6, stock: "in",  img: "🌱", desc: "Certified organic compost. Improves water-holding capacity." },
      { id: "f10", name: "Biofertilizer (Rhizobium)",    brand: "IARI",           price: 75,   unit: "200g pkt",    rating: 4.4, stock: "in",  img: "🧫", desc: "Nitrogen-fixing Rhizobium for legume crops. Reduces urea use." },
      { id: "f11", name: "IFFCO Nano Urea Liquid",       brand: "IFFCO",          price: 225,  unit: "500 ml",      rating: 4.7, stock: "in",  img: "💧", desc: "Foliar nitrogen nanoparticle spray replacing 1 bag of conventional urea." },
      { id: "f12", name: "Single Super Phosphate (SSP)", brand: "Coromandel",     price: 420,  unit: "50 kg bag",   rating: 4.6, stock: "in",  img: "🪣", desc: "Provides phosphorus, calcium and sulphur for oilseeds and pulses." },
      { id: "f13", name: "Calcium Nitrate + Boron",      brand: "YaraLiva",       price: 1680, unit: "25 kg bag",   rating: 4.8, stock: "in",  img: "🧪", desc: "Water-soluble calcium nitrate preventing fruit cracking and blossom rot." },
      { id: "f14", name: "Ferrous Sulphate 19%",         brand: "Aries Agro",     price: 260,  unit: "5 kg bag",    rating: 4.5, stock: "in",  img: "🧪", desc: "Treats iron chlorosis (yellow leaves) in alkaline and calcareous soils." },
      { id: "f15", name: "Borax Micro-Fertilizer",       brand: "Multiplex",      price: 215,  unit: "1 kg pkt",    rating: 4.6, stock: "in",  img: "🧴", desc: "Improves pollination, fruit set and sugar translocation in orchards." },
    ],
  },
  {
    id: "pesticides",
    iconKey: "ShieldCheck",
    label: "Pesticides & Fungicides",
    items: [
      { id: "p1",  name: "Chlorpyrifos 20 EC",           brand: "Rallis",         price: 380,  unit: "500 ml",      rating: 4.4, stock: "in",  img: "🧴", desc: "Broad-spectrum insecticide for soil and foliar pests." },
      { id: "p2",  name: "Mancozeb 75 WP",               brand: "Indofil",        price: 240,  unit: "500g",        rating: 4.6, stock: "in",  img: "🛡️", desc: "Protective fungicide for blight, anthracnose and downy mildew." },
      { id: "p3",  name: "Imidacloprid 17.8 SL",         brand: "Bayer",          price: 590,  unit: "250 ml",      rating: 4.7, stock: "in",  img: "🧴", desc: "Systemic insecticide for sucking pests, aphids and whiteflies." },
      { id: "p4",  name: "Copper Oxychloride 50 WP",     brand: "Coromandel",     price: 190,  unit: "500g",        rating: 4.5, stock: "in",  img: "🛡️", desc: "Contact fungicide for fruit rot, leaf spot and bacterial diseases." },
      { id: "p5",  name: "Neem Oil 10000 PPM",           brand: "AgroStar",       price: 360,  unit: "1 litre",     rating: 4.6, stock: "in",  img: "🌿", desc: "Certified organic bio-pesticide. Controls mites, aphids and whiteflies." },
      { id: "p6",  name: "Glyphosate 41% SL",            brand: "Monsanto",       price: 420,  unit: "1 litre",     rating: 4.3, stock: "in",  img: "🌿", desc: "Non-selective herbicide for pre-cultivation weed control." },
      { id: "p7",  name: "Propiconazole 25 EC",          brand: "Syngenta",       price: 550,  unit: "250 ml",      rating: 4.7, stock: "low", img: "🧴", desc: "Systemic fungicide for rust, powdery mildew and leaf spot diseases." },
      { id: "p8",  name: "Trichoderma Bio-Fungicide",    brand: "Multiplex",      price: 210,  unit: "1 kg",        rating: 4.5, stock: "in",  img: "🧫", desc: "Biological fungicide. Controls soil-borne fungal pathogens naturally." },
      { id: "p9",  name: "Emamectin Benzoate 5% SG",     brand: "Syngenta",       price: 440,  unit: "100g pkt",    rating: 4.8, stock: "in",  img: "🛡️", desc: "Targeted caterpillar & fruit borer control for vegetables, cotton and paddy." },
      { id: "p10", name: "Thiamethoxam 25% WG",          brand: "Syngenta",       price: 340,  unit: "100g pkt",    rating: 4.6, stock: "in",  img: "🧴", desc: "Fast-acting systemic control of jassids, thrips, hoppers and aphids." },
      { id: "p11", name: "Azoxystrobin 23% SC",          brand: "Adama",          price: 760,  unit: "250 ml",      rating: 4.7, stock: "in",  img: "🛡️", desc: "Broad-spectrum strobilurin fungicide for mango anthracnose & tomato blight." },
      { id: "p12", name: "Spinosad 45% SC",              brand: "Corteva",        price: 890,  unit: "75 ml",       rating: 4.8, stock: "in",  img: "🌿", desc: "Biological-origin insecticide highly effective against thrips and pod borers." },
      { id: "p13", name: "Carbendazim 50% WP",           brand: "UPL",            price: 185,  unit: "250g pkt",    rating: 4.5, stock: "in",  img: "🧴", desc: "Systemic seed dresser & foliar fungicide controlling wilt and scab." },
    ],
  },
  {
    id: "equipment",
    iconKey: "Truck",
    label: "Equipment & Tools",
    items: [
      { id: "e1",  name: "Knapsack Sprayer 16L",         brand: "Neptune",        price: 890,  unit: "1 piece",     rating: 4.7, stock: "in",  img: "🚿", desc: "Manual back-mounted sprayer. Adjustable nozzle for fine mist." },
      { id: "e2",  name: "Battery Sprayer 16L",          brand: "Fortune",        price: 2200, unit: "1 piece",     rating: 4.8, stock: "in",  img: "🔋", desc: "Rechargeable electric sprayer. 2-hour charge for full-day operation." },
      { id: "e3",  name: "Garden Hoe (Khurpa)",          brand: "Visko",          price: 280,  unit: "1 piece",     rating: 4.5, stock: "in",  img: "⛏️", desc: "Heavy-duty forged steel hoe. Ergonomic wooden handle." },
      { id: "e4",  name: "Soil pH Meter",                brand: "HM Digital",     price: 1250, unit: "1 piece",     rating: 4.6, stock: "in",  img: "📊", desc: "Digital meter for quick soil pH and moisture measurement." },
      { id: "e5",  name: "Pruning Shears (Secateurs)",   brand: "Bahco",          price: 650,  unit: "1 piece",     rating: 4.7, stock: "in",  img: "✂️", desc: "Professional by-pass pruning shears. Stainless steel blades." },
      { id: "e6",  name: "Sickle / Daranti",             brand: "Kamdhenu",       price: 180,  unit: "1 piece",     rating: 4.5, stock: "in",  img: "🌾", desc: "Traditional serrated-edge harvesting sickle. Forged steel." },
      { id: "e7",  name: "Wheelbarrow (2 cu.ft)",        brand: "Goblin",         price: 1850, unit: "1 piece",     rating: 4.6, stock: "in",  img: "🛒", desc: "Steel pan wheelbarrow. Puncture-proof tyre. Load capacity: 60 kg." },
      { id: "e8",  name: "Seed Drill (Hand)",            brand: "Agro India",     price: 480,  unit: "1 piece",     rating: 4.4, stock: "out", img: "🌱", desc: "Manual seed drill for row sowing. Adjustable row spacing." },
      { id: "e9",  name: "Cultivator (5-tine)",          brand: "Kissan Krishi",  price: 320,  unit: "1 piece",     rating: 4.5, stock: "in",  img: "🔧", desc: "Five-tine steel cultivator for soil loosening and weeding." },
      { id: "e10", name: "4-Stroke Brush Cutter",        brand: "Stihl India",    price: 8900, unit: "1 unit",      rating: 4.8, stock: "in",  img: "⚙️", desc: "35cc petrol brush cutter with paddy guard and heavy nylon blade." },
      { id: "e11", name: "Mango Harvester Fruit Picker", brand: "KisanKraft",     price: 420,  unit: "1 piece",     rating: 4.7, stock: "in",  img: "🥭", desc: "Telescopic basket fruit picker protecting mango & sapota from bruising." },
      { id: "e12", name: "Soil Core Auger Sampler 3ft",  brand: "AgriPro",        price: 780,  unit: "1 piece",     rating: 4.5, stock: "in",  img: "⛏️", desc: "Stainless steel T-handle auger for clean soil lab sample collection." },
      { id: "e13", name: "High-Pressure Brass Nozzle",   brand: "Aspee",          price: 290,  unit: "1 piece",     rating: 4.6, stock: "in",  img: "💦", desc: "Long-range adjustable orchard jet nozzle fitting standard sprayers." },
      { id: "e14", name: "Portable Foot Pump Sprayer",   brand: "Aspee",          price: 1650, unit: "1 unit",      rating: 4.5, stock: "in",  img: "🚿", desc: "Heavy-duty pedal sprayer for tall fruit orchards like mango and coconut." },
    ],
  },
  {
    id: "irrigation",
    iconKey: "Droplets",
    label: "Irrigation Supplies",
    items: [
      { id: "i1",  name: "Drip Irrigation Kit (1 Acre)", brand: "Jain",           price: 3500, unit: "per acre kit",rating: 4.8, stock: "in",  img: "💧", desc: "Complete drip system: lateral pipes, emitters, filters, connectors." },
      { id: "i2",  name: "Sprinkler Set (10 heads)",     brand: "Netafim",        price: 1800, unit: "set of 10",   rating: 4.6, stock: "in",  img: "🌊", desc: "Pop-up brass sprinkler heads with 360° coverage. 4–8m radius." },
      { id: "i3",  name: "Water Pump 1 HP (Mono)",       brand: "Kirloskar",      price: 4200, unit: "1 piece",     rating: 4.9, stock: "in",  img: "⚙️", desc: "Single-phase monoblock centrifugal pump. Max head: 30m." },
      { id: "i4",  name: "HDPE Pipe 63mm (50m Roll)",    brand: "Finolex",        price: 3200, unit: "50m roll",    rating: 4.7, stock: "in",  img: "🔵", desc: "High-density PE pipe for main water line. Pressure rated 6 kg/cm²." },
      { id: "i5",  name: "Drip Emitters 4 LPH (100 pc)", brand: "Jain",           price: 480,  unit: "100 pieces",  rating: 4.8, stock: "in",  img: "🔵", desc: "Pressure-compensating drip emitters. Self-flushing, clog-resistant." },
      { id: "i6",  name: "Sand Media Filter (2 inch)",   brand: "Netafim",        price: 2800, unit: "1 piece",     rating: 4.7, stock: "in",  img: "🔧", desc: "For removing sand and suspended particles from irrigation water." },
      { id: "i7",  name: "Lay Flat Hose 3 inch",         brand: "Finolex",        price: 55,   unit: "per metre",   rating: 4.5, stock: "in",  img: "🔵", desc: "Heavy-duty collapsible hose for temporary field irrigation." },
      { id: "i8",  name: "Rain Gun Sprinkler 1.5 inch",  brand: "Automat",        price: 2450, unit: "1 piece",     rating: 4.7, stock: "in",  img: "🌊", desc: "Part-circle rotating impact rain gun covering up to 36m radius." },
      { id: "i9",  name: "Venturi Fertilizer Injector",  brand: "Jain",           price: 920,  unit: "1 set",       rating: 4.7, stock: "in",  img: "💧", desc: "3/4 inch venturi fertigation kit for applying liquid nutrients via drip." },
      { id: "i10", name: "16mm Inline Drip Pipe (300m)", brand: "Jain",           price: 2650, unit: "300m coil",   rating: 4.8, stock: "in",  img: "➰", desc: "Virgin LLDPE drip lateral with 40cm spacing, 2 LPH integrated emitters." },
      { id: "i11", name: "Micro-Sprinkler Orchard Kit",  brand: "Netafim",        price: 1450, unit: "50 heads",    rating: 4.6, stock: "in",  img: "💦", desc: "Under-canopy micro-sprinklers ideal for mango, citrus and banana groves." },
      { id: "i12", name: "Disc Screen Filter 2 inch",    brand: "Netafim",        price: 1350, unit: "1 piece",     rating: 4.7, stock: "in",  img: "🔧", desc: "120-mesh dual disc filter preventing emitter clogging in drip lines." },
    ],
  },
  {
    id: "organic",
    iconKey: "Leaf",
    label: "Organic & Bio Inputs",
    items: [
      { id: "o1",  name: "Vermicompost 25kg",            brand: "Organic India",  price: 450,  unit: "25 kg bag",   rating: 4.7, stock: "in",  img: "🪱", desc: "Premium worm castings. Boosts soil biology and plant immunity." },
      { id: "o2",  name: "Neem Cake Powder",             brand: "PNMB",           price: 280,  unit: "10 kg bag",   rating: 4.5, stock: "in",  img: "🌿", desc: "Cold-pressed neem cake. NPK: 6-1-1. Effective soil pesticide." },
      { id: "o3",  name: "Jeevamrut Ready Mix",          brand: "Sahaj Krishi",   price: 180,  unit: "2 litre",     rating: 4.6, stock: "in",  img: "🧴", desc: "Ready-to-use Jeevamrut for foliar spray and soil drench." },
      { id: "o4",  name: "Trichoderma Granules",         brand: "Multiplex",      price: 210,  unit: "1 kg",        rating: 4.5, stock: "in",  img: "🧫", desc: "Beneficial fungal biocontrol agent. Controls damping-off and wilt." },
      { id: "o5",  name: "Organic Growth Booster",       brand: "Aries Agro",     price: 320,  unit: "500 ml",      rating: 4.5, stock: "in",  img: "🌱", desc: "Seaweed extract + humic acid. Improves germination and yield." },
      { id: "o6",  name: "Soil Conditioner (Humic)",     brand: "Coromandel",     price: 490,  unit: "5 kg",        rating: 4.6, stock: "in",  img: "🌍", desc: "Humic + fulvic acid complex. Improves cation exchange capacity." },
      { id: "o7",  name: "Panchagavya Concentrate",      brand: "Gau Krishi",     price: 240,  unit: "5 litre",     rating: 4.7, stock: "in",  img: "🌿", desc: "Traditional organic tonic promoting flowering, fruiting and soil flora." },
      { id: "o8",  name: "Pseudomonas Fluorescens",      brand: "T. Stanes",      price: 230,  unit: "1 kg",        rating: 4.6, stock: "in",  img: "🧫", desc: "Bio-bactericide & plant-growth rhizobacteria protecting against blight." },
      { id: "o9",  name: "Azotobacter Biofertilizer",    brand: "IFFCO",          price: 140,  unit: "1 litre",     rating: 4.6, stock: "in",  img: "🧴", desc: "Free-living nitrogen fixer for paddy, wheat, cotton and vegetables." },
      { id: "o10", name: "Beauveria Bassiana Bio-Spray", brand: "Multiplex",      price: 270,  unit: "1 kg",        rating: 4.5, stock: "in",  img: "🛡️", desc: "Entomopathogenic fungi controlling thrips, mites and fruit borers safely." },
      { id: "o11", name: "VAM Mycorrhiza Root Gel",      brand: "UPL Bio",        price: 520,  unit: "4 kg pkt",    rating: 4.7, stock: "in",  img: "🌱", desc: "Expands fine root zone 5x for phosphorus uptake and drought tolerance." },
    ],
  },
  {
    id: "nursery",
    iconKey: "Flower2",
    label: "Nursery & Planting",
    items: [
      { id: "n1",  name: "Seedling Trays 98-cell",       brand: "AgriSupply",     price: 85,   unit: "per tray",    rating: 4.6, stock: "in",  img: "🪴", desc: "High-impact PS trays. Reusable. Ideal for vegetable nursery." },
      { id: "n2",  name: "Grow Bags 18x18 inch (10pc)",  brand: "Kisaan Store",   price: 199,  unit: "10 bags",     rating: 4.5, stock: "in",  img: "🛍️", desc: "UV-stabilised HDPE grow bags for vegetables and fruit trees." },
      { id: "n3",  name: "Cocopeat Block 5kg",           brand: "Classic Coir",   price: 120,  unit: "5 kg block",  rating: 4.7, stock: "in",  img: "🪨", desc: "Compressed coir pith. Expands 15× in water. Excellent seedling media." },
      { id: "n4",  name: "Shade Net 50% (10x6m)",        brand: "Agronet",        price: 850,  unit: "10×6 m roll", rating: 4.6, stock: "in",  img: "🌤️", desc: "UV-stabilised HDPE shade net. Reduces heat and pest pressure." },
      { id: "n5",  name: "Plastic Mulching Sheet",       brand: "Kissan Agro",    price: 1200, unit: "400 m roll",  rating: 4.7, stock: "in",  img: "🟤", desc: "Black LDPE mulch film 25 micron. Suppresses weeds, conserves moisture." },
      { id: "n6",  name: "Bamboo Support Sticks 4ft",    brand: "Natural",        price: 150,  unit: "25 sticks",   rating: 4.4, stock: "in",  img: "🎋", desc: "Natural bamboo stakes for staking tomato, chilli and climbers." },
      { id: "n7",  name: "Grafting & Budding Tape Roll", brand: "AgriTools",      price: 110,  unit: "2 rolls",     rating: 4.6, stock: "in",  img: "🎞️", desc: "Stretchable self-adhesive PE tape for mango, citrus and rose grafting." },
      { id: "n8",  name: "Cocopeat Seed Discs (100pc)",  brand: "Classic Coir",   price: 260,  unit: "100 discs",   rating: 4.7, stock: "in",  img: "🟤", desc: "30mm biodegradable starter pellets for clean nursery germination." },
      { id: "n9",  name: "Pro-Trays 50-Cell Heavy",      brand: "AgriSupply",     price: 380,  unit: "10 trays",    rating: 4.6, stock: "in",  img: "🪴", desc: "Extra-thick 1.2mm cavity trays for papaya, coconut and sapling plugs." },
      { id: "n10", name: "Root Trainer Tubes (25pc)",    brand: "GreenNursery",   price: 295,  unit: "25 tubes",    rating: 4.5, stock: "in",  img: "🌱", desc: "Air-pruning conical trainers preventing root coiling in orchard saplings." },
      { id: "n11", name: "Stainless Budding Knife",      brand: "Visko",          price: 310,  unit: "1 piece",     rating: 4.7, stock: "in",  img: "🔪", desc: "Foldable high-carbon nursery knife for clean scion preparation." },
    ],
  },
  {
    id: "safety",
    iconKey: "HardHat",
    label: "Farm Safety & PPE",
    items: [
      { id: "sf1", name: "Agricultural Gloves (Pair)",   brand: "Karam",          price: 120,  unit: "1 pair",      rating: 4.5, stock: "in",  img: "🧤", desc: "Nitrile-coated cotton gloves. Chemical-resistant, cut-resistant." },
      { id: "sf2", name: "Anti-Dust Mask N95",           brand: "3M",             price: 95,   unit: "5 pieces",    rating: 4.8, stock: "in",  img: "😷", desc: "N95 respirator. Protects from pesticide dust and crop allergens." },
      { id: "sf3", name: "Chemical Safety Goggles",      brand: "Karam",          price: 280,  unit: "1 piece",     rating: 4.7, stock: "in",  img: "🥽", desc: "Anti-splash chemical goggles. Indirect ventilation. Fog-resistant." },
      { id: "sf4", name: "PVC Gumboots",                 brand: "Lotus",          price: 450,  unit: "1 pair",      rating: 4.5, stock: "in",  img: "👢", desc: "Waterproof PVC gumboots. Anti-slip sole. For field and wet areas." },
      { id: "sf5", name: "Protective Apron (PVC)",       brand: "Karam",          price: 350,  unit: "1 piece",     rating: 4.5, stock: "low", img: "🦺", desc: "Full-length chemical-resistant PVC apron for spray operations." },
      { id: "sf6", name: "Rain Poncho / Raincoat",       brand: "Columbia",       price: 580,  unit: "1 piece",     rating: 4.6, stock: "in",  img: "🌧️", desc: "Waterproof EVA poncho for field work during monsoon operations." },
      { id: "sf7", name: "Dual-Cartridge Spray Mask",    brand: "3M",             price: 690,  unit: "1 kit",       rating: 4.8, stock: "in",  img: "😷", desc: "Activated-carbon half-face respirator blocking organic spray vapours." },
      { id: "sf8", name: "Sun Hat with Neck Flap",       brand: "KisanCare",      price: 220,  unit: "1 piece",     rating: 4.6, stock: "in",  img: "👒", desc: "Breathable UV-blocking cotton sun hat for long midday field hours." },
      { id: "sf9", name: "Reflective Field Vest",        brand: "Karam",          price: 165,  unit: "1 piece",     rating: 4.5, stock: "in",  img: "🦺", desc: "High-visibility safety vest for dusk/night tractor and roadside farm work." },
      { id: "sf10",name: "Brush-Cutter Ear Muffs",       brand: "3M",             price: 420,  unit: "1 piece",     rating: 4.7, stock: "in",  img: "🎧", desc: "30 dB NRR cushioned ear protection while operating tillers & chaff cutters." },
    ],
  },
  {
    id: "storage",
    iconKey: "Package",
    label: "Storage & Post-Harvest",
    items: [
      { id: "st1", name: "HDPE Grain Storage Bag 50kg",  brand: "Tara",           price: 55,   unit: "per bag",     rating: 4.7, stock: "in",  img: "🛍️", desc: "Hermetic 3-layer HDPE bag. Keeps grain pest-free for 6 months." },
      { id: "st2", name: "Plastic Produce Crates",       brand: "Cello",          price: 320,  unit: "1 piece",     rating: 4.6, stock: "in",  img: "📦", desc: "Stackable ventilated crate for fruits and vegetables. 30 kg capacity." },
      { id: "st3", name: "Digital Weighing Scale 150kg", brand: "Essae",          price: 2800, unit: "1 piece",     rating: 4.8, stock: "in",  img: "⚖️", desc: "Platform scale with LED display. 50g accuracy. Battery + AC." },
      { id: "st4", name: "HDPE Tarpaulin 20x15ft",       brand: "Devi",           price: 850,  unit: "1 piece",     rating: 4.6, stock: "in",  img: "🟦", desc: "150 GSM heavy-duty blue tarpaulin. UV-treated. Waterproof." },
      { id: "st5", name: "Jute Bags 50kg (Pack of 10)",  brand: "Natural Fibre",  price: 280,  unit: "10 bags",     rating: 4.5, stock: "in",  img: "🛍️", desc: "Eco-friendly jute gunny bags. Breathable storage for grains." },
      { id: "st6", name: "Moisture Meter (Grain)",       brand: "Sukam",          price: 1200, unit: "1 piece",     rating: 4.6, stock: "in",  img: "📊", desc: "Digital grain moisture meter. Tests wheat, rice, maize and pulses." },
      { id: "st7", name: "Leno Mesh Onion Bags (25pc)",  brand: "Tara",           price: 375,  unit: "25 bags",     rating: 4.7, stock: "in",  img: "🧅", desc: "50kg breathable red leno mesh bags preventing onion/potato rotting." },
      { id: "st8", name: "Hermetic Metal Grain Silo",    brand: "KrishiSilo",     price: 4950, unit: "200 kg cap.", rating: 4.8, stock: "in",  img: "🛢️", desc: "Galvanised steel airtight grain bin locking out weevils without chemicals." },
      { id: "st9", name: "Solar Grain Drying Sheet",     brand: "AgroShield",     price: 1150, unit: "18×12 ft",    rating: 4.6, stock: "in",  img: "☀️", desc: "Thick woven UV-black drying mat accelerating paddy and spice sun-drying." },
      { id: "st10",name: "Digital Hanging Bag Scale",    brand: "Essae",          price: 540,  unit: "50 kg max",   rating: 4.7, stock: "in",  img: "⚖️", desc: "Pocket digital hook scale with tare memory for instant mandi weighing." },
      { id: "st11",name: "Mango Ripening Crates 40L",    brand: "Nilkamal",       price: 395,  unit: "1 crate",     rating: 4.6, stock: "in",  img: "📦", desc: "Food-grade ventilated harvest crate for orchard transport without bruising." },
    ],
  },
  {
    id: "protection",
    iconKey: "Wheat",
    label: "Crop Protection",
    items: [
      { id: "cp1", name: "Yellow Sticky Traps (25pc)",   brand: "Pheronine",      price: 180,  unit: "25 traps",    rating: 4.6, stock: "in",  img: "🟡", desc: "Reusable yellow sticky cards for monitoring and trapping flying insects." },
      { id: "cp2", name: "Pheromone Traps (Fruit Fly)",  brand: "Pheronine",      price: 250,  unit: "5 traps",     rating: 4.7, stock: "in",  img: "🪤", desc: "Fruit fly lure + funnel trap. Certified for mango and guava orchards." },
      { id: "cp3", name: "Bird Scare Net 10×6m",         brand: "Agronet",        price: 620,  unit: "10×6m",       rating: 4.5, stock: "in",  img: "🐦", desc: "UV-resistant anti-bird net. Protects grapes, berries and sunflower." },
      { id: "cp4", name: "Anti-Hail Net 8×5m",           brand: "Agronet",        price: 890,  unit: "8×5m",        rating: 4.6, stock: "low", img: "🌩️", desc: "Hail-protection HDPE net. Protects polyhouse crops from storm damage." },
      { id: "cp5", name: "Sticky Stem Band",             brand: "GreenTech",      price: 95,   unit: "10m roll",    rating: 4.4, stock: "in",  img: "🎗️", desc: "Adhesive stem band. Prevents crawling insects from reaching canopy." },
      { id: "cp6", name: "Blue Sticky Traps (Thrips)",   brand: "Pheronine",      price: 195,  unit: "25 traps",    rating: 4.7, stock: "in",  img: "🔵", desc: "High-tack blue sticky traps specifically attracting chilli & onion thrips." },
      { id: "cp7", name: "Solar Light Insect Trap",      brand: "KisanSolar",     price: 1450, unit: "1 unit",      rating: 4.8, stock: "in",  img: "🔆", desc: "Auto dusk-to-dawn UV LED trap reducing night moth infestations per acre." },
      { id: "cp8", name: "Mango Fruit Cover Bags (100pc)",brand: "Agronet",       price: 340,  unit: "100 bags",    rating: 4.7, stock: "in",  img: "🥭", desc: "Breathable non-woven orchard bags preventing fruit fly & sunburn spots." },
      { id: "cp9", name: "Crop Frost Fleece Cover",      brand: "AgriShield",     price: 680,  unit: "10×5 m",      rating: 4.5, stock: "in",  img: "❄️", desc: "17 GSM thermal crop cover shielding young nurseries from cold waves." },
      { id: "cp10",name: "Tamper-Proof Rodent Stations", brand: "CleanFarm",      price: 360,  unit: "4 stations",  rating: 4.6, stock: "in",  img: "🛡️", desc: "Lockable storage/field bait boxes safe from birds and farm pets." },
    ],
  },
  {
    id: "foliar",
    iconKey: "Droplets",
    label: "Foliar Sprays & Tonics",
    items: [
      { id: "fl1",  name: "NPK 19-19-19 Water Soluble",  brand: "Aries Agro",     price: 165,  unit: "1 kg pkt",    rating: 4.8, stock: "in",  img: "🧪", desc: "100% water-soluble balanced starter fertilizer for fast vegetative vigour." },
      { id: "fl2",  name: "NPK 0-52-34 Flowering Special",brand: "Mahadhan",      price: 215,  unit: "1 kg pkt",    rating: 4.7, stock: "in",  img: "🌸", desc: "High P-K soluble grade boosting heavy flowering and uniform fruit set." },
      { id: "fl3",  name: "NPK 13-0-45 Fruit Booster",   brand: "Yara",           price: 245,  unit: "1 kg pkt",    rating: 4.8, stock: "in",  img: "🍅", desc: "Potassium nitrate foliar spray enhancing fruit weight, colour & sweetness." },
      { id: "fl4",  name: "Ascophyllum Seaweed Tonic",   brand: "PI Industries",  price: 580,  unit: "1 litre",     rating: 4.7, stock: "in",  img: "🌊", desc: "Pure cold-water seaweed extract reducing heat & transplant shock stress." },
      { id: "fl5",  name: "Gibberellic Acid (GA3)",      brand: "Syngenta",       price: 290,  unit: "250 ml",      rating: 4.6, stock: "in",  img: "🍇", desc: "Promotes grape bunch elongation, fruit size and uniform maturity." },
      { id: "fl6",  name: "Amino Acid Bio-Stimulant",    brand: "Multiplex",      price: 390,  unit: "1 litre",     rating: 4.6, stock: "in",  img: "💧", desc: "Enzymatic hydrolysed amino acids improving photosynthesis under cloud cover." },
      { id: "fl7",  name: "Magnesium Sulphate (MgSO4)",  brand: "Coromandel",     price: 310,  unit: "10 kg bag",   rating: 4.7, stock: "in",  img: "🌿", desc: "Rapidly restores deep green chlorophyll in cotton, chillies & orchards." },
      { id: "fl8",  name: "Chelated Calcium EDTA",       brand: "Aries Agro",     price: 420,  unit: "500g pkt",    rating: 4.7, stock: "in",  img: "🧴", desc: "100% chelated calcium preventing tomato end-rot and mango cracking." },
      { id: "fl9",  name: "Potassium Humate 98% Flakes", brand: "AgroPlus",       price: 360,  unit: "1 kg pkt",    rating: 4.6, stock: "in",  img: "🌍", desc: "Shiny soluble humate flakes multiplying white feeder roots rapidly." },
      { id: "fl10", name: "Silicon Cell Strengthener",   brand: "BioTech Agri",   price: 470,  unit: "500 ml",      rating: 4.5, stock: "in",  img: "🛡️", desc: "Ortho-silicic acid toughening leaf cuticle against mites and lodging." },
    ],
  },
  {
    id: "precision",
    iconKey: "SlidersHorizontal",
    label: "Polyhouse & Precision",
    items: [
      { id: "pr1",  name: "UV Polyhouse Film 200 Micron",brand: "Ginegar",        price: 4800, unit: "10×20 m",     rating: 4.8, stock: "in",  img: "🏕️", desc: "5-layer anti-drip UV stabilised greenhouse film for 5-year field life." },
      { id: "pr2",  name: "HDPE Vermibed 12×4×2 ft",     brand: "Kissan Agro",    price: 1750, unit: "1 bed",       rating: 4.7, stock: "in",  img: "🪱", desc: "450 GSM UV-coated portable vermicompost bed with drain outlets." },
      { id: "pr3",  name: "Digital Drip Water Timer",    brand: "Netafim",        price: 1950, unit: "1 unit",      rating: 4.7, stock: "in",  img: "⏱️", desc: "Battery-operated programmable valve automating daily drip schedules." },
      { id: "pr4",  name: "3-in-1 Soil Moisture Probe",  brand: "HM Digital",     price: 520,  unit: "1 piece",     rating: 4.5, stock: "in",  img: "📊", desc: "Instant needle meter reading soil moisture, pH and sunlight level." },
      { id: "pr5",  name: "Polyhouse Fogger Kit (20pc)", brand: "Jain",           price: 1120, unit: "20 foggers",  rating: 4.6, stock: "in",  img: "💨", desc: "4-way micro-misters lowering greenhouse temperature by up to 6°C." },
      { id: "pr6",  name: "Hydroponic NFT 36-Plant Kit", brand: "UrbanKisan",     price: 4400, unit: "1 full kit",  rating: 4.7, stock: "in",  img: "🥬", desc: "Food-grade PVC channels, submersible pump & net pots for leafy greens." },
      { id: "pr7",  name: "Digital EC & TDS Water Meter",brand: "HM Digital",     price: 890,  unit: "1 piece",     rating: 4.7, stock: "in",  img: "🔌", desc: "Measures irrigation water salinity and fertigation strength accurately." },
      { id: "pr8",  name: "Tomato Trellis Clips (500pc)",brand: "Agronet",        price: 460,  unit: "500 clips",   rating: 4.6, stock: "in",  img: "🔗", desc: "Snap-lock UV plastic support clips for polyhouse tomato and capsicum vines." },
      { id: "pr9",  name: "Drip Pressure Gauge 0–4 Bar", brand: "Automat",        price: 380,  unit: "1 piece",     rating: 4.5, stock: "in",  img: "🧭", desc: "Glycerin-filled pressure gauge to monitor filter back-pressure." },
      { id: "pr10", name: "Digital Hygrometer & Temp",   brand: "HTC",            price: 490,  unit: "1 piece",     rating: 4.6, stock: "in",  img: "🌡️", desc: "Tracks polyhouse temperature and humidity min/max memory." },
    ],
  },
  {
    id: "machinery",
    iconKey: "Zap",
    label: "Solar & Agri-Machinery",
    items: [
      { id: "m1",  name: "Solar Insect Zap Post Light",  brand: "KisanSolar",     price: 2350, unit: "1 unit",      rating: 4.7, stock: "in",  img: "🔆", desc: "Heavy-duty solar farm border light trapping crop-damaging beetles." },
      { id: "m2",  name: "Electric Chaff Cutter 2 HP",   brand: "Kamdhenu",       price: 9800, unit: "1 machine",   rating: 4.8, stock: "in",  img: "⚙️", desc: "Heavy steel flywheel fodder chopper cutting 400 kg green fodder/hr." },
      { id: "m3",  name: "Mini Rice & Millet Huller",    brand: "KrishiKing",     price: 12500,unit: "1 machine",   rating: 4.7, stock: "in",  img: "🌾", desc: "Single-phase village mill polishing paddy and millets cleanly on-farm." },
      { id: "m4",  name: "Solar Portable Crop Dryer",    brand: "SunAgri",        price: 3900, unit: "1 unit",      rating: 4.6, stock: "in",  img: "☀️", desc: "Enclosed solar fan cabinet hygienically drying chillies, turmeric & spices." },
      { id: "m5",  name: "Battery Seed & Urea Spreader", brand: "Neptune",        price: 2850, unit: "20L bag",     rating: 4.6, stock: "in",  img: "🔋", desc: "Uniform 6-metre broadcast spread for paddy seeds and granular fertilizers." },
      { id: "m6",  name: "GSM Auto Pump Starter",        brand: "M-Control",      price: 2650, unit: "1 controller",rating: 4.8, stock: "in",  img: "📱", desc: "Turn borewell pump ON/OFF from phone call or SMS with dry-run protection." },
      { id: "m7",  name: "Electric Grain Winnowing Fan", brand: "Kirloskar",      price: 3400, unit: "1 fan",       rating: 4.6, stock: "in",  img: "🌬️", desc: "Variable-speed blower separating chaff from harvested wheat and pulses." },
      { id: "m8",  name: "Petrol Earth Auger 52cc",      brand: "KisanKraft",     price: 7600, unit: "with 6\" bit", rating: 4.7, stock: "in",  img: "🔩", desc: "Digs fast orchard pit holes for mango, guava and fence posts effortlessly." },
      { id: "m9",  name: "Solar Fence Energizer (5 Ac)", brand: "JhatkaGuard",    price: 4600, unit: "5 acre kit",  rating: 4.7, stock: "in",  img: "⚡", desc: "Safe non-lethal solar pulse energizer protecting crops from wild boars." },
      { id: "m10", name: "Heavy-Duty Manual Maize Sheller",brand: "Visko",        price: 1150, unit: "1 unit",      rating: 4.5, stock: "in",  img: "🌽", desc: "Hand-cranked cast-iron corn sheller processing up to 60 kg cobs/hr." },
    ],
  },
  {
    id: "livestock",
    iconKey: "Milk",
    label: "Dairy & Livestock",
    items: [
      { id: "l1",  name: "Chelated Cattle Mineral Mix",  brand: "Godrej Agrovet", price: 620,  unit: "5 kg pack",   rating: 4.8, stock: "in",  img: "🐄", desc: "Calcium-phosphorus & trace mineral mix improving milk yield & fertility." },
      { id: "l2",  name: "High-Protein Calf Starter",    brand: "AmulFeed",       price: 920,  unit: "25 kg bag",   rating: 4.7, stock: "in",  img: "🐮", desc: "Pelleted 22% protein crumble supporting healthy early rumen growth." },
      { id: "l3",  name: "Green Fodder Silage Culture",  brand: "Lallemand",      price: 480,  unit: "100g pkt",    rating: 4.6, stock: "in",  img: "🌿", desc: "Lactic bacteria inoculant preserving maize silage fresh for 12 months." },
      { id: "l4",  name: "Single-Bucket Milking Unit",   brand: "DeLaval India",  price: 18500,unit: "1 machine",   rating: 4.8, stock: "in",  img: "🥛", desc: "25L stainless steel dairy bucket with vacuum pulsator for hygienic milking." },
      { id: "l5",  name: "Rubber Cow Mat (6×4 ft)",      brand: "DuraFarm",       price: 2150, unit: "1 heavy mat", rating: 4.7, stock: "in",  img: "🟫", desc: "18mm anti-slip cushioned shed mat preventing hock sores and hoof injury." },
      { id: "l6",  name: "Auto Brass Cattle Water Bowl", brand: "AgroDairy",      price: 890,  unit: "1 bowl",      rating: 4.6, stock: "in",  img: "💧", desc: "Push-valve cast-iron drinker giving fresh water automatically on muzzle press." },
      { id: "l7",  name: "Iodine Teat Dip Sanitizing Cup",brand: "Dairysafe",     price: 260,  unit: "500 ml kit",  rating: 4.6, stock: "in",  img: "🧴", desc: "Non-return teat dip cup preventing mastitis infection after milking." },
      { id: "l8",  name: "Calcium + Vitamin AD3E Gel",   brand: "VetIndia",       price: 540,  unit: "5 litre can", rating: 4.7, stock: "in",  img: "🥛", desc: "Liquid ionic calcium supplement supporting peak lactation cows & buffaloes." },
      { id: "l9",  name: "Poultry Bell Drinker & Feeder",brand: "PoultryPro",     price: 1180, unit: "5+5 set",     rating: 4.6, stock: "in",  img: "🐔", desc: "Hanging automatic bell drinkers and mash feeders for backyard poultry." },
      { id: "l10", name: "Herbal Liver & Appetite Tonic",brand: "AyurVet",        price: 340,  unit: "1 litre",     rating: 4.6, stock: "in",  img: "🌿", desc: "Bovine herbal digestive booster improving feed conversion & fat percentage." },
    ],
  },
];

/* Recommendation map: crop keyword -> category ids to highlight */
export const CROP_RECOMMENDATIONS = {
  tomato:      ["seeds", "fertilizers", "pesticides", "foliar", "irrigation", "nursery"],
  paddy:       ["seeds", "fertilizers", "irrigation", "equipment", "machinery"],
  rice:        ["seeds", "fertilizers", "irrigation", "equipment", "machinery"],
  cotton:      ["seeds", "fertilizers", "pesticides", "foliar", "equipment"],
  onion:       ["seeds", "fertilizers", "pesticides", "protection", "storage"],
  maize:       ["seeds", "fertilizers", "pesticides", "irrigation", "machinery"],
  chilli:      ["seeds", "fertilizers", "pesticides", "foliar", "protection"],
  wheat:       ["seeds", "fertilizers", "equipment", "storage", "machinery"],
  groundnut:   ["seeds", "fertilizers", "organic", "storage"],
  sugarcane:   ["seeds", "fertilizers", "irrigation", "equipment"],
  mango:       ["seeds", "fertilizers", "pesticides", "foliar", "protection", "organic"],
  banana:      ["seeds", "fertilizers", "foliar", "irrigation", "organic"],
  potato:      ["seeds", "fertilizers", "pesticides", "irrigation", "storage"],
  grape:       ["fertilizers", "pesticides", "foliar", "protection", "precision"],
  pomegranate: ["fertilizers", "pesticides", "foliar", "irrigation", "protection"],
  soybean:     ["seeds", "fertilizers", "pesticides", "organic"],
  okra:        ["seeds", "fertilizers", "pesticides", "irrigation"],
  brinjal:     ["seeds", "fertilizers", "pesticides", "nursery"],
  turmeric:    ["fertilizers", "organic", "irrigation", "machinery"],
};

/**
 * Resolves recommended category IDs from a farmer's crop profile string.
 */
export function getRecommendedCategoryIds(cropText = "") {
  const cropStr = String(cropText || "").toLowerCase();
  if (!cropStr) return [];
  for (const [key, cats] of Object.entries(CROP_RECOMMENDATIONS)) {
    if (cropStr.includes(key)) return cats;
  }
  return [];
}

/**
 * Filters and optionally sorts farm input products for a selected category or search query.
 */
export function getVisibleFarmInputs({
  categories = FARM_INPUT_CATEGORIES,
  activeCategory = "all",
  search = "",
  sort = "featured",
} = {}) {
  const q = String(search || "").trim().toLowerCase();
  let list;

  if (q) {
    list = categories.flatMap((cat) =>
      cat.items
        .filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.brand.toLowerCase().includes(q) ||
            cat.label.toLowerCase().includes(q) ||
            (i.desc && i.desc.toLowerCase().includes(q))
        )
        .map((i) => ({ ...i, _catLabel: cat.label }))
    );
  } else if (activeCategory === "all") {
    list = categories.flatMap((cat) =>
      cat.items.map((i) => ({ ...i, _catLabel: cat.label }))
    );
  } else {
    const found = categories.find((c) => c.id === activeCategory);
    list = (found?.items || []).map((i) => ({ ...i, _catLabel: found.label }));
  }

  if (sort === "price_asc") {
    return [...list].sort((a, b) => a.price - b.price);
  }
  if (sort === "price_desc") {
    return [...list].sort((a, b) => b.price - a.price);
  }
  if (sort === "rating") {
    return [...list].sort((a, b) => b.rating - a.rating);
  }
  return list;
}
