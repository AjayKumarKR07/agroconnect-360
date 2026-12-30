export const FORECAST_SORT_OPTIONS = [
  { value: "low-to-high", label: "Low to High" },
  { value: "high-to-low", label: "High to Low" },
  { value: "date", label: "By Date" },
];

/**
 * Sorts forecast points (defaulting to low-to-high price order) and computes
 * a tight Y-axis domain [min - pad, max + pad] so price movement is clearly visible.
 */
export function prepareForecastChart(forecast = [], sortOrder = "low-to-high") {
  const indexed = (Array.isArray(forecast) ? forecast : [])
    .map((item, idx) => ({
      ...item,
      predictedPrice: Number(item?.predictedPrice),
      _idx: idx,
    }))
    .filter((item) => item.date !== undefined && item.date !== "" && Number.isFinite(item.predictedPrice));

  if (indexed.length === 0) {
    return {
      data: [],
      domain: [0, 100],
      minPrice: null,
      maxPrice: null,
    };
  }

  const sorted = [...indexed];
  if (sortOrder === "low-to-high") {
    sorted.sort((a, b) => a.predictedPrice - b.predictedPrice || a._idx - b._idx);
  } else if (sortOrder === "high-to-low") {
    sorted.sort((a, b) => b.predictedPrice - a.predictedPrice || a._idx - b._idx);
  } else {
    sorted.sort((a, b) => a._idx - b._idx);
  }

  const data = sorted.map(({ _idx, ...point }) => point);
  const prices = data.map((d) => d.predictedPrice);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const span = maxPrice - minPrice;
  const pad =
    span === 0
      ? Math.max(10, Math.round((minPrice || 100) * 0.05))
      : Math.max(5, Math.ceil(span * 0.12));

  const yMin = Math.max(0, Math.floor(minPrice - pad));
  const yMax = Math.ceil(maxPrice + pad);

  return {
    data,
    domain: [yMin, yMax],
    minPrice,
    maxPrice,
  };
}
