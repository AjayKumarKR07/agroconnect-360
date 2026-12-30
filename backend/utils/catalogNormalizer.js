const { ALL_INDIA_STATES, POPULAR_DISTRICTS } = require("./indiaData");
const escapeRegex = require("./escapeRegex");
const apMandiCatalog = require("./apMandiCatalog");
const arunachalMandiCatalog = require("./arunachalMandiCatalog");
const assamMandiCatalog = require("./assamMandiCatalog");
const biharMandiCatalog = require("./biharMandiCatalog");
const chhattisgarhMandiCatalog = require("./chhattisgarhMandiCatalog");
const delhiMandiCatalog = require("./delhiMandiCatalog");
const goaMandiCatalog = require("./goaMandiCatalog");
const gujaratMandiCatalog = require("./gujaratMandiCatalog");
const haryanaMandiCatalog = require("./haryanaMandiCatalog");
const himachalMandiCatalog = require("./himachalPradeshMandiCatalog");
const jharkhandMandiCatalog = require("./jharkhandMandiCatalog");
const karnatakaMandiCatalog = require("./karnatakaMandiCatalog");
const keralaMandiCatalog = require("./keralaMandiCatalog");
const madhyaPradeshMandiCatalog = require("./madhyaPradeshMandiCatalog");
const maharashtraMandiCatalog = require("./maharashtraMandiCatalog");
const manipurMandiCatalog = require("./manipurMandiCatalog");
const meghalayaMandiCatalog = require("./meghalayaMandiCatalog");
const mizoramMandiCatalog = require("./mizoramMandiCatalog");
const nagalandMandiCatalog = require("./nagalandMandiCatalog");
const odishaMandiCatalog = require("./odishaMandiCatalog");
const punjabMandiCatalog = require("./punjabMandiCatalog");
const rajasthanMandiCatalog = require("./rajasthanMandiCatalog");
const sikkimMandiCatalog = require("./sikkimMandiCatalog");
const tamilNaduMandiCatalog = require("./tamilNaduMandiCatalog");
const telanganaMandiCatalog = require("./telanganaMandiCatalog");
const tripuraMandiCatalog = require("./tripuraMandiCatalog");
const uttarPradeshMandiCatalog = require("./uttarPradeshMandiCatalog");
const uttarakhandMandiCatalog = require("./uttarakhandMandiCatalog");
const westBengalMandiCatalog = require("./westBengalMandiCatalog");

const {
  AP_DISTRICT_ALIASES,
  TELANGANA_FORMER_AP_DISTRICTS,
} = apMandiCatalog;
const { ARUNACHAL_DISTRICT_ALIASES } = arunachalMandiCatalog;
const { ASSAM_DISTRICT_ALIASES } = assamMandiCatalog;
const { BIHAR_DISTRICT_ALIASES } = biharMandiCatalog;
const { CHHATTISGARH_DISTRICT_ALIASES } = chhattisgarhMandiCatalog;
const { DELHI_DISTRICT_ALIASES } = delhiMandiCatalog;
const { GOA_DISTRICT_ALIASES } = goaMandiCatalog;
const { GUJARAT_DISTRICT_ALIASES } = gujaratMandiCatalog;
const { HARYANA_DISTRICT_ALIASES } = haryanaMandiCatalog;
const { HIMACHAL_DISTRICT_ALIASES } = himachalMandiCatalog;
const { JHARKHAND_DISTRICT_ALIASES } = jharkhandMandiCatalog;
const { KARNATAKA_DISTRICT_ALIASES } = karnatakaMandiCatalog;
const { KERALA_DISTRICT_ALIASES } = keralaMandiCatalog;
const { MADHYA_PRADESH_DISTRICT_ALIASES } = madhyaPradeshMandiCatalog;
const { MAHARASHTRA_DISTRICT_ALIASES } = maharashtraMandiCatalog;
const { MANIPUR_DISTRICT_ALIASES } = manipurMandiCatalog;
const { MEGHALAYA_DISTRICT_ALIASES } = meghalayaMandiCatalog;
const { MIZORAM_DISTRICT_ALIASES } = mizoramMandiCatalog;
const { NAGALAND_DISTRICT_ALIASES } = nagalandMandiCatalog;
const { ODISHA_DISTRICT_ALIASES } = odishaMandiCatalog;
const { PUNJAB_DISTRICT_ALIASES } = punjabMandiCatalog;
const { RAJASTHAN_DISTRICT_ALIASES } = rajasthanMandiCatalog;
const { SIKKIM_DISTRICT_ALIASES } = sikkimMandiCatalog;
const { TAMIL_NADU_DISTRICT_ALIASES } = tamilNaduMandiCatalog;
const { TELANGANA_DISTRICT_ALIASES } = telanganaMandiCatalog;
const { TRIPURA_DISTRICT_ALIASES } = tripuraMandiCatalog;
const { UTTAR_PRADESH_DISTRICT_ALIASES } = uttarPradeshMandiCatalog;
const { UTTARAKHAND_DISTRICT_ALIASES } = uttarakhandMandiCatalog;
const { WEST_BENGAL_DISTRICT_ALIASES } = westBengalMandiCatalog;

const STATE_CATALOG_ADAPTERS = {
  "Andhra Pradesh": {
    isIgnoredMarket: apMandiCatalog.isIgnoredApMarket,
    canonicalizeMarket: apMandiCatalog.canonicalizeApMarket,
    resolveOwnerDistrict: apMandiCatalog.resolveApOwnerDistrict,
    belongsToDistrict: apMandiCatalog.belongsToApDistrict,
    getMarketsForDistrict: apMandiCatalog.getApMarketsForDistrict,
    getMarketAliases: apMandiCatalog.getApMarketAliases,
    getQueryDistrictsForMarket: apMandiCatalog.getApQueryDistrictsForMarket,
    getDataGovDistricts: apMandiCatalog.getApDataGovDistricts,
    getDataGovMarket: apMandiCatalog.getApDataGovMarket,
  },
  "Arunachal Pradesh": {
    isIgnoredMarket: () => false,
    canonicalizeMarket: arunachalMandiCatalog.canonicalizeArunachalMarket,
    resolveOwnerDistrict: arunachalMandiCatalog.resolveArunachalOwnerDistrict,
    belongsToDistrict: arunachalMandiCatalog.belongsToArunachalDistrict,
    getMarketsForDistrict: arunachalMandiCatalog.getArunachalMarketsForDistrict,
    getMarketAliases: arunachalMandiCatalog.getArunachalMarketAliases,
    getQueryDistrictsForMarket: arunachalMandiCatalog.getArunachalQueryDistrictsForMarket,
    getDataGovDistricts: arunachalMandiCatalog.getArunachalDataGovDistricts,
    getDataGovMarket: arunachalMandiCatalog.getArunachalDataGovMarket,
  },
  "Assam": {
    isIgnoredMarket: assamMandiCatalog.isIgnoredAssamMarket,
    canonicalizeMarket: assamMandiCatalog.canonicalizeAssamMarket,
    resolveOwnerDistrict: assamMandiCatalog.resolveAssamOwnerDistrict,
    belongsToDistrict: assamMandiCatalog.belongsToAssamDistrict,
    getMarketsForDistrict: assamMandiCatalog.getAssamMarketsForDistrict,
    getMarketAliases: assamMandiCatalog.getAssamMarketAliases,
    getQueryDistrictsForMarket: assamMandiCatalog.getAssamQueryDistrictsForMarket,
    getDataGovDistricts: assamMandiCatalog.getAssamDataGovDistricts,
    getDataGovMarket: assamMandiCatalog.getAssamDataGovMarket,
  },
  "Bihar": {
    isIgnoredMarket: biharMandiCatalog.isIgnoredBiharMarket,
    canonicalizeMarket: biharMandiCatalog.canonicalizeBiharMarket,
    resolveOwnerDistrict: biharMandiCatalog.resolveBiharOwnerDistrict,
    belongsToDistrict: biharMandiCatalog.belongsToBiharDistrict,
    getMarketsForDistrict: biharMandiCatalog.getBiharMarketsForDistrict,
    getMarketAliases: biharMandiCatalog.getBiharMarketAliases,
    getQueryDistrictsForMarket: biharMandiCatalog.getBiharQueryDistrictsForMarket,
    getDataGovDistricts: biharMandiCatalog.getBiharDataGovDistricts,
    getDataGovMarket: biharMandiCatalog.getBiharDataGovMarket,
  },
  "Chhattisgarh": {
    isIgnoredMarket: chhattisgarhMandiCatalog.isIgnoredChhattisgarhMarket,
    canonicalizeMarket: chhattisgarhMandiCatalog.canonicalizeChhattisgarhMarket,
    resolveOwnerDistrict: chhattisgarhMandiCatalog.resolveChhattisgarhOwnerDistrict,
    belongsToDistrict: chhattisgarhMandiCatalog.belongsToChhattisgarhDistrict,
    getMarketsForDistrict: chhattisgarhMandiCatalog.getChhattisgarhMarketsForDistrict,
    getMarketAliases: chhattisgarhMandiCatalog.getChhattisgarhMarketAliases,
    getQueryDistrictsForMarket: chhattisgarhMandiCatalog.getChhattisgarhQueryDistrictsForMarket,
    getDataGovDistricts: chhattisgarhMandiCatalog.getChhattisgarhDataGovDistricts,
    getDataGovMarket: chhattisgarhMandiCatalog.getChhattisgarhDataGovMarket,
  },
  "Delhi": {
    isIgnoredMarket: delhiMandiCatalog.isIgnoredDelhiMarket,
    canonicalizeMarket: delhiMandiCatalog.canonicalizeDelhiMarket,
    resolveOwnerDistrict: delhiMandiCatalog.resolveDelhiOwnerDistrict,
    belongsToDistrict: delhiMandiCatalog.belongsToDelhiDistrict,
    getMarketsForDistrict: delhiMandiCatalog.getDelhiMarketsForDistrict,
    getMarketAliases: delhiMandiCatalog.getDelhiMarketAliases,
    getQueryDistrictsForMarket: delhiMandiCatalog.getDelhiQueryDistrictsForMarket,
    getDataGovDistricts: delhiMandiCatalog.getDelhiDataGovDistricts,
    getDataGovMarket: delhiMandiCatalog.getDelhiDataGovMarket,
  },
  "Goa": {
    isIgnoredMarket: goaMandiCatalog.isIgnoredGoaMarket,
    canonicalizeMarket: goaMandiCatalog.canonicalizeGoaMarket,
    resolveOwnerDistrict: goaMandiCatalog.resolveGoaOwnerDistrict,
    belongsToDistrict: goaMandiCatalog.belongsToGoaDistrict,
    getMarketsForDistrict: goaMandiCatalog.getGoaMarketsForDistrict,
    getMarketAliases: goaMandiCatalog.getGoaMarketAliases,
    getQueryDistrictsForMarket: goaMandiCatalog.getGoaQueryDistrictsForMarket,
    getDataGovDistricts: goaMandiCatalog.getGoaDataGovDistricts,
    getDataGovMarket: goaMandiCatalog.getGoaDataGovMarket,
  },
  "Gujarat": {
    isIgnoredMarket: gujaratMandiCatalog.isIgnoredGujaratMarket,
    canonicalizeMarket: gujaratMandiCatalog.canonicalizeGujaratMarket,
    resolveOwnerDistrict: gujaratMandiCatalog.resolveGujaratOwnerDistrict,
    belongsToDistrict: gujaratMandiCatalog.belongsToGujaratDistrict,
    getMarketsForDistrict: gujaratMandiCatalog.getGujaratMarketsForDistrict,
    getMarketAliases: gujaratMandiCatalog.getGujaratMarketAliases,
    getQueryDistrictsForMarket: gujaratMandiCatalog.getGujaratQueryDistrictsForMarket,
    getDataGovDistricts: gujaratMandiCatalog.getGujaratDataGovDistricts,
    getDataGovMarket: gujaratMandiCatalog.getGujaratDataGovMarket,
  },
  "Haryana": {
    isIgnoredMarket: haryanaMandiCatalog.isIgnoredHaryanaMarket,
    canonicalizeMarket: haryanaMandiCatalog.canonicalizeHaryanaMarket,
    resolveOwnerDistrict: haryanaMandiCatalog.resolveHaryanaOwnerDistrict,
    belongsToDistrict: haryanaMandiCatalog.belongsToHaryanaDistrict,
    getMarketsForDistrict: haryanaMandiCatalog.getHaryanaMarketsForDistrict,
    getMarketAliases: haryanaMandiCatalog.getHaryanaMarketAliases,
    getQueryDistrictsForMarket: haryanaMandiCatalog.getHaryanaQueryDistrictsForMarket,
    getDataGovDistricts: haryanaMandiCatalog.getHaryanaDataGovDistricts,
    getDataGovMarket: haryanaMandiCatalog.getHaryanaDataGovMarket,
  },
  "Himachal Pradesh": {
    isIgnoredMarket: himachalMandiCatalog.isIgnoredHimachalMarket,
    canonicalizeMarket: himachalMandiCatalog.canonicalizeHimachalMarket,
    resolveOwnerDistrict: himachalMandiCatalog.resolveHimachalOwnerDistrict,
    belongsToDistrict: himachalMandiCatalog.belongsToHimachalDistrict,
    getMarketsForDistrict: himachalMandiCatalog.getHimachalMarketsForDistrict,
    getMarketAliases: himachalMandiCatalog.getHimachalMarketAliases,
    getQueryDistrictsForMarket: himachalMandiCatalog.getHimachalQueryDistrictsForMarket,
    getDataGovDistricts: himachalMandiCatalog.getHimachalDataGovDistricts,
    getDataGovMarket: himachalMandiCatalog.getHimachalDataGovMarket,
  },
  "Jharkhand": {
    isIgnoredMarket: jharkhandMandiCatalog.isIgnoredJharkhandMarket,
    canonicalizeMarket: jharkhandMandiCatalog.canonicalizeJharkhandMarket,
    resolveOwnerDistrict: jharkhandMandiCatalog.resolveJharkhandOwnerDistrict,
    belongsToDistrict: jharkhandMandiCatalog.belongsToJharkhandDistrict,
    getMarketsForDistrict: jharkhandMandiCatalog.getJharkhandMarketsForDistrict,
    getMarketAliases: jharkhandMandiCatalog.getJharkhandMarketAliases,
    getQueryDistrictsForMarket: jharkhandMandiCatalog.getJharkhandQueryDistrictsForMarket,
    getDataGovDistricts: jharkhandMandiCatalog.getJharkhandDataGovDistricts,
    getDataGovMarket: jharkhandMandiCatalog.getJharkhandDataGovMarket,
  },
  "Karnataka": {
    isIgnoredMarket: karnatakaMandiCatalog.isIgnoredKarnatakaMarket,
    canonicalizeMarket: karnatakaMandiCatalog.canonicalizeKarnatakaMarket,
    resolveOwnerDistrict: karnatakaMandiCatalog.resolveKarnatakaOwnerDistrict,
    belongsToDistrict: karnatakaMandiCatalog.belongsToKarnatakaDistrict,
    getMarketsForDistrict: karnatakaMandiCatalog.getKarnatakaMarketsForDistrict,
    getMarketAliases: karnatakaMandiCatalog.getKarnatakaMarketAliases,
    getQueryDistrictsForMarket: karnatakaMandiCatalog.getKarnatakaQueryDistrictsForMarket,
    getDataGovDistricts: karnatakaMandiCatalog.getKarnatakaDataGovDistricts,
    getDataGovMarket: karnatakaMandiCatalog.getKarnatakaDataGovMarket,
  },
  "Kerala": {
    isIgnoredMarket: keralaMandiCatalog.isIgnoredKeralaMarket,
    canonicalizeMarket: keralaMandiCatalog.canonicalizeKeralaMarket,
    resolveOwnerDistrict: keralaMandiCatalog.resolveKeralaOwnerDistrict,
    belongsToDistrict: keralaMandiCatalog.belongsToKeralaDistrict,
    getMarketsForDistrict: keralaMandiCatalog.getKeralaMarketsForDistrict,
    getMarketAliases: keralaMandiCatalog.getKeralaMarketAliases,
    getQueryDistrictsForMarket: keralaMandiCatalog.getKeralaQueryDistrictsForMarket,
    getDataGovDistricts: keralaMandiCatalog.getKeralaDataGovDistricts,
    getDataGovMarket: keralaMandiCatalog.getKeralaDataGovMarket,
  },
  "Madhya Pradesh": {
    isIgnoredMarket: madhyaPradeshMandiCatalog.isIgnoredMadhyaPradeshMarket,
    canonicalizeMarket: madhyaPradeshMandiCatalog.canonicalizeMadhyaPradeshMarket,
    resolveOwnerDistrict: madhyaPradeshMandiCatalog.resolveMadhyaPradeshOwnerDistrict,
    belongsToDistrict: madhyaPradeshMandiCatalog.belongsToMadhyaPradeshDistrict,
    getMarketsForDistrict: madhyaPradeshMandiCatalog.getMadhyaPradeshMarketsForDistrict,
    getMarketAliases: madhyaPradeshMandiCatalog.getMadhyaPradeshMarketAliases,
    getQueryDistrictsForMarket: madhyaPradeshMandiCatalog.getMadhyaPradeshQueryDistrictsForMarket,
    getDataGovDistricts: madhyaPradeshMandiCatalog.getMadhyaPradeshDataGovDistricts,
    getDataGovMarket: madhyaPradeshMandiCatalog.getMadhyaPradeshDataGovMarket,
  },
  "Maharashtra": {
    isIgnoredMarket: maharashtraMandiCatalog.isIgnoredMaharashtraMarket,
    canonicalizeMarket: maharashtraMandiCatalog.canonicalizeMaharashtraMarket,
    resolveOwnerDistrict: maharashtraMandiCatalog.resolveMaharashtraOwnerDistrict,
    belongsToDistrict: maharashtraMandiCatalog.belongsToMaharashtraDistrict,
    getMarketsForDistrict: maharashtraMandiCatalog.getMaharashtraMarketsForDistrict,
    getMarketAliases: maharashtraMandiCatalog.getMaharashtraMarketAliases,
    getQueryDistrictsForMarket: maharashtraMandiCatalog.getMaharashtraQueryDistrictsForMarket,
    getDataGovDistricts: maharashtraMandiCatalog.getMaharashtraDataGovDistricts,
    getDataGovMarket: maharashtraMandiCatalog.getMaharashtraDataGovMarket,
  },
  "Manipur": {
    isIgnoredMarket: manipurMandiCatalog.isIgnoredManipurMarket,
    canonicalizeMarket: manipurMandiCatalog.canonicalizeManipurMarket,
    resolveOwnerDistrict: manipurMandiCatalog.resolveManipurOwnerDistrict,
    belongsToDistrict: manipurMandiCatalog.belongsToManipurDistrict,
    getMarketsForDistrict: manipurMandiCatalog.getManipurMarketsForDistrict,
    getMarketAliases: manipurMandiCatalog.getManipurMarketAliases,
    getQueryDistrictsForMarket: manipurMandiCatalog.getManipurQueryDistrictsForMarket,
    getDataGovDistricts: manipurMandiCatalog.getManipurDataGovDistricts,
    getDataGovMarket: manipurMandiCatalog.getManipurDataGovMarket,
  },
  "Meghalaya": {
    isIgnoredMarket: meghalayaMandiCatalog.isIgnoredMeghalayaMarket,
    canonicalizeMarket: meghalayaMandiCatalog.canonicalizeMeghalayaMarket,
    resolveOwnerDistrict: meghalayaMandiCatalog.resolveMeghalayaOwnerDistrict,
    belongsToDistrict: meghalayaMandiCatalog.belongsToMeghalayaDistrict,
    getMarketsForDistrict: meghalayaMandiCatalog.getMeghalayaMarketsForDistrict,
    getMarketAliases: meghalayaMandiCatalog.getMeghalayaMarketAliases,
    getQueryDistrictsForMarket: meghalayaMandiCatalog.getMeghalayaQueryDistrictsForMarket,
    getDataGovDistricts: meghalayaMandiCatalog.getMeghalayaDataGovDistricts,
    getDataGovMarket: meghalayaMandiCatalog.getMeghalayaDataGovMarket,
  },
  "Mizoram": {
    isIgnoredMarket: mizoramMandiCatalog.isIgnoredMizoramMarket,
    canonicalizeMarket: mizoramMandiCatalog.canonicalizeMizoramMarket,
    resolveOwnerDistrict: mizoramMandiCatalog.resolveMizoramOwnerDistrict,
    belongsToDistrict: mizoramMandiCatalog.belongsToMizoramDistrict,
    getMarketsForDistrict: mizoramMandiCatalog.getMizoramMarketsForDistrict,
    getMarketAliases: mizoramMandiCatalog.getMizoramMarketAliases,
    getQueryDistrictsForMarket: mizoramMandiCatalog.getMizoramQueryDistrictsForMarket,
    getDataGovDistricts: mizoramMandiCatalog.getMizoramDataGovDistricts,
    getDataGovMarket: mizoramMandiCatalog.getMizoramDataGovMarket,
  },
  "Nagaland": {
    isIgnoredMarket: nagalandMandiCatalog.isIgnoredNagalandMarket,
    canonicalizeMarket: nagalandMandiCatalog.canonicalizeNagalandMarket,
    resolveOwnerDistrict: nagalandMandiCatalog.resolveNagalandOwnerDistrict,
    belongsToDistrict: nagalandMandiCatalog.belongsToNagalandDistrict,
    getMarketsForDistrict: nagalandMandiCatalog.getNagalandMarketsForDistrict,
    getMarketAliases: nagalandMandiCatalog.getNagalandMarketAliases,
    getQueryDistrictsForMarket: nagalandMandiCatalog.getNagalandQueryDistrictsForMarket,
    getDataGovDistricts: nagalandMandiCatalog.getNagalandDataGovDistricts,
    getDataGovMarket: nagalandMandiCatalog.getNagalandDataGovMarket,
  },
  "Odisha": {
    isIgnoredMarket: odishaMandiCatalog.isIgnoredOdishaMarket,
    canonicalizeMarket: odishaMandiCatalog.canonicalizeOdishaMarket,
    resolveOwnerDistrict: odishaMandiCatalog.resolveOdishaOwnerDistrict,
    belongsToDistrict: odishaMandiCatalog.belongsToOdishaDistrict,
    getMarketsForDistrict: odishaMandiCatalog.getOdishaMarketsForDistrict,
    getMarketAliases: odishaMandiCatalog.getOdishaMarketAliases,
    getQueryDistrictsForMarket: odishaMandiCatalog.getOdishaQueryDistrictsForMarket,
    getDataGovDistricts: odishaMandiCatalog.getOdishaDataGovDistricts,
    getDataGovMarket: odishaMandiCatalog.getOdishaDataGovMarket,
  },
  "Punjab": {
    isIgnoredMarket: punjabMandiCatalog.isIgnoredPunjabMarket,
    canonicalizeMarket: punjabMandiCatalog.canonicalizePunjabMarket,
    resolveOwnerDistrict: punjabMandiCatalog.resolvePunjabOwnerDistrict,
    belongsToDistrict: punjabMandiCatalog.belongsToPunjabDistrict,
    getMarketsForDistrict: punjabMandiCatalog.getPunjabMarketsForDistrict,
    getMarketAliases: punjabMandiCatalog.getPunjabMarketAliases,
    getQueryDistrictsForMarket: punjabMandiCatalog.getPunjabQueryDistrictsForMarket,
    getDataGovDistricts: punjabMandiCatalog.getPunjabDataGovDistricts,
    getDataGovMarket: punjabMandiCatalog.getPunjabDataGovMarket,
  },
  "Rajasthan": {
    isIgnoredMarket: rajasthanMandiCatalog.isIgnoredRajasthanMarket,
    canonicalizeMarket: rajasthanMandiCatalog.canonicalizeRajasthanMarket,
    resolveOwnerDistrict: rajasthanMandiCatalog.resolveRajasthanOwnerDistrict,
    belongsToDistrict: rajasthanMandiCatalog.belongsToRajasthanDistrict,
    getMarketsForDistrict: rajasthanMandiCatalog.getRajasthanMarketsForDistrict,
    getMarketAliases: rajasthanMandiCatalog.getRajasthanMarketAliases,
    getQueryDistrictsForMarket: rajasthanMandiCatalog.getRajasthanQueryDistrictsForMarket,
    getDataGovDistricts: rajasthanMandiCatalog.getRajasthanDataGovDistricts,
    getDataGovMarket: rajasthanMandiCatalog.getRajasthanDataGovMarket,
  },
  "Sikkim": {
    isIgnoredMarket: sikkimMandiCatalog.isIgnoredSikkimMarket,
    canonicalizeMarket: sikkimMandiCatalog.canonicalizeSikkimMarket,
    resolveOwnerDistrict: sikkimMandiCatalog.resolveSikkimOwnerDistrict,
    belongsToDistrict: sikkimMandiCatalog.belongsToSikkimDistrict,
    getMarketsForDistrict: sikkimMandiCatalog.getSikkimMarketsForDistrict,
    getMarketAliases: sikkimMandiCatalog.getSikkimMarketAliases,
    getQueryDistrictsForMarket: sikkimMandiCatalog.getSikkimQueryDistrictsForMarket,
    getDataGovDistricts: sikkimMandiCatalog.getSikkimDataGovDistricts,
    getDataGovMarket: sikkimMandiCatalog.getSikkimDataGovMarket,
  },
  "Tamil Nadu": {
    isIgnoredMarket: tamilNaduMandiCatalog.isIgnoredTamilNaduMarket,
    canonicalizeMarket: tamilNaduMandiCatalog.canonicalizeTamilNaduMarket,
    resolveOwnerDistrict: tamilNaduMandiCatalog.resolveTamilNaduOwnerDistrict,
    belongsToDistrict: tamilNaduMandiCatalog.belongsToTamilNaduDistrict,
    getMarketsForDistrict: tamilNaduMandiCatalog.getTamilNaduMarketsForDistrict,
    getMarketAliases: tamilNaduMandiCatalog.getTamilNaduMarketAliases,
    getQueryDistrictsForMarket: tamilNaduMandiCatalog.getTamilNaduQueryDistrictsForMarket,
    getDataGovDistricts: tamilNaduMandiCatalog.getTamilNaduDataGovDistricts,
    getDataGovMarket: tamilNaduMandiCatalog.getTamilNaduDataGovMarket,
  },
  "Telangana": {
    isIgnoredMarket: telanganaMandiCatalog.isIgnoredTelanganaMarket,
    canonicalizeMarket: telanganaMandiCatalog.canonicalizeTelanganaMarket,
    resolveOwnerDistrict: telanganaMandiCatalog.resolveTelanganaOwnerDistrict,
    belongsToDistrict: telanganaMandiCatalog.belongsToTelanganaDistrict,
    getMarketsForDistrict: telanganaMandiCatalog.getTelanganaMarketsForDistrict,
    getMarketAliases: telanganaMandiCatalog.getTelanganaMarketAliases,
    getQueryDistrictsForMarket: telanganaMandiCatalog.getTelanganaQueryDistrictsForMarket,
    getDataGovDistricts: telanganaMandiCatalog.getTelanganaDataGovDistricts,
    getDataGovMarket: telanganaMandiCatalog.getTelanganaDataGovMarket,
  },
  "Tripura": {
    isIgnoredMarket: tripuraMandiCatalog.isIgnoredTripuraMarket,
    canonicalizeMarket: tripuraMandiCatalog.canonicalizeTripuraMarket,
    resolveOwnerDistrict: tripuraMandiCatalog.resolveTripuraOwnerDistrict,
    belongsToDistrict: tripuraMandiCatalog.belongsToTripuraDistrict,
    getMarketsForDistrict: tripuraMandiCatalog.getTripuraMarketsForDistrict,
    getMarketAliases: tripuraMandiCatalog.getTripuraMarketAliases,
    getQueryDistrictsForMarket: tripuraMandiCatalog.getTripuraQueryDistrictsForMarket,
    getDataGovDistricts: tripuraMandiCatalog.getTripuraDataGovDistricts,
    getDataGovMarket: tripuraMandiCatalog.getTripuraDataGovMarket,
  },
  "Uttar Pradesh": {
    isIgnoredMarket: uttarPradeshMandiCatalog.isIgnoredUttarPradeshMarket,
    canonicalizeMarket: uttarPradeshMandiCatalog.canonicalizeUttarPradeshMarket,
    resolveOwnerDistrict: uttarPradeshMandiCatalog.resolveUttarPradeshOwnerDistrict,
    belongsToDistrict: uttarPradeshMandiCatalog.belongsToUttarPradeshDistrict,
    getMarketsForDistrict: uttarPradeshMandiCatalog.getUttarPradeshMarketsForDistrict,
    getMarketAliases: uttarPradeshMandiCatalog.getUttarPradeshMarketAliases,
    getQueryDistrictsForMarket: uttarPradeshMandiCatalog.getUttarPradeshQueryDistrictsForMarket,
    getDataGovDistricts: uttarPradeshMandiCatalog.getUttarPradeshDataGovDistricts,
    getDataGovMarket: uttarPradeshMandiCatalog.getUttarPradeshDataGovMarket,
  },
  "Uttarakhand": {
    isIgnoredMarket: uttarakhandMandiCatalog.isIgnoredUttarakhandMarket,
    canonicalizeMarket: uttarakhandMandiCatalog.canonicalizeUttarakhandMarket,
    resolveOwnerDistrict: uttarakhandMandiCatalog.resolveUttarakhandOwnerDistrict,
    belongsToDistrict: uttarakhandMandiCatalog.belongsToUttarakhandDistrict,
    getMarketsForDistrict: uttarakhandMandiCatalog.getUttarakhandMarketsForDistrict,
    getMarketAliases: uttarakhandMandiCatalog.getUttarakhandMarketAliases,
    getQueryDistrictsForMarket: uttarakhandMandiCatalog.getUttarakhandQueryDistrictsForMarket,
    getDataGovDistricts: uttarakhandMandiCatalog.getUttarakhandDataGovDistricts,
    getDataGovMarket: uttarakhandMandiCatalog.getUttarakhandDataGovMarket,
  },
  "West Bengal": {
    isIgnoredMarket: westBengalMandiCatalog.isIgnoredWestBengalMarket,
    canonicalizeMarket: westBengalMandiCatalog.canonicalizeWestBengalMarket,
    resolveOwnerDistrict: westBengalMandiCatalog.resolveWestBengalOwnerDistrict,
    belongsToDistrict: westBengalMandiCatalog.belongsToWestBengalDistrict,
    getMarketsForDistrict: westBengalMandiCatalog.getWestBengalMarketsForDistrict,
    getMarketAliases: westBengalMandiCatalog.getWestBengalMarketAliases,
    getQueryDistrictsForMarket: westBengalMandiCatalog.getWestBengalQueryDistrictsForMarket,
    getDataGovDistricts: westBengalMandiCatalog.getWestBengalDataGovDistricts,
    getDataGovMarket: westBengalMandiCatalog.getWestBengalDataGovMarket,
  },
};

const cleanLabel = (value) => {
  if (!value) return "";
  return String(value)
    .replace(/\s*,\s*/g, ", ")
    .replace(/\.([A-Za-z])/g, ". $1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\)\)+/g, ")")
    .replace(/\(\(+/g, "(")
    .replace(/([^\s(])\(/g, "$1 (")
    .replace(/Uzhavar\s+Santhai/gi, "Uzhavar Sandhai")
    .replace(/\bIi\b/g, "II")
    .replace(/\bIii\b/g, "III")
    .replace(/\s+/g, " ")
    .trim();
};

const normalizeKey = (value) => {
  return cleanLabel(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");
};

const toCleanTitleCase = (value) => {
  const cleaned = cleanLabel(value);
  if (!cleaned) return "";
  // Preserve mixed-case labels that aren't all-lowercase or all-uppercase
  const isAllUpper = cleaned === cleaned.toUpperCase() && cleaned !== cleaned.toLowerCase();
  const isAllLower = cleaned === cleaned.toLowerCase() && cleaned !== cleaned.toUpperCase();
  if (!isAllUpper && !isAllLower) return cleaned;
  return cleaned
    .toLowerCase()
    .replace(/(^|[\s(/,-])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
};

/**
 * Matches clean display values against raw strings with inconsistent spacing/parens.
 * Example: "Kurichi (Uzhavar Sandhai)" matches "Kurichi(Uzhavar Sandhai )".
 */
const buildFlexibleRegex = (value) => {
  const cleaned = cleanLabel(value);
  if (!cleaned) return null;
  let pattern = escapeRegex(cleaned);
  pattern = pattern.replace(/\\\(/g, "\\s*\\(\\s*");
  pattern = pattern.replace(/\\\)/g, "\\s*\\)\\s*");
  pattern = pattern.replace(/,\s*/g, "\\s*,\\s*");
  pattern = pattern.replace(/\s+/g, "\\s+");
  pattern = pattern.replace(/(\s|\\s\*)+$/g, "\\s*");
  return new RegExp(`^\\s*${pattern}\\s*$`, "i");
};

const buildRegexListFilter = (values) => {
  const regexes = [...new Set((values || []).filter(Boolean).map(cleanLabel))]
    .map(buildFlexibleRegex)
    .filter(Boolean);
  if (regexes.length === 0) return null;
  return regexes.length === 1 ? regexes[0] : { $in: regexes };
};

// ════════════════════════════════════════════════════════════════════════════
// STATE ALIASES & CANONICALIZATION
// ════════════════════════════════════════════════════════════════════════════

const EXCLUDED_STATE_KEYS = new Set([
  "andamanandnicobarislands",
  "andamanandnicobar",
  "chandigarh",
  "dadraandnagarhavelianddamananddiu",
  "dadraandnagarhaveli",
  "damananddiu",
  "jammuandkashmir",
  "jandk",
  "jk",
  "ladakh",
  "lakshadweep",
  "laksadweep",
  "puducherry",
  "pondicherry",
]);

const STATE_ALIAS_GROUPS = {
  "Chhattisgarh": ["Chhattisgarh", "Chattisgarh", "Chhatisgarh"],
  "Delhi": ["Delhi", "NCT of Delhi", "New Delhi", "Delhi (NCT)"],
  "Odisha": ["Odisha", "Orissa"],
  "Tamil Nadu": ["Tamil Nadu", "Tamilnadu"],
  "Telangana": ["Telangana", "Telengana"],
  "Uttarakhand": ["Uttarakhand", "Uttaranchal", "Uttrakhand"],
  "West Bengal": ["West Bengal", "West Bangal"],
};

const STATE_BY_KEY = new Map();
const STATE_ALIASES_BY_CANONICAL = new Map();

for (const st of ALL_INDIA_STATES) {
  const key = normalizeKey(st);
  STATE_BY_KEY.set(key, st);
  if (!STATE_ALIASES_BY_CANONICAL.has(st)) {
    STATE_ALIASES_BY_CANONICAL.set(st, new Set([st]));
  }
}

for (const [canonical, aliases] of Object.entries(STATE_ALIAS_GROUPS)) {
  if (!STATE_ALIASES_BY_CANONICAL.has(canonical)) {
    STATE_ALIASES_BY_CANONICAL.set(canonical, new Set([canonical]));
  }
  const bucket = STATE_ALIASES_BY_CANONICAL.get(canonical);
  for (const alias of aliases) {
    STATE_BY_KEY.set(normalizeKey(alias), canonical);
    bucket.add(alias);
  }
}

const EXCLUDED_STATE_REGEXES = [
  /^\s*andaman(\s+(and|&)\s+nicobar(\s+islands)?)?\s*$/i,
  /^\s*chandigarh\s*$/i,
  /^\s*(dadra(\s+(and|&)\s+nagar\s+haveli)?(\s+(and|&)\s+daman(\s+(and|&)\s+diu)?)?|daman\s+(and|&)\s+diu)\s*$/i,
  /^\s*(jammu\s*(and|&)\s*kashmir|j\s*&\s*k|jk)\s*$/i,
  /^\s*ladakh\s*$/i,
  /^\s*laks?hadweep\s*$/i,
  /^\s*(puducherry|pondicherry)\s*$/i,
];

const isExcludedState = (rawState) => {
  if (!rawState) return false;
  return EXCLUDED_STATE_KEYS.has(normalizeKey(rawState));
};

const canonicalizeState = (rawState) => {
  const cleaned = toCleanTitleCase(rawState);
  if (!cleaned) return "";
  return STATE_BY_KEY.get(normalizeKey(cleaned)) || cleaned;
};

const getStateAliases = (rawState) => {
  const canonical = canonicalizeState(rawState);
  if (!canonical) return [];
  const bucket = STATE_ALIASES_BY_CANONICAL.get(canonical);
  const aliases = bucket ? [...bucket] : [canonical];
  if (!aliases.some((a) => normalizeKey(a) === normalizeKey(rawState))) {
    aliases.push(cleanLabel(rawState));
  }
  return [...new Set(aliases.filter(Boolean))];
};

// Preferred Data.gov.in State string when Agmarknet stores a legacy/single-h spelling
const DATAGOV_STATE_EXACT = {
  "Chhattisgarh": "Chattisgarh",
  "Delhi": "NCT of Delhi",
  "Uttarakhand": "Uttrakhand",
};

const getDataGovStateQueries = (rawState) => {
  const canon = canonicalizeState(rawState);
  if (!canon) return [rawState].filter(Boolean);
  const exact = DATAGOV_STATE_EXACT[canon];
  return [...new Set([exact, canon].filter(Boolean))];
};

const dedupeStates = (states = []) => {
  const byKey = new Map();
  for (const raw of states) {
    const canon = canonicalizeState(raw);
    if (!canon || isExcludedState(canon)) continue;
    const k = normalizeKey(canon);
    if (!byKey.has(k)) {
      byKey.set(k, canon);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

// ════════════════════════════════════════════════════════════════════════════
// DISTRICT ALIASES & CANONICALIZATION
// ════════════════════════════════════════════════════════════════════════════

const SCOPED_DISTRICT_ALIASES = {
  "Andhra Pradesh": AP_DISTRICT_ALIASES,
  "Arunachal Pradesh": ARUNACHAL_DISTRICT_ALIASES,
  "Assam": ASSAM_DISTRICT_ALIASES,
  "Bihar": BIHAR_DISTRICT_ALIASES,
  "Chhattisgarh": CHHATTISGARH_DISTRICT_ALIASES,
  "Delhi": DELHI_DISTRICT_ALIASES,
  "Goa": GOA_DISTRICT_ALIASES,
  "Gujarat": GUJARAT_DISTRICT_ALIASES,
  "Haryana": HARYANA_DISTRICT_ALIASES,
  "Himachal Pradesh": HIMACHAL_DISTRICT_ALIASES,
  "Jharkhand": JHARKHAND_DISTRICT_ALIASES,
  "Karnataka": KARNATAKA_DISTRICT_ALIASES,
  "Kerala": KERALA_DISTRICT_ALIASES,
  "Madhya Pradesh": MADHYA_PRADESH_DISTRICT_ALIASES,
  "Maharashtra": MAHARASHTRA_DISTRICT_ALIASES,
  "Manipur": MANIPUR_DISTRICT_ALIASES,
  "Meghalaya": MEGHALAYA_DISTRICT_ALIASES,
  "Mizoram": MIZORAM_DISTRICT_ALIASES,
  "Nagaland": NAGALAND_DISTRICT_ALIASES,
  "Odisha": ODISHA_DISTRICT_ALIASES,
  "Punjab": PUNJAB_DISTRICT_ALIASES,
  "Rajasthan": RAJASTHAN_DISTRICT_ALIASES,
  "Sikkim": SIKKIM_DISTRICT_ALIASES,
  "Tamil Nadu": TAMIL_NADU_DISTRICT_ALIASES,
  "Telangana": TELANGANA_DISTRICT_ALIASES,
  "Tripura": TRIPURA_DISTRICT_ALIASES,
  "Uttar Pradesh": UTTAR_PRADESH_DISTRICT_ALIASES,
  "Uttarakhand": UTTARAKHAND_DISTRICT_ALIASES,
  "West Bengal": WEST_BENGAL_DISTRICT_ALIASES,
};

const DISTRICT_KEY_TO_CANONICAL = new Map();
const DISTRICT_ALIASES_BY_CANONICAL = new Map();

for (const [canonState, distList] of Object.entries(POPULAR_DISTRICTS)) {
  const keyMap = new Map();
  const aliasMap = new Map();
  for (const dist of distList) {
    keyMap.set(normalizeKey(dist), dist);
    aliasMap.set(dist, new Set([dist]));
  }
  const scoped = SCOPED_DISTRICT_ALIASES[canonState] || {};
  for (const [canonDist, aliases] of Object.entries(scoped)) {
    if (!aliasMap.has(canonDist)) aliasMap.set(canonDist, new Set([canonDist]));
    const bucket = aliasMap.get(canonDist);
    for (const a of aliases) {
      keyMap.set(normalizeKey(a), canonDist);
      bucket.add(a);
    }
  }
  DISTRICT_KEY_TO_CANONICAL.set(canonState, keyMap);
  DISTRICT_ALIASES_BY_CANONICAL.set(canonState, aliasMap);
}

const canonicalizeDistrict = (rawState, rawDistrict) => {
  const cleaned = toCleanTitleCase(rawDistrict);
  if (!cleaned) return "";
  const canonState = canonicalizeState(rawState);
  const keyMap = DISTRICT_KEY_TO_CANONICAL.get(canonState);
  const k = normalizeKey(cleaned);
  if (keyMap && keyMap.has(k)) {
    return keyMap.get(k);
  }
  return cleaned;
};

const getDistrictAliases = (rawState, rawDistrict) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  if (!canonDist) return [];
  const aliasMap = DISTRICT_ALIASES_BY_CANONICAL.get(canonState);
  const bucket = aliasMap?.get(canonDist);
  const aliases = bucket ? [...bucket] : [canonDist];
  const rawCleaned = cleanLabel(rawDistrict);
  if (rawCleaned && !aliases.some((a) => normalizeKey(a) === normalizeKey(rawCleaned))) {
    aliases.push(rawCleaned);
  }
  return [...new Set(aliases.filter(Boolean))];
};

const dedupeDistricts = (rawState, districts = []) => {
  const canonState = canonicalizeState(rawState);
  const byKey = new Map();
  for (const raw of districts) {
    const canon = canonicalizeDistrict(canonState, raw);
    if (!canon) continue;
    const k = normalizeKey(canon);
    if (canonState === "Andhra Pradesh" && TELANGANA_FORMER_AP_DISTRICTS.has(k)) {
      continue;
    }
    if (!byKey.has(k)) {
      byKey.set(k, canon);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

// ════════════════════════════════════════════════════════════════════════════
// MARKET & COMMODITY CLEANING / DEDUPLICATION
// ════════════════════════════════════════════════════════════════════════════

const COMMODITY_TYPO_RULES = [
  [/\bCucumbar\b/gi, "Cucumber"],
  [/\bCorriander\b/gi, "Coriander"],
  [/\bCummin\b/gi, "Cumin"],
  [/\bPersimon\b/gi, "Persimmon"],
  [/\bRaddish\b/gi, "Radish"],
  [/\bColacasia\b/gi, "Colocasia"],
  [/\bBetal\b/gi, "Betel"],
  [/\bRidgeguard\b/gi, "Ridge Gourd"],
  [/\bSnakeguard\b/gi, "Snake Gourd"],
  [/\bAshgourd\b/gi, "Ash Gourd"],
  [/\bKnool\s+Khol\b/gi, "Knol Khol"],
  [/\bMoath\s+Dal\b/gi, "Moth Dal"],
  [/\bSoyabean\b/gi, "Soybean"],
  [/\bAnthorium\b/gi, "Anthurium"],
  [/\bJarbara\b/gi, "Gerbera"],
  [/\bLilly\b/gi, "Lily"],
  [/\bMashrooms\b/gi, "Mushrooms"],
  [/\bPegeon\s+Pea\b/gi, "Pigeon Pea"],
  [/\bSeetapal\b/gi, "Sitaphal"],
  [/\bDuster\s+Beans\b/gi, "Cluster Beans"],
  [/\bAmphophalus\b/gi, "Amorphophallus"],
  [/\bAmranthas\b/gi, "Amaranthus"],
  [/\bCinamon\b/gi, "Cinnamon"],
  [/\bKernnel\b/gi, "Kernel"],
];

const COMMODITY_ALIAS_GROUPS = {
  "Amaranthus Red": ["Amaranthus Red", "Amranthas Red"],
  "Amorphophallus": ["Amorphophallus", "Amphophalus"],
  "Anthurium": ["Anthurium", "Anthorium"],
  "Arhar (Tur/Red Gram) (Whole)": [
    "Arhar (Tur/Red Gram) (Whole)",
    "Arhar (Tur/Red Gram)(Whole)",
    "Arhar(Tur/Red Gram)(Whole)",
    "Red gram/Arhar/Tur(whole)",
    "Red Gram",
  ],
  "Arhar Dal (Tur Dal)": [
    "Arhar Dal (Tur Dal)",
    "Arhar Dal(Tur Dal)",
    "Red gram split/Arhar dal/Tur dal",
  ],
  "Ash Gourd": ["Ash Gourd", "Ashgourd"],
  "Betel Leaves": ["Betel Leaves", "Betal Leaves"],
  "Bitter Gourd": ["Bitter Gourd", "Bitter gourd"],
  "Bottle Gourd": ["Bottle Gourd", "Bottle gourd"],
  "Cardamom": ["Cardamom", "Cardamoms"],
  "Cashew Kernel": ["Cashew Kernel", "Cashew Kernnel"],
  "Cinnamon (Dalchini)": ["Cinnamon (Dalchini)", "Cinamon(Dalchini)", "Cinamon (Dalchini)"],
  "Cluster Beans": ["Cluster Beans", "Cluster beans", "Duster Beans"],
  "Colocasia": ["Colocasia", "Colacasia"],
  "Coriander Seed": ["Coriander Seed", "Corriander seed", "Corriander Seed"],
  "Cowpea (Lobia/Karamani)": ["Cowpea (Lobia/Karamani)", "Cowpea(Lobia/Karamani)"],
  "Cucumber (Kheera)": ["Cucumber (Kheera)", "Cucumbar(Kheera)", "Cucumbar (Kheera)"],
  "Cumin Seed (Jeera)": ["Cumin Seed (Jeera)", "Cummin Seed(Jeera)", "Cummin Seed (Jeera)"],
  "Elephant Yam (Suran)": ["Elephant Yam (Suran)", "Elephant Yam(Suran)/Amorphophallus"],
  "French Beans (Frasbean)": ["French Beans (Frasbean)", "French Beans(Frasbean)"],
  "Gerbera": ["Gerbera", "Jarbara"],
  "Green Avare (W)": ["Green Avare (W)", "Green Avare(W)"],
  "Knol Khol": ["Knol Khol", "Knool Khol"],
  "Lily": ["Lily", "Lilly"],
  "Moth Dal": ["Moth Dal", "Moath Dal"],
  "Mushrooms": ["Mushrooms", "Mashrooms", "Mushroom"],
  "Paddy (Dhan) (Basmati)": ["Paddy (Dhan) (Basmati)", "Paddy(Dhan)(Basmati)", "Paddy(Basmati)", "Paddy (Basmati)"],
  "Paddy (Dhan) (Common)": ["Paddy (Dhan) (Common)", "Paddy(Dhan)(Common)", "Paddy(Common)", "Paddy (Common)"],
  "Peas Cod": ["Peas Cod", "Peas cod", "Pea Pod/Pea Cod/हरी मटर"],
  "Persimmon (Japani Fal)": ["Persimmon (Japani Fal)", "Persimon(Japani Fal)", "Persimon (Japani Fal)"],
  "Pigeon Pea (Arhar Fali)": ["Pigeon Pea (Arhar Fali)", "Pegeon Pea (Arhar Fali)", "Pegeon Pea(Arhar Fali)"],
  "Radish": ["Radish", "Raddish"],
  "Ridge Gourd (Tori)": ["Ridge Gourd (Tori)", "Ridgeguard(Tori)", "Ridgeguard (Tori)"],
  "Rose (Loose)": ["Rose (Loose)", "Rose(Loose))", "Rose(Loose)"],
  "Sitaphal": ["Sitaphal", "Seetapal"],
  "Snake Gourd": ["Snake Gourd", "Snakeguard"],
  "Soybean": ["Soybean", "Soyabean"],
  "Sunflower": ["Sunflower", "Sunflower/Sunflower Seed", "Sunflower Seed"],
  "T.V. Cumbu": ["T.V. Cumbu", "T. V. Cumbu"],
};

// Preferred Data.gov.in raw commodity string when Agmarknet stores a legacy typo
const DATAGOV_COMMODITY_EXACT = {
  "Amaranthus Red": "Amranthas Red",
  "Amorphophallus": "Amphophalus",
  "Anthurium": "Anthorium",
  "Arhar (Tur/Red Gram) (Whole)": "Arhar (Tur/Red Gram)(Whole)",
  "Arhar Dal (Tur Dal)": "Arhar Dal(Tur Dal)",
  "Ash Gourd": "Ashgourd",
  "Betel Leaves": "Betal Leaves",
  "Cashew Kernel": "Cashew Kernnel",
  "Cinnamon (Dalchini)": "Cinamon(Dalchini)",
  "Colocasia": "Colacasia",
  "Coriander Seed": "Corriander seed",
  "Cucumber (Kheera)": "Cucumbar(Kheera)",
  "Cumin Seed (Jeera)": "Cummin Seed(Jeera)",
  "Gerbera": "Jarbara",
  "Knol Khol": "Knool Khol",
  "Lily": "Lilly",
  "Moth Dal": "Moath Dal",
  "Mushrooms": "Mashrooms",
  "Paddy (Dhan) (Basmati)": "Paddy(Dhan)(Basmati)",
  "Paddy (Dhan) (Common)": "Paddy(Dhan)(Common)",
  "Persimmon (Japani Fal)": "Persimon(Japani Fal)",
  "Pigeon Pea (Arhar Fali)": "Pegeon Pea (Arhar Fali)",
  "Radish": "Raddish",
  "Ridge Gourd (Tori)": "Ridgeguard(Tori)",
  "Rose (Loose)": "Rose(Loose))",
  "Sitaphal": "Seetapal",
  "Snake Gourd": "Snakeguard",
  "Soybean": "Soyabean",
  "T.V. Cumbu": "T.V. Cumbu",
};

const COMMODITY_KEY_TO_CANONICAL = new Map();
const COMMODITY_ALIASES_BY_CANONICAL = new Map();

for (const [canonCmd, aliases] of Object.entries(COMMODITY_ALIAS_GROUPS)) {
  const bucket = new Set([canonCmd, ...aliases]);
  COMMODITY_ALIASES_BY_CANONICAL.set(canonCmd, bucket);
  for (const a of bucket) {
    COMMODITY_KEY_TO_CANONICAL.set(normalizeKey(a), canonCmd);
  }
}

const toCommodityTitleCase = (value) => {
  const cleaned = cleanLabel(value);
  if (!cleaned) return "";
  // Title-case lower-start words (e.g. "Bitter gourd" -> "Bitter Gourd") without breaking F&V / hyphenated abbreviations
  return cleaned.replace(/(^|[\s(/,-])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
};

const canonicalizeCommodity = (rawCommodity) => {
  let formatted = toCommodityTitleCase(rawCommodity);
  if (!formatted) return "";
  for (const [re, replacement] of COMMODITY_TYPO_RULES) {
    formatted = formatted.replace(re, replacement);
  }
  formatted = cleanLabel(formatted);
  const k = normalizeKey(formatted);
  if (k && COMMODITY_KEY_TO_CANONICAL.has(k)) {
    return COMMODITY_KEY_TO_CANONICAL.get(k);
  }
  return formatted;
};

const getCommodityAliases = (rawCommodity) => {
  const canon = canonicalizeCommodity(rawCommodity);
  if (!canon) return [];
  const bucket = COMMODITY_ALIASES_BY_CANONICAL.get(canon);
  const aliases = bucket ? [...bucket] : [canon];
  const compactParen = canon.replace(/\s+\(/g, "(");
  if (compactParen !== canon && !aliases.includes(compactParen)) {
    aliases.push(compactParen);
  }
  const raw = String(rawCommodity || "").trim();
  if (raw && !aliases.includes(raw)) aliases.push(raw);
  return [...new Set(aliases.filter(Boolean))];
};

const getDataGovCommodityQueries = (rawCommodity) => {
  const canon = canonicalizeCommodity(rawCommodity);
  if (!canon) return [];
  const exact = DATAGOV_COMMODITY_EXACT[canon];
  const aliases = getCommodityAliases(canon);
  return [...new Set([exact, canon, ...aliases].filter(Boolean))];
};

const dedupeCommodities = (items = []) => {
  const byKey = new Map();
  for (const raw of items) {
    const canon = canonicalizeCommodity(raw);
    if (!canon) continue;
    const k = normalizeKey(canon);
    if (!k) continue;
    if (!byKey.has(k)) {
      byKey.set(k, canon);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

const dedupeCleanList = (items = []) => dedupeCommodities(items);

const SCOPED_MARKET_ALIASES = {
  "Tamil Nadu|Tiruvarur": {
    "Mannargudi": ["Mannargudi", "Mannarkudi"],
    "Mannargudi II (Uzhavar Sandhai)": [
      "Mannargudi II (Uzhavar Sandhai)",
      "Mannargudi Ii (Uzhavar Sandhai)",
    ],
  },
  "Tamil Nadu|Vellore": {
    "Katpadi (Uzhavar Sandhai)": [
      "Katpadi (Uzhavar Sandhai)",
      "Katpadi (Uzhavar Santhai)",
      "Katpadi(Uzhavar Santhai)",
    ],
  },
};

const MARKET_SCOPE_KEY_TO_CANONICAL = new Map();
const MARKET_SCOPE_ALIASES_BY_CANONICAL = new Map();

for (const [scopeKey, groups] of Object.entries(SCOPED_MARKET_ALIASES)) {
  const keyMap = new Map();
  const aliasMap = new Map();
  for (const [canonMkt, aliases] of Object.entries(groups)) {
    const bucket = new Set([canonMkt]);
    for (const a of aliases) {
      keyMap.set(normalizeKey(a), canonMkt);
      bucket.add(a);
    }
    aliasMap.set(canonMkt, bucket);
  }
  MARKET_SCOPE_KEY_TO_CANONICAL.set(scopeKey, keyMap);
  MARKET_SCOPE_ALIASES_BY_CANONICAL.set(scopeKey, aliasMap);
}

const isTelanganaFormerApDistrict = (rawDistrict) =>
  TELANGANA_FORMER_AP_DISTRICTS.has(normalizeKey(rawDistrict));

const IGNORED_SCOPED_MARKETS = {
  // Chhattisgarh Balrampur markets misfiled under Uttar Pradesh / Balrampur in Kaggle & seeded DB
  "Uttar Pradesh|Balrampur": new Set(["bariya", "kusmee", "kusmi", "rajpur", "ramanujganj"]),
};

const isIgnoredScopedMarket = (canonState, canonDist, rawMarket) => {
  const bucket = IGNORED_SCOPED_MARKETS[`${canonState}|${canonDist}`];
  if (!bucket) return false;
  return bucket.has(normalizeKey(rawMarket));
};

const isAliasOrParentDistrictPlaceholder = (adapter, canonState, canonDist, rawMarket) => {
  if (!adapter || !canonDist || !rawMarket) return false;
  const formatted = toCleanTitleCase(rawMarket);
  const mKey = normalizeKey(formatted);
  const mStrippedKey = normalizeKey(formatted.replace(/\s+apmc$/i, ""));
  if (!mKey) return false;

  const knownMarkets = adapter.getMarketsForDistrict?.(canonDist) || [];
  const resolvedInDist = adapter.canonicalizeMarket?.(canonDist, rawMarket);
  if (resolvedInDist && knownMarkets.some((m) => normalizeKey(m) === normalizeKey(resolvedInDist))) {
    return false;
  }

  const baseAliases = getDistrictAliases(canonState, canonDist);
  const parentAliases = adapter.getQueryDistrictsForMarket?.(canonDist, "", baseAliases) || baseAliases;
  for (const pAlias of parentAliases) {
    const pKey = normalizeKey(pAlias);
    if (!pKey || (pKey !== mKey && pKey !== mStrippedKey)) continue;
    const pCanon = canonicalizeDistrict(canonState, pAlias);
    if (adapter.isIgnoredMarket?.(formatted, pCanon) || adapter.isIgnoredMarket?.(pAlias, pCanon)) {
      return true;
    }
  }
  return false;
};

const canonicalizeMarket = (rawState, rawDistrict, rawMarket) => {
  const formatted = toCleanTitleCase(rawMarket);
  if (!formatted) return "";
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  if (isIgnoredScopedMarket(canonState, canonDist, rawMarket)) return "";
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  if (adapter) {
    if (adapter.isIgnoredMarket(formatted, canonDist)) return "";
    if (isAliasOrParentDistrictPlaceholder(adapter, canonState, canonDist, rawMarket)) return "";
    return adapter.canonicalizeMarket(canonDist, rawMarket);
  }
  const scopeKey = `${canonState}|${canonDist}`;
  const keyMap = MARKET_SCOPE_KEY_TO_CANONICAL.get(scopeKey);
  const k = normalizeKey(formatted);
  if (keyMap && keyMap.has(k)) {
    return keyMap.get(k);
  }
  return formatted;
};

const getMarketAliases = (rawState, rawDistrict, rawMarket) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  if (adapter) {
    return adapter.getMarketAliases(canonDist, rawMarket);
  }
  const canonMkt = canonicalizeMarket(canonState, canonDist, rawMarket);
  if (!canonMkt) return [];
  const scopeKey = `${canonState}|${canonDist}`;
  const bucket = MARKET_SCOPE_ALIASES_BY_CANONICAL.get(scopeKey)?.get(canonMkt);
  const aliases = bucket ? [...bucket] : [canonMkt];
  const rawCleaned = String(rawMarket || "").trim();
  if (rawCleaned && !aliases.includes(rawCleaned)) {
    aliases.push(rawCleaned);
  }
  if (/Sandhai/i.test(canonMkt)) {
    aliases.push(canonMkt.replace(/Sandhai/gi, "Santhai"));
  }
  return [...new Set(aliases.filter(Boolean))];
};

const dedupeMarkets = (rawState, rawDistrict, items = []) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  const byKey = new Map();
  for (const raw of items) {
    if (adapter && canonDist && !adapter.belongsToDistrict(canonDist, raw)) {
      continue;
    }
    const canon = canonicalizeMarket(canonState, canonDist, raw);
    if (!canon) continue;
    const k = normalizeKey(canon);
    if (!k) continue;
    if (!byKey.has(k)) {
      byKey.set(k, canon);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};

const resolveStateOwnerDistrict = (rawState, rawDistrict, rawMarket) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  return adapter ? adapter.resolveOwnerDistrict(canonDist, rawMarket) : canonDist;
};

const belongsToStateDistrict = (rawState, rawDistrict, rawMarket) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  if (canonDist && isIgnoredScopedMarket(canonState, canonDist, rawMarket)) return false;
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  if (!adapter) return true;
  if (isAliasOrParentDistrictPlaceholder(adapter, canonState, canonDist, rawMarket)) return false;
  return adapter.belongsToDistrict(canonDist, rawMarket);
};

const getDistrictAliasesForMarket = (rawState, rawDistrict, rawMarket = "") => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const baseAliases = getDistrictAliases(canonState, canonDist);
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  return adapter ? adapter.getQueryDistrictsForMarket(canonDist, rawMarket, baseAliases) : baseAliases;
};

const getDataGovDistrictQueries = (rawState, rawDistrict, rawMarket = "") => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const canonMkt = rawMarket ? canonicalizeMarket(canonState, canonDist, rawMarket) : "";
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  return adapter ? adapter.getDataGovDistricts(canonDist, canonMkt) : [canonDist || rawDistrict].filter(Boolean);
};

const getDataGovMarketQuery = (rawState, rawDistrict, rawMarket) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const canonMkt = canonicalizeMarket(canonState, canonDist, rawMarket);
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  return adapter ? adapter.getDataGovMarket(canonDist, canonMkt) : canonMkt || rawMarket;
};

const getCatalogExtraMarkets = (rawState, rawDistrict) => {
  const canonState = canonicalizeState(rawState);
  const canonDist = canonicalizeDistrict(canonState, rawDistrict);
  const adapter = STATE_CATALOG_ADAPTERS[canonState];
  return adapter ? adapter.getMarketsForDistrict(canonDist) : [];
};

// ════════════════════════════════════════════════════════════════════════════
// KAGGLE CATALOG LOOKUP WITH STATE/DISTRICT ALIAS SUPPORT
// ════════════════════════════════════════════════════════════════════════════

const findKeyCI = (obj, candidates = []) => {
  if (!obj) return null;
  const entries = Object.keys(obj);
  for (const candidate of candidates) {
    const targetKey = normalizeKey(candidate);
    const match = entries.find((k) => normalizeKey(k) === targetKey);
    if (match) return obj[match];
  }
  return null;
};

const getKaggleDistrictBucketsForState = (catalogObj, rawState) => {
  if (!catalogObj) return [];
  const canonState = canonicalizeState(rawState);
  const aliases = getStateAliases(canonState);
  const buckets = [];
  for (const key of Object.keys(catalogObj)) {
    const kNorm = normalizeKey(key);
    if (aliases.some((a) => normalizeKey(a) === kNorm)) {
      buckets.push(catalogObj[key]);
    }
  }
  return buckets;
};

const kaggleStatesClean = (catalogObj) => {
  return dedupeStates(Object.keys(catalogObj || {}));
};

const kaggleDistrictsClean = (catalogObj, rawState) => {
  if (isExcludedState(rawState)) return [];
  const buckets = getKaggleDistrictBucketsForState(catalogObj, rawState);
  const rawDistricts = [];
  for (const b of buckets) {
    rawDistricts.push(...Object.keys(b));
  }
  // Also include former AP Telangana districts stored under historical AP data
  const canonState = canonicalizeState(rawState);
  if (canonState === "Telangana") {
    const apBucket = findKeyCI(catalogObj, ["Andhra Pradesh"]);
    if (apBucket) {
      for (const distName of Object.keys(apBucket)) {
        if (TELANGANA_FORMER_AP_DISTRICTS.has(normalizeKey(distName))) {
          rawDistricts.push(distName);
        }
      }
    }
  }
  return dedupeDistricts(canonState, rawDistricts);
};

const resolveKaggleDistrictObjs = (catalogObj, rawState, rawDistrict, useLegacyParents = false) => {
  const canonState = canonicalizeState(rawState);
  const distAliases = useLegacyParents
    ? getDistrictAliasesForMarket(canonState, rawDistrict, "")
    : getDistrictAliases(canonState, rawDistrict);
  const stateBuckets = [...getKaggleDistrictBucketsForState(catalogObj, canonState)];

  if (canonState === "Telangana") {
    const apBucket = findKeyCI(catalogObj, ["Andhra Pradesh"]);
    if (apBucket) stateBuckets.push(apBucket);
  }

  const results = [];
  for (const sb of stateBuckets) {
    for (const dKey of Object.keys(sb)) {
      if (distAliases.some((a) => normalizeKey(a) === normalizeKey(dKey))) {
        results.push(sb[dKey]);
      }
    }
  }
  return results;
};

const kaggleMarketsClean = (catalogObj, rawState, rawDistrict) => {
  if (isExcludedState(rawState)) return [];
  const distObjs = resolveKaggleDistrictObjs(
    catalogObj,
    rawState,
    rawDistrict,
    Boolean(STATE_CATALOG_ADAPTERS[canonicalizeState(rawState)])
  );
  const rawMarkets = [];
  for (const dObj of distObjs) {
    rawMarkets.push(...Object.keys(dObj));
  }
  return dedupeMarkets(rawState, rawDistrict, rawMarkets);
};

const kaggleCommoditiesClean = (catalogObj, rawState, rawDistrict, rawMarket) => {
  if (isExcludedState(rawState)) return [];
  const distObjs = resolveKaggleDistrictObjs(
    catalogObj,
    rawState,
    rawDistrict,
    Boolean(STATE_CATALOG_ADAPTERS[canonicalizeState(rawState)])
  );
  const targetKeys = new Set(
    getMarketAliases(rawState, rawDistrict, rawMarket).map((m) => normalizeKey(m))
  );
  const rawCommodities = [];
  for (const dObj of distObjs) {
    for (const mKey of Object.keys(dObj)) {
      if (targetKeys.has(normalizeKey(mKey))) {
        rawCommodities.push(...(dObj[mKey] || []));
      }
    }
  }
  return dedupeCleanList(rawCommodities);
};

module.exports = {
  cleanLabel,
  normalizeKey,
  toCleanTitleCase,
  buildFlexibleRegex,
  buildRegexListFilter,
  EXCLUDED_STATE_REGEXES,
  isExcludedState,
  isTelanganaFormerApDistrict,
  canonicalizeState,
  getStateAliases,
  dedupeStates,
  canonicalizeDistrict,
  getDistrictAliases,
  getDistrictAliasesForMarket,
  dedupeDistricts,
  canonicalizeMarket,
  getMarketAliases,
  dedupeMarkets,
  resolveStateOwnerDistrict,
  belongsToStateDistrict,
  canonicalizeCommodity,
  getCommodityAliases,
  getDataGovCommodityQueries,
  dedupeCommodities,
  getDataGovStateQueries,
  getDataGovDistrictQueries,
  getDataGovMarketQuery,
  getCatalogExtraMarkets,
  dedupeCleanList,
  kaggleStatesClean,
  kaggleDistrictsClean,
  kaggleMarketsClean,
  kaggleCommoditiesClean,
};
