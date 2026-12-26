// The API sends prices as text ("60.00") and leaves out the periods a product
// is not rented by.
const PERIODS = [
  ["price_per_day", "day"],
  ["price_per_hour", "hour"],
  ["price_per_week", "week"],
  ["price_per_month", "month"],
];

export const getPrice = (product) => {
  const found = PERIODS.find(([field]) => Number(product[field]) > 0);
  return found
    ? { amount: Number(product[found[0]]), unit: found[1] }
    : { amount: 0, unit: "day" };
};

export const getPrices = (product) =>
  PERIODS.filter(([field]) => Number(product[field]) > 0).map(([field, unit]) => ({
    amount: Number(product[field]),
    unit,
  }));

export const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })} EGP`;
