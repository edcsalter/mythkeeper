// Motion inventory — design spec §8. Pure data (durations in ms, cubic-bezier
// control points); apply with Reanimated's Easing.bezier(...). All motion is
// gated by useMotionEnabled() from the ThemeProvider (§7.2 reduced-motion).

export type Bezier = readonly [number, number, number, number];

export const motion = {
  rise: { duration: 500, easing: [0.2, 0.7, 0.2, 1] as Bezier, translateY: 12 },
  sheetUp: { duration: 300, easing: [0.2, 0.8, 0.2, 1] as Bezier, translateY: 24 },
  popIn: { duration: 260, easing: [0.2, 1.3, 0.4, 1] as Bezier, fromScale: 0.92 },
  dimIn: { duration: 260 },
  cardUp: {
    duration: 560,
    easing: [0.2, 1.1, 0.35, 1] as Bezier,
    translateY: 26,
    fromScale: 0.97,
  },
  collapse: { duration: 300, easing: [0.3, 0.8, 0.3, 1] as Bezier },
  swipeSettle: { duration: 260, easing: [0.2, 0.85, 0.2, 1] as Bezier },
  meterFill: { duration: 400, easing: [0.2, 0.7, 0.2, 1] as Bezier },
  stageGlide: { duration: 1200, easing: [0.45, 0, 0.25, 1] as Bezier },
  settleSnap: { duration: 420 },
  topDownHold: { duration: 1400 },
  torchFlicker: { duration: 2600 },
  flameFlicker: { duration: 1700 },
  pulse: { duration: 1100 },
  spin: { duration: 1600 },
} as const;
