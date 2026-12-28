const MandiCatalog = require(
  "../models/MandiCatalog"
);
const {
  cleanLabel,
  isExcludedState,
  canonicalizeState,
  canonicalizeDistrict,
  canonicalizeMarket,
  getStateAliases,
  getDistrictAliases,
  getMarketAliases,
  buildRegexListFilter,
  dedupeStates,
  dedupeDistricts,
  dedupeMarkets,
  dedupeCleanList,
} = require("../utils/catalogNormalizer");


// ==========================================
// NORMALIZE TEXT
// ==========================================

const cleanValue = (value) => cleanLabel(value);


// ==========================================
// SYNC GOVERNMENT RECORDS TO MONGODB
// ==========================================

const syncCatalogRecords = async (
  records = []
) => {
  if (
    !Array.isArray(records) ||
    records.length === 0
  ) {
    return {
      received: 0,
      valid: 0,
      insertedOrUpdated: 0,
      skipped: 0,
    };
  }

  let valid = 0;
  let skipped = 0;

  const operations = [];

  for (const record of records) {
    const state = canonicalizeState(
      record.State || record.state
    );

    const district = canonicalizeDistrict(
      state,
      record.District || record.district
    );

    const market = canonicalizeMarket(
      state,
      district,
      record.Market || record.market
    );

    const commodity = cleanValue(
      record.Commodity || record.commodity
    );

    if (
      !state ||
      isExcludedState(state) ||
      !district ||
      !market ||
      !commodity
    ) {
      skipped++;
      continue;
    }

    valid++;

    operations.push({
      updateOne: {
        filter: {
          state,
          district,
          market,
          commodity,
        },

        update: {
          $set: {
            source: "data.gov.in",
            lastSeenAt: new Date(),
          },

          $setOnInsert: {
            state,
            district,
            market,
            commodity,
          },
        },

        upsert: true,
      },
    });
  }

  if (operations.length === 0) {
    return {
      received: records.length,
      valid,
      insertedOrUpdated: 0,
      skipped,
    };
  }

  const result =
    await MandiCatalog.bulkWrite(
      operations,
      {
        ordered: false,
      }
    );

  const inserted =
    result.upsertedCount || 0;

  const modified =
    result.modifiedCount || 0;

  console.log(
    `Mandi catalog sync: received=${records.length}, valid=${valid}, inserted=${inserted}, updated=${modified}`
  );

  return {
    received: records.length,
    valid,
    inserted,
    updated: modified,

    insertedOrUpdated:
      inserted + modified,

    skipped,
  };
};


// ==========================================
// GET STATES FROM LOCAL CATALOG
// ==========================================

const getLocalStates = async () => {
  const states =
    await MandiCatalog.distinct(
      "state"
    );

  return dedupeStates(states);
};


// ==========================================
// GET DISTRICTS
// ==========================================

const getLocalDistricts = async (
  state
) => {
  if (isExcludedState(state)) return [];
  const stateFilter =
    buildRegexListFilter(
      getStateAliases(state)
    ) || state;

  const districts =
    await MandiCatalog.distinct(
      "district",
      {
        state: stateFilter,
      }
    );

  return dedupeDistricts(
    state,
    districts
  );
};


// ==========================================
// GET MARKETS
// ==========================================

const getLocalMarkets = async (
  state,
  district
) => {
  if (isExcludedState(state)) return [];
  const stateFilter =
    buildRegexListFilter(
      getStateAliases(state)
    ) || state;
  const districtFilter =
    buildRegexListFilter(
      getDistrictAliases(state, district)
    ) || district;

  const markets =
    await MandiCatalog.distinct(
      "market",
      {
        state: stateFilter,
        district: districtFilter,
      }
    );

  return dedupeMarkets(state, district, markets);
};


// ==========================================
// GET COMMODITIES
// ==========================================

const getLocalCommodities = async (
  state,
  district,
  market
) => {
  if (isExcludedState(state)) return [];
  const stateFilter =
    buildRegexListFilter(
      getStateAliases(state)
    ) || state;
  const districtFilter =
    buildRegexListFilter(
      getDistrictAliases(state, district)
    ) || district;
  const marketFilter =
    buildRegexListFilter(
      getMarketAliases(state, district, market)
    ) || market;

  const commodities =
    await MandiCatalog.distinct(
      "commodity",
      {
        state: stateFilter,
        district: districtFilter,
        market: marketFilter,
      }
    );

  return dedupeCleanList(commodities);
};


module.exports = {
  syncCatalogRecords,

  getLocalStates,
  getLocalDistricts,
  getLocalMarkets,
  getLocalCommodities,
};