

const {
  getHybridDistricts,
  getHybridMarkets,
  getHybridCommodities,
} = require(
  "../services/mandiCatalogService"
);

const {
  getLocalStates,
} = require(
  "../services/mandiCatalogSyncService"
);

const {
  ALL_INDIA_STATES,
  POPULAR_DISTRICTS,
} = require("../utils/indiaData");

const KAGGLE_CATALOG = require("../utils/kaggleCatalog.json");
const {
  EXCLUDED_STATE_REGEXES,
  isExcludedState,
  isTelanganaFormerApDistrict,
  canonicalizeState,
  canonicalizeDistrict,
  canonicalizeMarket,
  canonicalizeCommodity,
  resolveStateOwnerDistrict,
  belongsToStateDistrict,
  getStateAliases,
  getDistrictAliasesForMarket,
  getMarketAliases,
  getDataGovDistrictQueries,
  getCatalogExtraMarkets,
  buildRegexListFilter,
  dedupeStates,
  dedupeDistricts,
  dedupeMarkets,
  dedupeCommodities,
  kaggleStatesClean,
  kaggleDistrictsClean,
  kaggleMarketsClean,
  kaggleCommoditiesClean,
} = require("../utils/catalogNormalizer");

const {
  TELANGANA_FORMER_AP_DISTRICTS,
} = require("../utils/apMandiCatalog");

const EXCLUDED_TELANGANA_REGEXES = [...TELANGANA_FORMER_AP_DISTRICTS].map(
  (k) => new RegExp(`^\\s*${k.split("").join("\\s*")}\\s*$`, "i")
);
// Compact exact regexes for common spaced forms too
const buildApTelanganaExcludeRegexes = () => [
  ...new Set([
    ...EXCLUDED_TELANGANA_REGEXES,
    /^\s*han[au]makonda\s*$/i,
    /^\s*ranga\s*reddy\s*$/i,
    /^\s*mahabub\s*nagar\s*$/i,
    /^\s*mahbub\s*nagar\s*$/i,
    /^\s*bhadradri\s*kothagudem\s*$/i,
    /^\s*jayashankar\s*bhupalapally\s*$/i,
    /^\s*jayashankar\s*bhupalpally\s*$/i,
    /^\s*jogulamba\s*gadwal\s*$/i,
    /^\s*k[ou]m[au]ram\s*bheem\s*asifabad\s*$/i,
    /^\s*medchal[\s-]*malkajgiri\s*$/i,
    /^\s*rajanna\s*sir[iu]?cilla\s*$/i,
    /^\s*warangal\s*(rural|urban)?\s*$/i,
    /^\s*yadadri\s*bhuvanagiri\s*$/i,
  ]),
];

// Include pre-2014 Andhra Pradesh MarketPrice rows belonging to Telangana districts
const buildMarketPriceScopeQuery = (rawState, districtFilter = null, extraFields = {}) => {
  const canonState = canonicalizeState(rawState);
  const stateFilter = buildRegexListFilter(getStateAliases(canonState)) || canonState;
  if (canonState !== "Telangana") {
    const q = { state: stateFilter, ...extraFields };
    if (districtFilter) q.district = districtFilter;
    return q;
  }
  const tgDistRegexes = buildApTelanganaExcludeRegexes();
  const apLegacies = districtFilter
    ? {
        $and: [
          { state: /^andhra\s*pradesh$/i },
          { district: districtFilter },
          { district: { $in: tgDistRegexes } },
        ],
      }
    : {
        state: /^andhra\s*pradesh$/i,
        district: { $in: tgDistRegexes },
      };
  const tgOwn = { state: stateFilter };
  if (districtFilter) tgOwn.district = districtFilter;
  return { $or: [tgOwn, apLegacies], ...extraFields };
};

const kaggleStates = () => kaggleStatesClean(KAGGLE_CATALOG);
const kaggleDistricts = (state) => kaggleDistrictsClean(KAGGLE_CATALOG, state);
const kaggleMarkets = (state, district) => kaggleMarketsClean(KAGGLE_CATALOG, state, district);
const kaggleCommodities = (state, district, market) => kaggleCommoditiesClean(KAGGLE_CATALOG, state, district, market);

const {
  generateDynamicPrediction,
} = require(
  "../services/dynamicPredictionService"
);

const {
  execFile,
} = require("child_process");

const path = require("path");

const MarketPrice = require(
  "../models/MarketPrice"
);

const {
  fetchHistoricalPrices,
} = require(
  "../services/historicalMandiService"
);

const {
  getLiveMandiPrices,
} = require(
  "../services/mandiService"
);


// ==========================================
// LIVE MANDI PRICES
// GET /api/prices/live
// ==========================================

const getLivePrices = async (
  req,
  res
) => {
  try {
    const {
      state = "Karnataka",
      commodity,
      district,
      market,
    } = req.query;

    if (!commodity) {
      return res.status(400).json({
        success: false,
        message:
          "Commodity is required",
      });
    }

    const canonReqState = canonicalizeState(state);
    if (isExcludedState(canonReqState)) {
      return res.status(200).json({
        success: true,
        count: 0,
        state: canonReqState,
        district,
        commodity: canonicalizeCommodity(commodity) || commodity,
        prices: [],
        highest: [],
        lowest: [],
      });
    }

    const records =
      await getLiveMandiPrices({
        state: canonReqState,
        commodity: canonicalizeCommodity(commodity) || commodity,
        district,
        market,
      });

    const prices = records
      .map((record) => {
        let cState = canonicalizeState(record.state || canonReqState);
        if (!cState || isExcludedState(cState)) return null;
        const rawDist = record.district || district || "";
        let cDistrict = canonicalizeDistrict(cState, rawDist);
        if (cState === "Andhra Pradesh" && isTelanganaFormerApDistrict(cDistrict)) {
          cState = "Telangana";
        }
        const rawMkt = record.market || market || "";
        cDistrict = resolveStateOwnerDistrict(cState, cDistrict, rawMkt);
        let cMarket = "";
        if (rawMkt) {
          cMarket = canonicalizeMarket(cState, cDistrict, rawMkt);
          if (!cMarket) return null;
        }
        const cCommodity = canonicalizeCommodity(record.commodity || commodity) || record.commodity || commodity;
        return {
          state: cState,
          district: cDistrict,
          market: cMarket,
          commodity: cCommodity,
          variety: record.variety || "",
          grade: record.grade || "",
          arrivalDate: record.arrival_date,
          minPrice: Number(record.min_price || 0),
          maxPrice: Number(record.max_price || 0),
          modalPrice: Number(record.modal_price || 0),
          unit: "quintal",
        };
      })
      .filter(Boolean);

    // Deduplicate by commodity+variety+market, keep highest/lowest price
    const grouped = {};
    prices.forEach((item) => {
      const key = `${item.commodity}-${item.variety}-${item.market}`;
      if (!grouped[key]) {
        grouped[key] = { ...item };
      } else {
        grouped[key].maxPrice = Math.max(grouped[key].maxPrice, item.maxPrice);
        grouped[key].minPrice = Math.min(grouped[key].minPrice, item.minPrice);
      }
    });

    const deduped = Object.values(grouped);
    const highest = [...deduped].sort((a, b) => b.maxPrice - a.maxPrice).slice(0, 10);
    const lowest  = [...deduped].sort((a, b) => a.minPrice - b.minPrice).slice(0, 10);

    return res.status(200).json({
      success: true,
      count: prices.length,
      state: canonReqState,
      district: district ? canonicalizeDistrict(canonReqState, district) : district,
      commodity: canonicalizeCommodity(commodity) || commodity,
      prices,
      highest,
      lowest,
    });


  } catch (error) {
    console.error("Live mandi price error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve live mandi prices",
    });
  }
};


// ==========================================
// SYNC HISTORICAL MANDI PRICES
// POST /api/prices/history/sync
// ==========================================

const syncHistoricalPrices = async (
  req,
  res
) => {
  try {
    const {
      state,
      district,
      commodity,
      market,
    } = req.body;

    if (
      !state ||
      !district ||
      !commodity ||
      !market
    ) {
      return res.status(400).json({
        success: false,
        message:
          "State, district, commodity and market are required",
      });
    }

    const result =
      await fetchHistoricalPrices({
        state,
        district,
        commodity,
        market,
        limit: 1000,
      });

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (
      const record of
      result.records
    ) {
      try {
        // Government API date:
        // DD/MM/YYYY

        const dateParts =
          record.Arrival_Date?.split(
            "/"
          );

        if (
          !dateParts ||
          dateParts.length !== 3
        ) {
          skipped++;
          continue;
        }

        const [
          day,
          month,
          year,
        ] = dateParts;

        const arrivalDate =
          new Date(
            Date.UTC(
              Number(year),
              Number(month) - 1,
              Number(day)
            )
          );

        const minPrice =
          Number(
            record.Min_Price
          );

        const maxPrice =
          Number(
            record.Max_Price
          );

        const modalPrice =
          Number(
            record.Modal_Price
          );

        if (
          Number.isNaN(
            minPrice
          ) ||
          Number.isNaN(
            maxPrice
          ) ||
          Number.isNaN(
            modalPrice
          ) ||
          Number.isNaN(
            arrivalDate.getTime()
          )
        ) {
          skipped++;
          continue;
        }

        const filter = {
          state:
            record.State,

          district:
            record.District,

          market:
            record.Market,

          commodity:
            record.Commodity,

          variety:
            record.Variety ||
            "",

          arrivalDate,
        };

        const existing =
          await MarketPrice.findOne(
            filter
          );

        if (existing) {
          existing.grade =
            record.Grade || "";

          existing.minPrice =
            minPrice;

          existing.maxPrice =
            maxPrice;

          existing.modalPrice =
            modalPrice;

          existing.source =
            "data.gov.in";

          await existing.save();

          updated++;

        } else {
          await MarketPrice.create({
            ...filter,

            grade:
              record.Grade ||
              "",

            minPrice,
            maxPrice,
            modalPrice,

            unit:
              "quintal",

            source:
              "data.gov.in",
          });

          inserted++;
        }

      } catch (
        recordError
      ) {
        console.error(
          "Historical record error:",
          recordError.message
        );

        skipped++;
      }
    }

    return res.status(200).json({
      success: true,

      message:
        "Historical mandi prices synced successfully",

      sourceRecords:
        result.records.length,

      inserted,
      updated,
      skipped,
    });

  } catch (error) {
    console.error(
      "Historical sync error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to sync historical mandi prices",
    });
  }
};


// ==========================================
// GET HISTORICAL MARKET PRICES
// GET /api/prices/history
// ==========================================

const getHistoricalPrices = async (
  req,
  res
) => {
  try {
    const {
      state,
      district,
      commodity,
      market,
    } = req.query;

    if (
      !state ||
      !district ||
      !commodity ||
      !market
    ) {
      return res.status(400).json({
        success: false,
        message:
          "State, district, commodity and market are required",
      });
    }

    const prices =
      await MarketPrice.find({
        state,
        district,
        commodity,
        market,
      })
        .sort({
          arrivalDate: 1,
        })
        .select(
          "state district market commodity variety grade arrivalDate minPrice maxPrice modalPrice unit"
        )
        .lean();

    return res.status(200).json({
      success: true,

      count:
        prices.length,

      filters: {
        state,
        district,
        commodity,
        market,
      },

      prices,
    });

  } catch (error) {
    console.error(
      "Get historical prices error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to retrieve historical prices",
    });
  }
};


// ==========================================
// ML PRICE PREDICTION
// GET /api/prices/predict
// ==========================================

const getPricePrediction = async (
  req,
  res
) => {
  try {
    // ML_DIR=/app/ml in Docker; fallback resolves to <repo-root>/ml in local dev
    const mlDir =
      process.env.ML_DIR ||
      path.resolve(__dirname, "../../ml");

    const projectRoot = path.resolve(mlDir, "..");

    const scriptPath =
      path.join(
        mlDir,
        "predict_price.py"
      );

    execFile(
      "python",
      [scriptPath],
      {
        cwd: projectRoot,
        timeout: 30000,
      },

      (
        error,
        stdout,
        stderr
      ) => {
        if (error) {
          console.error(
            "Price prediction Python error:",
            error
          );

          console.error(
            "Python stderr:",
            stderr
          );

          return res
            .status(500)
            .json({
              success:
                false,

              message:
                "Unable to generate price prediction",
            });
        }

        try {
          const prediction =
            JSON.parse(
              stdout
            );

          return res
            .status(200)
            .json({
              ...prediction,

              model: {
                algorithm:
                  "Random Forest Regressor",

                mae: 67.41,
                rmse: 99.47,
                r2: 0.9101,
              },
            });

        } catch (
          parseError
        ) {
          console.error(
            "Prediction JSON parse error:",
            parseError
          );

          console.error(
            "Python output:",
            stdout
          );

          return res
            .status(500)
            .json({
              success:
                false,

              message:
                "Invalid response from prediction model",
            });
        }
      }
    );

  } catch (error) {
    console.error(
      "Price prediction error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to generate price prediction",
    });
  }
};


// ==========================================
// DYNAMIC ML PRICE PREDICTION
// GET /api/prices/predict-dynamic
// ==========================================

const getDynamicPricePrediction =
  async (
    req,
    res
  ) => {
    try {
      const {
        state,
        district,
        market,
        commodity,
        days = 7,
      } = req.query;

      if (
        !state ||
        !district ||
        !market ||
        !commodity
      ) {
        return res
          .status(400)
          .json({
            success:
              false,

            message:
              "State, district, market and commodity are required",
          });
      }

      const forecastDays =
        Number(days);

      if (
        !Number.isInteger(
          forecastDays
        ) ||
        forecastDays < 1 ||
        forecastDays > 30
      ) {
        return res
          .status(400)
          .json({
            success:
              false,

            message:
              "Prediction days must be between 1 and 30",
          });
      }

      const result =
        await generateDynamicPrediction(
          {
            state,
            district,
            market,
            commodity,

            days:
              forecastDays,
          }
        );

      if (!result.success) {
        if (
          result.reason ===
          "INSUFFICIENT_DATA"
        ) {
          return res
            .status(422)
            .json(
              result
            );
        }

        return res
          .status(400)
          .json(
            result
          );
      }

      return res
        .status(200)
        .json(
          result
        );

    } catch (error) {
      console.error(
        "Dynamic prediction controller error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to generate dynamic price prediction",
        });
    }
  };


// ==========================================
// OLD PRICE OPTIONS
// These continue using MarketPrice MongoDB
// ==========================================


// ==========================================
// GET AVAILABLE STATES
// GET /api/prices/options/states
// ==========================================

const getPriceStates = async (
  req,
  res
) => {
  try {
    const states =
      await MarketPrice.distinct(
        "state"
      );

    const cleanedStates =
      dedupeStates(states);

    return res
      .status(200)
      .json({
        success: true,

        count:
          cleanedStates.length,

        states:
          cleanedStates,
      });

  } catch (error) {
    console.error(
      "Get price states error:",
      error
    );

    return res
      .status(500)
      .json({
        success: false,

        message:
          "Unable to retrieve states",
      });
  }
};


// ==========================================
// GET DISTRICTS BY STATE
// GET /api/prices/options/districts
// ==========================================

const getPriceDistricts =
  async (
    req,
    res
  ) => {
    try {
      const {
        state,
      } = req.query;

      if (!state) {
        return res
          .status(400)
          .json({
            success:
              false,

            message:
              "State is required",
          });
      }

      const districts =
        isExcludedState(state)
          ? []
          : await MarketPrice.distinct(
              "district",
              buildMarketPriceScopeQuery(state)
            );

    const cleanedDistricts =
      isExcludedState(state)
        ? []
        : dedupeDistricts(
            state,
            districts
          );

      return res
        .status(200)
        .json({
          success: true,

          state,

          count:
            cleanedDistricts.length,

          districts:
            cleanedDistricts,
        });

    } catch (error) {
      console.error(
        "Get price districts error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to retrieve districts",
        });
    }
  };


// ==========================================
// GET MARKETS BY STATE + DISTRICT
// GET /api/prices/options/markets
// ==========================================

const getPriceMarkets =
  async (
    req,
    res
  ) => {
    try {
      const {
        state,
        district,
      } = req.query;

      if (
        !state ||
        !district
      ) {
        return res
          .status(400)
          .json({
            success:
              false,

            message:
              "State and district are required",
          });
      }

      const districtFilter =
        buildRegexListFilter(
          getDistrictAliasesForMarket(state, district, "")
        ) || district;

      const markets =
        isExcludedState(state)
          ? []
          : await MarketPrice.distinct(
              "market",
              buildMarketPriceScopeQuery(state, districtFilter)
            );

      const cleanedMarkets =
        isExcludedState(state)
          ? []
          : dedupeMarkets(state, district, markets);

      return res
        .status(200)
        .json({
          success: true,

          state,
          district,

          count:
            cleanedMarkets.length,

          markets:
            cleanedMarkets,
        });

    } catch (error) {
      console.error(
        "Get price markets error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to retrieve markets",
        });
    }
  };


// ==========================================
// GET COMMODITIES BY MARKET
// GET /api/prices/options/commodities
// ==========================================

const getPriceCommodities =
  async (
    req,
    res
  ) => {
    try {
      const {
        state,
        district,
        market,
      } = req.query;

      if (
        !state ||
        !district ||
        !market
      ) {
        return res
          .status(400)
          .json({
            success:
              false,

            message:
              "State, district and market are required",
          });
      }

      const districtFilter =
        buildRegexListFilter(
          getDistrictAliasesForMarket(state, district, market)
        ) || district;
      const marketFilter =
        buildRegexListFilter(
          getMarketAliases(state, district, market)
        ) || market;

      const commodities =
        isExcludedState(state)
          ? []
          : await MarketPrice.distinct(
              "commodity",
              buildMarketPriceScopeQuery(state, districtFilter, { market: marketFilter })
            );

      const cleanedCommodities =
        isExcludedState(state)
          ? []
          : dedupeCommodities(commodities);

      return res
        .status(200)
        .json({
          success: true,

          state,
          district,
          market,

          count:
            cleanedCommodities.length,

          commodities:
            cleanedCommodities,
        });

    } catch (error) {
      console.error(
        "Get price commodities error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to retrieve commodities",
        });
    }
  };


// ==========================================
// MANDI CATALOG - STATES
// MongoDB only
// GET /api/prices/catalog/states
// ==========================================

const getCatalogStates = async (req, res) => {
  try {
    const localStates = await getLocalStates();
    const allStates = dedupeStates([...localStates, ...ALL_INDIA_STATES, ...kaggleStates()]);

    return res.status(200).json({
      success: true,
      source: "mongodb+allindia+kaggle",
      count: allStates.length,
      states: allStates,
    });
  } catch (error) {
    console.error("Catalog states error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve states.",
    });
  }
};


// ==========================================
// MANDI CATALOG - DISTRICTS
// MongoDB first -> Government fallback
// GET /api/prices/catalog/districts
// ==========================================

const getCatalogDistricts = async (req, res) => {
  try {
    const { state } = req.query;

    if (!state) {
      return res.status(400).json({
        success: false,
        message: "State is required",
      });
    }

    const canonState = canonicalizeState(state);
    if (isExcludedState(canonState)) {
      return res.status(200).json({
        success: true,
        state: canonState,
        count: 0,
        districts: [],
      });
    }

    let districts = [];
    try {
      const result = await getHybridDistricts(canonState);
      districts = result.districts || [];
    } catch (e) {
      console.log(`Hybrid districts check failed for ${canonState}, using defaults`);
    }

    const popular = POPULAR_DISTRICTS[canonState] || [];
    const fromKaggle = kaggleDistricts(canonState);
    const combinedDistricts = dedupeDistricts(canonState, [...districts, ...popular, ...fromKaggle]);

    return res.status(200).json({
      success: true,
      state: canonState,
      count: combinedDistricts.length,
      districts: combinedDistricts,
    });

  } catch (error) {
    console.error("Catalog districts error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve districts.",
    });
  }
};


// ==========================================
// MANDI CATALOG - MARKETS
// MongoDB first -> Government fallback
// GET /api/prices/catalog/markets
// ==========================================

const getCatalogMarkets = async (req, res) => {
  try {
    const { state, district } = req.query;

    if (!state || !district) {
      return res.status(400).json({ success: false, message: "State and district are required" });
    }

    const canonState = canonicalizeState(state);
    if (isExcludedState(canonState)) {
      return res.status(200).json({
        success: true,
        state: canonState,
        district,
        count: 0,
        markets: [],
      });
    }
    const canonDistrict = canonicalizeDistrict(canonState, district);

    let markets = [];
    try {
      const result = await getHybridMarkets(canonState, canonDistrict);
      markets = result.markets || [];
    } catch (e) {
      console.log(`Hybrid markets failed for ${canonState}/${canonDistrict}`);
    }

    // Fallback: Kaggle CSV catalog + canonical AP district markets
    const fromKaggle = kaggleMarkets(canonState, canonDistrict);
    const extraMarkets = getCatalogExtraMarkets(canonState, canonDistrict);
    const combined = dedupeMarkets(canonState, canonDistrict, [...markets, ...fromKaggle, ...extraMarkets]);

    return res.status(200).json({
      success: true,
      source: combined.length > markets.length ? "mongodb+kaggle" : "mongodb",
      state: canonState,
      district: canonDistrict,
      count: combined.length,
      markets: combined,
    });

  } catch (error) {
    console.error("Catalog markets error:", error);
    return res.status(500).json({ success: false, message: "Unable to retrieve markets." });
  }
};


// ==========================================
// MANDI CATALOG - COMMODITIES
// MongoDB first -> Government fallback
// GET /api/prices/catalog/commodities
// ==========================================

const getCatalogCommodities = async (req, res) => {
  try {
    const { state, district, market } = req.query;

    if (!state || !district || !market) {
      return res.status(400).json({ success: false, message: "State, district and market are required" });
    }

    const canonState = canonicalizeState(state);
    if (isExcludedState(canonState)) {
      return res.status(200).json({
        success: true,
        state: canonState,
        district,
        market,
        count: 0,
        commodities: [],
      });
    }
    const canonDistrict = canonicalizeDistrict(canonState, district);
    const canonMarket = canonicalizeMarket(canonState, canonDistrict, market);

    let commodities = [];
    try {
      const result = await getHybridCommodities(canonState, canonDistrict, canonMarket);
      commodities = result.commodities || [];
    } catch (e) {
      console.log(`Hybrid commodities failed for ${canonState}/${canonDistrict}/${canonMarket}`);
    }

    // Fallback: Kaggle CSV catalog
    const fromKaggle = kaggleCommodities(canonState, canonDistrict, canonMarket);
    const combined = dedupeCommodities([...commodities, ...fromKaggle]);

    return res.status(200).json({
      success: true,
      source: combined.length > commodities.length ? "mongodb+kaggle" : "mongodb",
      state: canonState,
      district: canonDistrict,
      market: canonMarket,
      count: combined.length,
      commodities: combined,
    });

  } catch (error) {
    console.error("Catalog commodities error:", error);
    return res.status(500).json({
      success: false,
      message:
            "Unable to retrieve commodities.",
        });
    }
  };


  // ==========================================
// DISTRICT MARKET INSIGHTS
// GET /api/prices/district-insights
// ==========================================

const getDistrictInsights = async (req, res) => {
  try {
    const { state, district } = req.query;

    if (!state || !district) {
      return res.status(400).json({
        success: false,
        message: "State and district are required",
      });
    }

    if (isExcludedState(state)) {
      return res.status(200).json({
        success: true,
        highest: [],
        lowest: [],
      });
    }

    const canonState = canonicalizeState(state);
    const canonDistrict = canonicalizeDistrict(canonState, district);
    const districtFilter =
      buildRegexListFilter(getDistrictAliasesForMarket(canonState, canonDistrict, "")) || canonDistrict;

    let prices = await MarketPrice.find(
      buildMarketPriceScopeQuery(canonState, districtFilter)
    ).lean();

    // Live Fallback to data.gov.in if local DB has no records for this state & district
    if (!prices.length) {
      try {
        console.log(`No local DB records for ${district}, ${state}. Fetching live data from data.gov.in...`);
        const liveDistrict = getDataGovDistrictQueries(canonState, canonDistrict)[0] || canonDistrict;
        const liveRecords = await getLiveMandiPrices({
          state: canonState,
          district: liveDistrict,
          limit: 300,
        });

        if (liveRecords && liveRecords.length > 0) {
          const newDocs = [];
          liveRecords.forEach((item) => {
            const minP = Number(item.min_price || item.Min_Price || 0);
            const maxP = Number(item.max_price || item.Max_Price || 0);
            const modP = Number(item.modal_price || item.Modal_Price || 0);
            if (maxP > 0 || minP > 0 || modP > 0) {
              const doc = {
                state: item.state || item.State || state,
                district: item.district || item.District || district,
                market: item.market || item.Market || "APMC",
                commodity: item.commodity || item.Commodity || "Crop",
                variety: item.variety || item.Variety || "",
                grade: item.grade || item.Grade || "",
                arrivalDate: item.arrival_date ? new Date(item.arrival_date) : new Date(),
                minPrice: minP,
                maxPrice: maxP,
                modalPrice: modP,
                unit: "quintal",
                source: "data.gov.in",
              };
              newDocs.push(doc);
            }
          });

          if (newDocs.length > 0) {
            prices = newDocs;
            MarketPrice.insertMany(newDocs, { ordered: false }).catch(() => {});
          }
        }
      } catch (liveErr) {
        console.error(`Live Mandi fetch failed for ${district}, ${state}:`, liveErr.message);
      }
    }

    if (!prices.length) {
      return res.status(200).json({
        success: true,
        highest: [],
        lowest: [],
      });
    }

// Remove duplicate crop + market + variety
// Group records by commodity + variety + market
const grouped = {};

prices.forEach((item) => {
  if (canonState === "Andhra Pradesh" && isTelanganaFormerApDistrict(item.district)) return;
  if (!belongsToStateDistrict(canonState, canonDistrict, item.market)) return;
  const cleanMkt = canonicalizeMarket(canonState, canonDistrict, item.market);
  if (!cleanMkt) return;
  const cleanCmd = canonicalizeCommodity(item.commodity) || item.commodity;
  const key = `${cleanCmd}-${item.variety}-${cleanMkt}`;

  if (!grouped[key]) {
    grouped[key] = {
      commodity: cleanCmd,
      variety: item.variety,
      market: cleanMkt,
      maxPrice: item.maxPrice,
      minPrice: item.minPrice,
    };
  } else {
    grouped[key].maxPrice = Math.max(
      grouped[key].maxPrice,
      item.maxPrice
    );

    grouped[key].minPrice = Math.min(
      grouped[key].minPrice,
      item.minPrice
    );
  }
});

const records = Object.values(grouped);

const highest = [...records]
  .sort((a, b) => b.maxPrice - a.maxPrice)
  .slice(0, 10);

const lowest = [...records]
  .sort((a, b) => a.minPrice - b.minPrice)
  .slice(0, 10);

return res.status(200).json({
  success: true,
  state,
  district,
  highest,
  lowest,
});

  } catch (error) {
    console.error("District Insights Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch district insights",
    });
  }
};

// ==========================================
// MARKET TRENDS
// GET /api/prices/market-trends
// ==========================================

const getMarketTrends = async (req, res) => {
  try {

    const { state, district } = req.query;

    if (state && isExcludedState(state)) {
      return res.status(200).json({
        success: true,
        topHighest: [],
        topLowest: [],
        commodityAverage: [],
        marketStats: [],
        districtStats: [],
        latestPrices: [],
      });
    }

    const canonState = state ? canonicalizeState(state) : "";
    const canonDistrict = district ? canonicalizeDistrict(canonState, district) : "";

    // Build a base match stage for filtering across canonical & legacy aliases
    let baseMatch = {};
    if (canonState) {
      const distFilter = canonDistrict
        ? buildRegexListFilter(getDistrictAliasesForMarket(canonState, canonDistrict, ""))
        : null;
      baseMatch = buildMarketPriceScopeQuery(canonState, distFilter);
      if (!distFilter && canonState === "Andhra Pradesh") {
        baseMatch.district = { $nin: buildApTelanganaExcludeRegexes() };
      }
    } else {
      baseMatch.state = { $nin: EXCLUDED_STATE_REGEXES };
      if (canonDistrict) {
        baseMatch.district = buildRegexListFilter(
          getDistrictAliasesForMarket(canonState, canonDistrict, "")
        );
      }
    }
    const matchStage = Object.keys(baseMatch).length > 0 ? [{ $match: baseMatch }] : [];

    // Top Highest Price Crops
    const topHighest = await MarketPrice.aggregate([
      ...matchStage,
      {
        $group: {
          _id: {
            commodity: "$commodity",
            variety: "$variety",
            market: "$market",
            district: "$district",
          },
          maxPrice: { $max: "$maxPrice" },
        },
      },
      {
        $project: {
          _id: 0,
          commodity: "$_id.commodity",
          variety: "$_id.variety",
          market: "$_id.market",
          district: "$_id.district",
          maxPrice: 1,
        },
      },
      { $sort: { maxPrice: -1 } },
      { $limit: 10 },
    ]);

    // Top Lowest Price Crops
    const topLowest = await MarketPrice.aggregate([
      ...matchStage,
      {
        $group: {
          _id: {
            commodity: "$commodity",
            variety: "$variety",
            market: "$market",
            district: "$district",
          },
          minPrice: { $min: "$minPrice" },
        },
      },
      {
        $project: {
          _id: 0,
          commodity: "$_id.commodity",
          variety: "$_id.variety",
          market: "$_id.market",
          district: "$_id.district",
          minPrice: 1,
        },
      },
      { $sort: { minPrice: 1 } },
      { $limit: 10 },
    ]);

    // Commodity Average
    const commodityAverage = await MarketPrice.aggregate([
      ...matchStage,
      {
        $group: {
          _id: "$commodity",
          averagePrice: { $avg: "$modalPrice" },
          records: { $sum: 1 },
        },
      },
      { $sort: { averagePrice: -1 } },
      { $limit: 20 },
    ]);

    // Market Statistics
    const marketStats = await MarketPrice.aggregate([
      ...matchStage,
      {
        $group: {
          _id: { market: "$market", district: "$district", state: "$state" },
          records: { $sum: 1 },
        },
      },
      { $sort: { records: -1 } },
      { $limit: 40 },
    ]);

    // District Statistics
    const districtStats = await MarketPrice.aggregate([
      ...matchStage,
      {
        $group: {
          _id: { district: "$district", state: "$state" },
          commodities: { $addToSet: "$commodity" },
          markets: { $addToSet: "$market" },
          avgPrice: { $avg: "$modalPrice" },
        },
      },
      {
        $project: {
          state: "$_id.state",
          district: "$_id.district",
          commodities: 1,
          markets: 1,
          avgPrice: 1,
        },
      },
    ]);

    // Latest Prices
    const latestPrices = await MarketPrice.find(baseMatch)
      .sort({ arrivalDate: -1 })
      .limit(20)
      .select(
        "commodity variety market district state modalPrice minPrice maxPrice arrivalDate"
      )
      .lean();

    const cleanTrendEntry = (entry) => {
      const st = canonState || canonicalizeState(entry.state);
      let d = canonicalizeDistrict(st, entry.district);
      if (st === "Andhra Pradesh" && isTelanganaFormerApDistrict(d)) return null;
      if (canonDistrict && !belongsToStateDistrict(st, canonDistrict, entry.market)) return null;
      d = resolveStateOwnerDistrict(st, d, entry.market);
      const m = canonicalizeMarket(st, d, entry.market);
      if (!m) return null;
      const c = canonicalizeCommodity(entry.commodity) || entry.commodity;
      return { ...entry, commodity: c, district: d, market: m };
    };

    const cleanTopHighest = topHighest.map(cleanTrendEntry).filter(Boolean);
    const cleanTopLowest = topLowest.map(cleanTrendEntry).filter(Boolean);
    const cleanLatestPrices = latestPrices.map(cleanTrendEntry).filter(Boolean);

    const cmdAgg = new Map();
    for (const row of commodityAverage) {
      const c = canonicalizeCommodity(row._id) || row._id;
      if (!c) continue;
      const recs = row.records || 0;
      const prev = cmdAgg.get(c) || { sum: 0, records: 0 };
      prev.sum += (row.averagePrice || 0) * recs;
      prev.records += recs;
      cmdAgg.set(c, prev);
    }
    const cleanCommodityAverage = [...cmdAgg.entries()]
      .map(([_id, v]) => ({
        _id,
        averagePrice: v.records ? v.sum / v.records : 0,
        records: v.records,
      }))
      .sort((a, b) => b.averagePrice - a.averagePrice)
      .slice(0, 20);

    const mktAgg = new Map();
    for (const row of marketStats) {
      const st = canonState || canonicalizeState(row._id?.state);
      let d = canonicalizeDistrict(st, row._id?.district);
      if (st === "Andhra Pradesh" && isTelanganaFormerApDistrict(d)) continue;
      if (canonDistrict && !belongsToStateDistrict(st, canonDistrict, row._id?.market)) continue;
      d = resolveStateOwnerDistrict(st, d, row._id?.market);
      const m = canonicalizeMarket(st, d, row._id?.market);
      if (!m) continue;
      mktAgg.set(m, (mktAgg.get(m) || 0) + (row.records || 0));
    }
    const cleanMarketStats = [...mktAgg.entries()]
      .map(([_id, records]) => ({ _id, records }))
      .sort((a, b) => b.records - a.records)
      .slice(0, 10);

    const distAgg = new Map();
    const addToDistAgg = (targetDist, cmds, mkts, avgPrice) => {
      if (canonDistrict && targetDist !== canonDistrict) return;
      if (!distAgg.has(targetDist)) {
        distAgg.set(targetDist, {
          district: targetDist,
          commodities: new Set(cmds),
          markets: new Set(mkts),
          priceSum: avgPrice || 0,
          buckets: 1,
        });
      } else {
        const prev = distAgg.get(targetDist);
        for (const c of cmds) prev.commodities.add(c);
        for (const mk of mkts) prev.markets.add(mk);
        prev.priceSum += avgPrice || 0;
        prev.buckets += 1;
      }
    };

    for (const row of districtStats) {
      const st = canonState || canonicalizeState(row.state);
      const baseDist = canonicalizeDistrict(st, row.district);
      if (st === "Andhra Pradesh" && isTelanganaFormerApDistrict(baseDist)) continue;
      const cmds = dedupeCommodities(row.commodities || []);
      const rawMkts = row.markets || [];
      if (rawMkts.length === 0) {
        addToDistAgg(baseDist, cmds, [], row.avgPrice);
        continue;
      }
      const mktsByOwner = new Map();
      for (const rawMkt of rawMkts) {
        const ownerDist = resolveStateOwnerDistrict(st, baseDist, rawMkt);
        if (st === "Andhra Pradesh" && isTelanganaFormerApDistrict(ownerDist)) continue;
        const cm = canonicalizeMarket(st, ownerDist, rawMkt);
        if (!cm) continue;
        if (!mktsByOwner.has(ownerDist)) mktsByOwner.set(ownerDist, new Set());
        mktsByOwner.get(ownerDist).add(cm);
      }
      for (const [ownerDist, mktSet] of mktsByOwner.entries()) {
        addToDistAgg(ownerDist, cmds, [...mktSet], row.avgPrice);
      }
    }
    const cleanDistrictStats = [...distAgg.values()]
      .map((entry) => ({
        _id: entry.district,
        district: entry.district,
        cropCount: entry.commodities.size,
        marketCount: entry.markets.size,
        avgPrice: entry.buckets ? entry.priceSum / entry.buckets : 0,
      }))
      .sort((a, b) => b.cropCount - a.cropCount);

    return res.status(200).json({
      success: true,
      topHighest: cleanTopHighest,
      topLowest: cleanTopLowest,
      commodityAverage: cleanCommodityAverage,
      marketStats: cleanMarketStats,
      districtStats: cleanDistrictStats,
      latestPrices: cleanLatestPrices,
    });

  } catch (error) {
    console.error("Market Trends Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load market trends",
    });
  }
};
// ==========================================
// EXPORTS
// ==========================================

module.exports = {

  getLivePrices,
  syncHistoricalPrices,
  getHistoricalPrices,

  getPricePrediction,
  getDynamicPricePrediction,

  getDistrictInsights,

  getMarketTrends,

  getPriceStates,
  getPriceDistricts,
  getPriceMarkets,
  getPriceCommodities,

  getCatalogStates,
  getCatalogDistricts,
  getCatalogMarkets,
  getCatalogCommodities,
};