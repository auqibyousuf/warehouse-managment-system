/**
 * BatchIQ - Color Tokens (light + dark)
 *
 * A modern indigo-led palette on cool slate neutrals, with emerald / amber / rose for status.
 * Both themes share one brand hue so the app looks the same in light and dark. Components never import a color directly:
 * they read `useColors()` so the app follows the device appearance automatically.
 */

export type ColorScheme = 'light' | 'dark';

export interface StatusColors {
  text: string;
  bg: string;
  border: string;
  icon: string;
}

export interface ColorTokens {
  scheme: ColorScheme;
  /** Primary brand: fills, active states, links. */
  brand: {
    primary: string;
    deep: string;
    darkest: string;
    medium: string;
    light: string;
    subtle: string;
    wash: string;
    ultraLight: string;
  };
  background: {
    canvas: string;
    warm: string;
    surface: string;
    surfaceSecondary: string;
    surfaceTertiary: string;
  };
  text: {
    primary: string;
    secondary: string;
    muted: string;
    subtle: string;
    onBrand: string;
    onDark: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  border: {
    subtle: string;
    default: string;
    medium: string;
    brand: string;
    focus: string;
    warning: string;
    error: string;
    success: string;
  };
  status: {
    success: StatusColors;
    warning: StatusColors;
    error: StatusColors;
    info: StatusColors;
    neutral: StatusColors;
  };
  overlay: { backdrop: string; subtle: string; medium: string };
  /** Solid fills for tinted icon chips and charts. */
  accent: { success: string; warning: string; error: string; info: string };
  /** Readable text/icon color on top of a solid `accent` fill. */
  onAccent: { success: string; warning: string };
  /** The gradient behind hero cards, with text colours that stay readable on it. */
  hero: { from: string; to: string; text: string; textMuted: string; chip: string };
}

export const lightColors: ColorTokens = {
  scheme: 'light',
  brand: {
    primary: '#4f46e5',
    deep: '#4338ca',
    darkest: '#1e1b4b',
    medium: '#6366f1',
    light: '#c7d2fe',
    subtle: '#e0e7ff',
    wash: '#eef2ff',
    ultraLight: '#f5f7ff',
  },
  background: {
    canvas: '#f6f7fb',
    warm: '#f6f7fb',
    surface: '#ffffff',
    surfaceSecondary: '#f1f3f9',
    surfaceTertiary: '#e8ebf5',
  },
  text: {
    primary: '#0f172a',
    secondary: '#475569',
    muted: '#64748b',
    subtle: '#94a3b8',
    onBrand: '#ffffff',
    onDark: '#ffffff',
    success: '#047857',
    warning: '#b45309',
    error: '#be123c',
    info: '#4338ca',
  },
  border: {
    subtle: '#e7e9f3',
    default: '#d5d9e6',
    medium: '#b6bcd0',
    brand: '#4f46e5',
    focus: '#6366f1',
    warning: '#fcd34d',
    error: '#fecdd3',
    success: '#a7f3d0',
  },
  status: {
    success: { text: '#047857', bg: '#ecfdf5', border: '#a7f3d0', icon: '#059669' },
    warning: { text: '#b45309', bg: '#fffbeb', border: '#fde68a', icon: '#d97706' },
    error: { text: '#be123c', bg: '#fff1f2', border: '#fecdd3', icon: '#e11d48' },
    info: { text: '#4338ca', bg: '#eef2ff', border: '#c7d2fe', icon: '#6366f1' },
    neutral: { text: '#475569', bg: '#f1f3f9', border: '#d5d9e6', icon: '#94a3b8' },
  },
  overlay: {
    backdrop: 'rgba(15, 23, 42, 0.5)',
    subtle: 'rgba(15, 23, 42, 0.04)',
    medium: 'rgba(15, 23, 42, 0.12)',
  },
  accent: { success: '#059669', warning: '#f59e0b', error: '#e11d48', info: '#6366f1' },
  onAccent: { success: '#ffffff', warning: '#451a03' },
  hero: {
    from: '#4f46e5',
    to: '#7c3aed',
    text: '#ffffff',
    textMuted: 'rgba(255, 255, 255, 0.78)',
    chip: 'rgba(255, 255, 255, 0.16)',
  },
};

export const darkColors: ColorTokens = {
  scheme: 'dark',
  brand: {
    primary: '#818cf8',
    deep: '#a5b4fc',
    darkest: '#1e1b4b',
    medium: '#6366f1',
    light: '#c7d2fe',
    subtle: '#312e81',
    wash: 'rgba(129, 140, 248, 0.14)',
    ultraLight: 'rgba(129, 140, 248, 0.08)',
  },
  background: {
    canvas: '#0b0e17',
    warm: '#0b0e17',
    surface: '#131826',
    surfaceSecondary: '#1a2033',
    surfaceTertiary: '#232a40',
  },
  text: {
    primary: '#e6e9f5',
    secondary: '#aab2cf',
    muted: '#8790b0',
    subtle: '#6b7494',
    onBrand: '#1e1b4b',
    onDark: '#e6e9f5',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#fb7185',
    info: '#a5b4fc',
  },
  border: {
    subtle: '#1f2638',
    default: '#2d3550',
    medium: '#3b4566',
    brand: '#818cf8',
    focus: '#a5b4fc',
    warning: 'rgba(251, 191, 36, 0.4)',
    error: 'rgba(251, 113, 133, 0.4)',
    success: 'rgba(52, 211, 153, 0.4)',
  },
  status: {
    success: {
      text: '#34d399',
      bg: 'rgba(52, 211, 153, 0.12)',
      border: 'rgba(52, 211, 153, 0.35)',
      icon: '#34d399',
    },
    warning: {
      text: '#fbbf24',
      bg: 'rgba(251, 191, 36, 0.12)',
      border: 'rgba(251, 191, 36, 0.4)',
      icon: '#fbbf24',
    },
    error: {
      text: '#fb7185',
      bg: 'rgba(244, 63, 94, 0.16)',
      border: 'rgba(251, 113, 133, 0.35)',
      icon: '#fb7185',
    },
    info: {
      text: '#a5b4fc',
      bg: 'rgba(129, 140, 248, 0.14)',
      border: 'rgba(165, 180, 252, 0.35)',
      icon: '#a5b4fc',
    },
    neutral: { text: '#aab2cf', bg: '#1a2033', border: '#2d3550', icon: '#6b7494' },
  },
  overlay: {
    backdrop: 'rgba(0, 0, 0, 0.65)',
    subtle: 'rgba(255, 255, 255, 0.04)',
    medium: 'rgba(255, 255, 255, 0.1)',
  },
  accent: { success: '#34d399', warning: '#fbbf24', error: '#fb7185', info: '#a5b4fc' },
  onAccent: { success: '#022c22', warning: '#451a03' },
  hero: {
    from: '#3730a3',
    to: '#6d28d9',
    text: '#ffffff',
    textMuted: 'rgba(255, 255, 255, 0.75)',
    chip: 'rgba(255, 255, 255, 0.14)',
  },
};

export const getColors = (scheme: ColorScheme | null | undefined): ColorTokens =>
  scheme === 'dark' ? darkColors : lightColors;
