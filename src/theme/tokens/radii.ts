/**
 * BatchIQ - Radii Tokens
 * Modern, softly rounded: 8 for small parts, 12 for buttons and inputs, 16 for cards, 24 for sheets.
 */

export const radii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

export type RadiiTokens = typeof radii;
