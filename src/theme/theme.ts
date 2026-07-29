// Design tokens lifted verbatim from design/handoff/styles.css (:root + skin
// blocks). One token set, five Realm Skins; Table mode is a modifier layer.
// Nothing else in the app may hardcode a color, spacing, or radius value.

import { mix } from './color';

export type SkinId = 'dungeon' | 'castle' | 'forest' | 'swamp' | 'desert';

export interface ThemeTokens {
  bg0: string;
  bg1: string;
  stone: string;
  stone2: string;
  stoneHi: string;
  stoneLo: string;
  stoneEdge: string;
  parch: string;
  parch2: string;
  parchEdge: string;
  ink: string;
  ink2: string;
  accent: string;
  accent2: string;
  accentInk: string;
  danger: string;
  gold: string;
  runeGlow: string;
  chromeText: string;
  chromeDim: string;
  chromeFaint: string;
  success: string;
  onAccent2: string;
  parchInkSoft: string;
  parchLine: string;
  hairline: string;
}

// styles.css :root — the DUNGEON skin is the default token set
const dungeon: ThemeTokens = {
  bg0: '#0d0a06',
  bg1: '#15110b',
  stone: '#29241d',
  stone2: '#211d17',
  stoneHi: 'rgba(255,226,178,0.10)',
  stoneLo: 'rgba(0,0,0,0.66)',
  stoneEdge: 'rgba(0,0,0,0.55)',
  parch: '#e7d7b0',
  parch2: '#dbc79b',
  parchEdge: '#b8a374',
  ink: '#2c2114',
  ink2: '#5a4a32',
  accent: '#eca23c',
  accent2: '#5ec8b6',
  accentInk: '#1c1409',
  danger: '#c2412f',
  gold: '#c9a24b',
  runeGlow: 'rgba(236,162,60,0.55)',
  chromeText: '#ecdcc0',
  chromeDim: '#c0b08e',
  chromeFaint: '#988663',
  success: '#3c7a4a',
  onAccent2: '#08211c',
  parchInkSoft: '#7a5a2e',
  parchLine: '#c2ab78',
  hairline: 'rgba(255,255,255,0.10)',
};

// Skin blocks override a subset; unlisted tokens inherit the dungeon values
// (matches the CSS cascade in styles.css lines 74–117).
export const SKINS: Record<SkinId, ThemeTokens> = {
  dungeon,
  castle: {
    ...dungeon,
    bg0: '#1a130b',
    bg1: '#241a10',
    stone: '#3a2c1b',
    stone2: '#2f2316',
    stoneHi: 'rgba(255,235,190,0.14)',
    stoneLo: 'rgba(0,0,0,0.55)',
    parch: '#f1e6c6',
    parch2: '#e8d8af',
    parchEdge: '#cdb37e',
    ink: '#34250f',
    accent: '#e0b146',
    accent2: '#9d2438',
    accentInk: '#251603',
    danger: '#9d2438',
    gold: '#e0b146',
    runeGlow: 'rgba(224,177,70,0.55)',
    chromeText: '#f3e6c5',
    chromeDim: '#cdb88c',
    chromeFaint: '#97825b',
    success: '#4a7a3e',
    onAccent2: '#f6e7c8',
    parchInkSoft: '#8a6a34',
    parchLine: '#cdb37e',
    hairline: 'rgba(255,240,210,0.12)',
  },
  forest: {
    ...dungeon,
    bg0: '#0a120c',
    bg1: '#101c14',
    stone: '#243121',
    stone2: '#1c271a',
    stoneHi: 'rgba(210,255,190,0.10)',
    stoneLo: 'rgba(0,0,0,0.6)',
    parch: '#e6ddc0',
    parch2: '#d8cca6',
    parchEdge: '#aeb083',
    ink: '#232a16',
    accent: '#84c25a',
    accent2: '#e0a93c',
    accentInk: '#11200a',
    danger: '#c2542f',
    gold: '#c8a64f',
    runeGlow: 'rgba(132,194,90,0.5)',
    chromeText: '#e4ecd2',
    chromeDim: '#b3c49d',
    chromeFaint: '#899b75',
    success: '#4e8a3a',
    onAccent2: '#221604',
    parchInkSoft: '#6f6a34',
    parchLine: '#aeb083',
    hairline: 'rgba(220,255,200,0.10)',
  },
  swamp: {
    ...dungeon,
    bg0: '#090f0c',
    bg1: '#101813',
    stone: '#1f2a21',
    stone2: '#18211b',
    stoneHi: 'rgba(180,220,170,0.07)',
    stoneLo: 'rgba(0,0,0,0.7)',
    parch: '#d7d3b2',
    parch2: '#c7c39f',
    parchEdge: '#9aa07a',
    ink: '#232719',
    accent: '#7d9a48',
    accent2: '#9d86c6',
    accentInk: '#10150a',
    danger: '#a85a3a',
    gold: '#a9a05a',
    runeGlow: 'rgba(157,134,198,0.5)',
    chromeText: '#dde2cc',
    chromeDim: '#a8b698',
    chromeFaint: '#87977a',
    success: '#6e8a3a',
    onAccent2: '#efeaf6',
    parchInkSoft: '#6a6238',
    parchLine: '#9aa07a',
    hairline: 'rgba(210,225,200,0.09)',
  },
  desert: {
    ...dungeon,
    bg0: '#140d05',
    bg1: '#20160b',
    stone: '#3c2e1c',
    stone2: '#322615',
    stoneHi: 'rgba(255,228,170,0.13)',
    stoneLo: 'rgba(0,0,0,0.5)',
    parch: '#efe2bf',
    parch2: '#e4d3a6',
    parchEdge: '#cbb079',
    ink: '#3a2912',
    accent: '#e6a93a',
    accent2: '#cf6f3c',
    accentInk: '#2a1804',
    danger: '#c2542f',
    gold: '#e0bb55',
    runeGlow: 'rgba(230,169,58,0.55)',
    chromeText: '#f3e4c2',
    chromeDim: '#d2b889',
    chromeFaint: '#9c855b',
    success: '#4e7a3c',
    onAccent2: '#2a1804',
    parchInkSoft: '#8a6a34',
    parchLine: '#cbb079',
    hairline: 'rgba(255,235,200,0.12)',
  },
};

// Table mode: brighter text tokens over the active skin (styles.css 556–560).
// Numerals additionally scale by tableNumeralScale; slabs get accent outlines.
export const TABLE_OVERRIDES: Partial<ThemeTokens> = {
  chromeText: '#fdf4e2',
  chromeDim: '#e7d8b6',
  chromeFaint: '#c3b28d',
  ink: '#181006',
  ink2: '#382a14',
};
export const tableNumeralScale = 1.18;

export function themeFor(skin: SkinId, tableMode: boolean): ThemeTokens {
  const base = SKINS[skin];
  return tableMode ? { ...base, ...TABLE_OVERRIDES } : base;
}

// 3D/fallback die material derives from the skin (styles.css 448–454)
export function dieMaterial(t: ThemeTokens) {
  return {
    base: mix(t.accent2, '#0c1a17', 64),
    hi: mix(t.accent2, '#ffffff', 40),
    edge: mix(t.accent2, '#000000', 30),
    ink: t.accent,
  };
}

// spacing — 8-pt scale (styles.css :root --s-*)
export const spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
  gutter: 16,
  tapMin: 44,
} as const;

// shape — radius scale
export const radii = {
  xs: 3,
  sm: 5,
  md: 8,
  lg: 12,
  pill: 999,
  slab: 5,
  card: 4,
  basin: 14,
  sheet: 18,
} as const;

// Fixed, parchment-legible tag hues — deliberately NOT skin-tokened so
// category colour stays constant (roster-data.jsx TAG_HUE).
export const TAG_HUE = {
  ancestry: '#3f7d54',
  class: '#b07424',
  align: '#5658a0',
  system: '#7a6a34',
  custom: '#9a4a72',
} as const;
