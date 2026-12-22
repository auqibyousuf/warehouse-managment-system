/**
 * Unit presets offered as quick picks. They are only suggestions: every unit field also accepts
 * any custom text, and the business's own default unit lives in Settings.
 */
export const MEASURE_UNITS = ['kg', 'g', 'tons', 'L', 'ml', 'pcs'] as const;

/** Ways a finished product can be counted or packed. */
export const PACK_UNITS = [
  'units',
  'bags',
  'boxes',
  'bottles',
  'cans',
  'cartons',
  'drums',
  'pouches',
] as const;

/** Everything a stock item (raw material or packaging) can be counted in. */
export const STOCK_UNITS = [...MEASURE_UNITS, 'bags', 'boxes', 'drums'] as const;

/** Used only when the business has not set a default unit name. */
export const FALLBACK_PACK_UNIT = 'units';
export const FALLBACK_MEASURE_UNIT = 'kg';
