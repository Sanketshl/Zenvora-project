const RUPEES_PER_US_DOLLAR = 92;

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function convertUsdCentsToRupeesPaise(priceInUsdCents) {
  return priceInUsdCents * RUPEES_PER_US_DOLLAR;
}

export function formatRupeesPaise(priceInRupeesPaise) {
  return rupeeFormatter.format(priceInRupeesPaise / 100);
}

export function formatInRupees(priceInUsdCents) {
  return formatRupeesPaise(convertUsdCentsToRupeesPaise(priceInUsdCents));
}
