const BY_REGION: Record<string, string> = {
  IN: '₹',
  US: '$',
  CA: '$',
  AU: '$',
  NZ: '$',
  SG: '$',
  GB: '£',
  AE: 'AED',
  SA: 'SAR',
  PK: 'Rs',
  BD: '৳',
  LK: 'Rs',
  NP: 'Rs',
  ZA: 'R',
  JP: '¥',
  DE: '€',
  FR: '€',
  ES: '€',
  IT: '€',
  NL: '€',
  IE: '€',
};

/** A starting currency that matches the phone's region. The business can change it in its profile. */
export const currencyForRegion = (locale: string): string => {
  const region = locale.split(/[-_]/)[1]?.toUpperCase() ?? '';
  return BY_REGION[region] ?? '$';
};

const deviceLocale = (): string => {
  try {
    return Intl.NumberFormat().resolvedOptions().locale;
  } catch {
    return 'en-US';
  }
};

/** Used until the profile loads and as the first-run default; the real one is the editable `currencySymbol` setting. */
export const DEFAULT_CURRENCY_SYMBOL = currencyForRegion(deviceLocale());

/** Digit grouping follows the currency: lakh/crore grouping for the rupee, thousands elsewhere. */
const localeFor = (symbol: string) => (symbol.trim() === '₹' ? 'en-IN' : 'en-US');

export const formatNumber = (value: number, symbol: string = DEFAULT_CURRENCY_SYMBOL): string =>
  (Number.isFinite(value) ? value : 0).toLocaleString(localeFor(symbol), {
    maximumFractionDigits: 2,
  });

/** Amount with the currency symbol in front, e.g. ₹1,00,000 or $100,000. */
export const formatMoney = (value: number, symbol: string = DEFAULT_CURRENCY_SYMBOL): string =>
  value < 0
    ? `-${symbol}${formatNumber(Math.abs(value), symbol)}`
    : `${symbol}${formatNumber(value, symbol)}`;

/** Round to whole paise/cents. Keeps totals exact, so 3 x 33.33 paid as 99.99 is fully paid. */
export const roundMoney = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;
