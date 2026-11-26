export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceSubtle: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderFocused: string;
  error: string;
  errorSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  favourite: string;
  favouriteSoft: string;
  overlay: string;
  tabBarBackground: string;
}

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  h1: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
  },
  h2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  h3: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  captionMedium: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
  },
} as const;

/** Minimum accessible touch target size (>= 44 pt iOS / 48 dp Android). */
export const MIN_TOUCH_TARGET = 48;

export const lightColors: ThemeColors = {
  background: '#F7F5F0',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSubtle: '#EFECE5',
  primary: '#2B5B4E',
  primarySoft: '#E3EFEA',
  primaryText: '#FFFFFF',
  accent: '#C97B3A',
  accentSoft: '#F8EBE0',
  textPrimary: '#1A1E1C',
  textSecondary: '#4E5753',
  textMuted: '#7A837F',
  border: '#E1DDD3',
  borderFocused: '#2B5B4E',
  error: '#C63838',
  errorSoft: '#FDECEC',
  success: '#1E7E4E',
  successSoft: '#E5F5EC',
  warning: '#B86E14',
  warningSoft: '#FDF3E3',
  favourite: '#D9435F',
  favouriteSoft: '#FCE8EC',
  overlay: 'rgba(18, 22, 20, 0.55)',
  tabBarBackground: '#FFFFFF',
};

export const darkColors: ThemeColors = {
  background: '#121614',
  surface: '#1B211E',
  surfaceElevated: '#232B27',
  surfaceSubtle: '#26302B',
  primary: '#52A88F',
  primarySoft: '#1D3830',
  primaryText: '#0E1714',
  accent: '#E39A5C',
  accentSoft: '#3A2A1B',
  textPrimary: '#F2F5F3',
  textSecondary: '#B5C0BA',
  textMuted: '#829089',
  border: '#2D3833',
  borderFocused: '#52A88F',
  error: '#F06A6A',
  errorSoft: '#3B1E1E',
  success: '#48B87E',
  successSoft: '#193528',
  warning: '#E5A14B',
  warningSoft: '#382A16',
  favourite: '#F0627C',
  favouriteSoft: '#3B1D24',
  overlay: 'rgba(0, 0, 0, 0.72)',
  tabBarBackground: '#181E1B',
};

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  minTouchTarget: number;
}

export const getTheme = (mode: ThemeMode): AppTheme => ({
  mode,
  isDark: mode === 'dark',
  colors: mode === 'dark' ? darkColors : lightColors,
  spacing,
  radii,
  typography,
  minTouchTarget: MIN_TOUCH_TARGET,
});
