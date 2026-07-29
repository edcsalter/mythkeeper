// Type roles from the design spec §3.3 / styles.css. Every text style in the
// app maps to one of these roles. Letterspacing values are em-based — RN wants
// absolute points, so use em(track, fontSize).

import type { TextStyle } from 'react-native';

export const fonts = {
  display: 'Cinzel_700Bold',
  displaySemi: 'Cinzel_600SemiBold',
  displayMed: 'Cinzel_500Medium',
  numeral: 'CinzelDecorative_700Bold',
  body: 'CrimsonPro_400Regular',
  bodyItalic: 'CrimsonPro_400Regular_Italic',
  bodySemi: 'CrimsonPro_600SemiBold',
} as const;

export const typeScale = {
  numHero: 46,
  numXl: 34,
  numLg: 24,
  numMd: 18,
  numSm: 15,
  body: 16,
  cap: 13,
  labelLg: 11,
  labelMd: 10,
  labelSm: 9,
} as const;

// tracking in em units (multiply by font size via em())
export const tracking = {
  lg: 0.28,
  md: 0.18,
  sm: 0.16,
  eyebrow: 0.32,
  title: 0.06,
  btn: 0.12,
} as const;

export const em = (track: number, fontSize: number) => track * fontSize;

export type NumSize = 'hero' | 'xl' | 'lg' | 'md' | 'sm';
const numSizes: Record<NumSize, number> = {
  hero: typeScale.numHero,
  xl: typeScale.numXl,
  lg: typeScale.numLg,
  md: typeScale.numMd,
  sm: typeScale.numSm,
};

/** t-num-* — Cinzel Decorative numerals, tabular */
export function numeral(size: NumSize, color?: string): TextStyle {
  const fs = numSizes[size];
  return {
    fontFamily: fonts.numeral,
    fontSize: fs,
    lineHeight: size === 'hero' || size === 'xl' ? fs : fs * 1.08,
    fontVariant: ['tabular-nums'],
    ...(color ? { color } : {}),
  };
}

export type LabelSize = 'lg' | 'md' | 'sm';
const labelSizes: Record<LabelSize, number> = {
  lg: typeScale.labelLg,
  md: typeScale.labelMd,
  sm: typeScale.labelSm,
};
const labelTracks: Record<LabelSize, number> = {
  lg: tracking.lg,
  md: tracking.md,
  sm: tracking.sm,
};

/** t-label-* — Cinzel 600 caps labels */
export function label(size: LabelSize, color?: string): TextStyle {
  const fs = labelSizes[size];
  return {
    fontFamily: fonts.displaySemi,
    fontSize: fs,
    letterSpacing: em(labelTracks[size], fs),
    textTransform: 'uppercase',
    ...(color ? { color } : {}),
  };
}

/** t-eyebrow — 11px Cinzel 600, +0.32em, caps */
export function eyebrow(color?: string): TextStyle {
  return {
    fontFamily: fonts.displaySemi,
    fontSize: 11,
    letterSpacing: em(tracking.eyebrow, 11),
    textTransform: 'uppercase',
    ...(color ? { color } : {}),
  };
}

/** t-title — Cinzel 700, +0.06em */
export function title(fontSize: number, color?: string): TextStyle {
  return {
    fontFamily: fonts.display,
    fontSize,
    letterSpacing: em(tracking.title, fontSize),
    lineHeight: fontSize * 1.08,
    ...(color ? { color } : {}),
  };
}

/** t-body / t-cap — Crimson Pro */
export function body(fontSize: number = typeScale.body, color?: string): TextStyle {
  return {
    fontFamily: fonts.body,
    fontSize,
    ...(color ? { color } : {}),
  };
}
