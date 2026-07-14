// Type scale. Body text is 16pt+ to stay readable for users experiencing brain fog / visual strain.
export const fontSize = {
  xs: 13,
  sm: 15,
  body: 17,
  bodyLarge: 19,
  title: 22,
  headline: 26,
  display: 32,
};

export const lineHeight = {
  xs: 18,
  sm: 21,
  body: 25,
  bodyLarge: 27,
  title: 29,
  headline: 33,
  display: 40,
};

export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const typography = {
  display: { fontSize: fontSize.display, lineHeight: lineHeight.display, fontWeight: fontWeight.bold },
  headline: { fontSize: fontSize.headline, lineHeight: lineHeight.headline, fontWeight: fontWeight.bold },
  title: { fontSize: fontSize.title, lineHeight: lineHeight.title, fontWeight: fontWeight.semibold },
  bodyLarge: { fontSize: fontSize.bodyLarge, lineHeight: lineHeight.bodyLarge, fontWeight: fontWeight.regular },
  body: { fontSize: fontSize.body, lineHeight: lineHeight.body, fontWeight: fontWeight.regular },
  bodyMedium: { fontSize: fontSize.body, lineHeight: lineHeight.body, fontWeight: fontWeight.medium },
  small: { fontSize: fontSize.sm, lineHeight: lineHeight.sm, fontWeight: fontWeight.regular },
  caption: { fontSize: fontSize.xs, lineHeight: lineHeight.xs, fontWeight: fontWeight.medium },
};
