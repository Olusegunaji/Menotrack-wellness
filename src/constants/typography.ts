// Type scale. Body text is 16pt+ to stay readable for users experiencing brain fog / visual strain.
// Two-family pairing: Fraunces (warm serif) for display/headings only, Inter for everything else —
// see App.tsx for font loading. Falls back to the system font until the custom faces finish loading.
export const fontFamily = {
  serif: {
    medium: 'Fraunces_500Medium',
    semibold: 'Fraunces_600SemiBold',
  },
  sans: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
};

export const fontSize = {
  xs: 14,
  sm: 14,
  body: 16,
  bodyLarge: 18,
  title: 20,
  headline: 28,
  display: 34,
};

export const lineHeight = {
  xs: 18,
  sm: 20,
  body: 24,
  bodyLarge: 26,
  title: 26,
  headline: 34,
  display: 41,
};

// Static (non-variable) Google Font files each bake in a single weight, so RN's `fontWeight`
// prop can't fake bold/regular on them the way it can on the system font — pick the family that
// already has the weight you want instead of overriding fontWeight inline.
export const typography = {
  display: { fontSize: fontSize.display, lineHeight: lineHeight.display, fontFamily: fontFamily.serif.semibold },
  headline: { fontSize: fontSize.headline, lineHeight: lineHeight.headline, fontFamily: fontFamily.serif.semibold },
  title: { fontSize: fontSize.title, lineHeight: lineHeight.title, fontFamily: fontFamily.serif.medium },
  bodyLarge: { fontSize: fontSize.bodyLarge, lineHeight: lineHeight.bodyLarge, fontFamily: fontFamily.sans.regular },
  body: { fontSize: fontSize.body, lineHeight: lineHeight.body, fontFamily: fontFamily.sans.regular },
  bodyMedium: { fontSize: fontSize.body, lineHeight: lineHeight.body, fontFamily: fontFamily.sans.medium },
  small: { fontSize: fontSize.sm, lineHeight: lineHeight.sm, fontFamily: fontFamily.sans.regular },
  caption: { fontSize: fontSize.xs, lineHeight: lineHeight.xs, fontFamily: fontFamily.sans.medium },
};
