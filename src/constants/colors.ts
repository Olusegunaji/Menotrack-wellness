// MenoTrack color system.
// Primary: deep steel blue. Secondary accent: muted gold. CTA accent: warm terracotta.
// Terracotta is reserved for calls-to-action, never for "danger"/"error" states — this is a
// symptom-tracking app for a sensitive health topic and should read as calming, not alarming.

const palette = {
  blue50: '#EDF3F6',
  blue100: '#D3E3EA',
  blue200: '#A9C7D4',
  blue300: '#7FABBE',
  blue400: '#5590A8',
  blue500: '#2C5F7C',
  blue600: '#254F68',
  blue700: '#1E4054',
  blue800: '#163040',
  blue900: '#10222D',

  terracotta50: '#FBEEEB',
  terracotta100: '#F5D5CD',
  terracotta200: '#EBAC9C',
  terracotta300: '#DF836A',
  terracotta400: '#D06B4F',
  terracotta500: '#C1503E',
  terracotta600: '#A34331',
  terracotta700: '#7F3526',
  terracotta800: '#5C271C',
  terracotta900: '#3D1A13',

  gold50: '#FCF5E9',
  gold100: '#F7E6C4',
  gold200: '#EFCC8D',
  gold300: '#E7B96A',
  gold400: '#E0A548',
  gold500: '#C88935',
  gold600: '#A66F29',
  gold700: '#7D551F',
  gold800: '#573B16',
  gold900: '#33220D',

  neutral0: '#FFFFFF',
  neutral50: '#F4F7FA',
  neutral100: '#E8EDF1',
  neutral200: '#D3DCE3',
  neutral300: '#B7C3CD',
  neutral400: '#8A9BA8',
  neutral500: '#6E7F8C',
  neutral600: '#55636D',
  neutral700: '#3E4A54',
  neutral800: '#26333D',
  neutral900: '#1A2E3B',
  neutral950: '#16232B',

  success: '#6FA98A',
  warning: '#C88935',
  // Reserved for genuinely destructive system confirmations (e.g. "delete all data") only —
  // never for symptom severity or validation messages. Muted, not alarm-red.
  danger: '#7F3526',
};

export type SeverityLevel = 1 | 2 | 3 | 4 | 5;

// Severity 1-5 moves blue (mild) → gold (severe). Deliberately avoids red/terracotta so a
// logged symptom never reads as "bad" or an error — see note above.
export const severityScale: Record<SeverityLevel, string> = {
  1: palette.blue200,
  2: palette.blue400,
  3: palette.gold200,
  4: palette.gold400,
  5: palette.gold600,
};

export const lightTheme = {
  mode: 'light' as const,
  background: palette.neutral50,
  surface: palette.neutral0,
  surfaceAlt: palette.blue50,
  card: palette.neutral0,
  border: palette.neutral200,
  text: palette.neutral900,
  // neutral400 (the brief's literal "muted slate") reads at ~2.7:1 on this background — too
  // low for body-adjacent text per WCAG AA. Used for borders/placeholders instead; textSecondary
  // steps one shade darker (neutral600, ~5.8:1) so it stays legible.
  textSecondary: palette.neutral600,
  textMuted: palette.neutral400,
  primary: palette.blue500,
  primaryDark: palette.blue700,
  primaryLight: palette.blue100,
  onPrimary: palette.neutral0,
  secondary: palette.gold400,
  secondaryDark: palette.gold700,
  secondaryLight: palette.gold100,
  onSecondary: palette.neutral900,
  accent: palette.terracotta500,
  accentDark: palette.terracotta700,
  accentLight: palette.terracotta100,
  // White on terracotta500 is ~4.7:1 (passes AA); dark text on it fails (~3:1), so text-on-accent
  // stays white rather than the neutral900 used elsewhere.
  onAccent: palette.neutral0,
  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,
  tabBarBackground: palette.neutral0,
  tabBarInactive: palette.neutral400,
  overlay: 'rgba(26, 46, 59, 0.45)',
  palette,
};

export const darkTheme = {
  mode: 'dark' as const,
  background: palette.neutral950,
  surface: palette.neutral900,
  surfaceAlt: palette.blue900,
  card: palette.neutral800,
  border: palette.neutral700,
  text: palette.neutral50,
  textSecondary: palette.neutral300,
  textMuted: palette.neutral500,
  // Dark mode uses the lighter/softer step of each hue (desaturated relative to the light-mode
  // base) for eye comfort at night — relevant since users often log night sweats at 3am.
  primary: palette.blue300,
  primaryDark: palette.blue100,
  primaryLight: palette.blue800,
  onPrimary: palette.neutral950,
  secondary: palette.gold300,
  secondaryDark: palette.gold100,
  secondaryLight: palette.gold800,
  onSecondary: palette.neutral950,
  accent: palette.terracotta300,
  accentDark: palette.terracotta100,
  accentLight: palette.terracotta800,
  onAccent: palette.neutral950,
  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,
  tabBarBackground: palette.neutral900,
  tabBarInactive: palette.neutral500,
  overlay: 'rgba(0, 0, 0, 0.6)',
  palette,
};

export type Theme = Omit<typeof lightTheme, 'mode'> & { mode: 'light' | 'dark' };

export default palette;
