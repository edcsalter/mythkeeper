// Rune glyph geometry transcribed verbatim from design/handoff/glyphs.jsx.
// 24x24 grid, stroke-drawn, round caps/joins; the only fills are the two dice
// pips. Do not edit d-strings — they are the visual spec.

export type GlyphName =
  | 'altar'
  | 'd20'
  | 'helm'
  | 'scroll'
  | 'gem'
  | 'dice'
  | 'sword'
  | 'shield'
  | 'heart'
  | 'flame'
  | 'lantern'
  | 'candle'
  | 'snuff'
  | 'feather'
  | 'eye'
  | 'crop'
  | 'upload'
  | 'download'
  | 'check'
  | 'plus'
  | 'minus'
  | 'chevron'
  | 'back'
  | 'close'
  | 'cog'
  | 'link'
  | 'sync'
  | 'book'
  | 'vial'
  | 'coin'
  | 'search'
  | 'tag'
  | 'filter'
  | 'users';

export interface GlyphDef {
  paths: string[];
  circles?: { cx: number; cy: number; r: number; filled?: boolean }[];
}

export const GLYPHS: Record<GlyphName, GlyphDef> = {
  // navigation
  altar: {
    paths: [
      'M4 20h16M6 20v-6h12v6M9 14V9a3 3 0 0 1 6 0v5',
      'M12 6V2M9.5 3.5 12 2l2.5 1.5',
    ],
  },
  d20: {
    paths: [
      'M12 2 3 7.5v9L12 22l9-5.5v-9L12 2Z',
      'M12 2 6.5 12 12 22M12 2l5.5 10L12 22M3 7.5 6.5 12 3 16.5M21 7.5 17.5 12 21 16.5M6.5 12h11',
    ],
  },
  helm: {
    paths: [
      'M6 4h12v7a6 6 0 0 1-6 6 6 6 0 0 1-6-6V4Z',
      'M12 4v13M6 8h12M9.5 20.5 12 17l2.5 3.5',
    ],
  },
  scroll: {
    paths: [
      'M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7',
      'M7 4a2 2 0 0 0-2 2 2 2 0 0 0 2 2h2M9 11h7M9 15h7',
    ],
  },
  gem: {
    paths: ['M12 2 4 9l8 13 8-13-8-7Z', 'M4 9h16M9 4l-3 5 6 13M15 4l3 5-6 13'],
  },
  // actions / meta
  dice: {
    paths: ['M12 2 3 7v10l9 5 9-5V7l-9-5Z', 'm3 7 9 5 9-5M12 12v10'],
    circles: [
      { cx: 8, cy: 9.5, r: 0.9, filled: true },
      { cx: 12, cy: 11.6, r: 0.9, filled: true },
    ],
  },
  sword: {
    paths: ['M18 3 9 12l-2 2M14.5 6.5 20 1M6 14l-3 3 1 3 3-3M7 15l2 2M4.5 19.5 2 22'],
  },
  shield: {
    paths: ['M12 2 5 5v6c0 5 3 8 7 9 4-1 7-4 7-9V5l-7-3Z', 'M12 7v8M8.5 11h7'],
  },
  heart: {
    paths: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z'],
  },
  flame: {
    paths: [
      'M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1.5-1-2.5-1-2.5M12 22a6 6 0 0 1-6-6c0-3 2-4 2-7 2 2 2 3 4 3',
    ],
  },
  lantern: {
    paths: [
      'M9 3h6M12 3v2.5M7.5 7h9l-1 11.5a1.5 1.5 0 0 1-1.5 1.4h-3a1.5 1.5 0 0 1-1.5-1.4L7.5 7Z',
      'M12 9.5c.9 1.3-1 2-1 3.6a1.4 1.4 0 0 0 2.8 0c0-.8-.5-1.3-.5-1.3',
    ],
  },
  candle: {
    paths: [
      'M9.5 9h5v10.5h-5zM7 19.5h10',
      'M12 9c.9-1.4-1-2.1-1-4 0 0 2 .8 2 2.5A1.2 1.2 0 0 1 12 9Z',
    ],
  },
  snuff: {
    paths: [
      'M12 4c.9 3.2-2.4 4.2-2.4 7.4a2.4 2.4 0 0 0 4.8 0c0-1.1-.7-1.9-.7-1.9',
      'M4 4l16 16',
    ],
  },
  feather: {
    paths: ['M20 4C9 4 5 11 5 16l3-3M20 4c0 7-5 13-12 13M20 4 9 15M5 20l3-3'],
  },
  eye: {
    paths: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z', 'M12 9v6M9 12h6'],
  },
  crop: {
    paths: ['M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14'],
  },
  upload: {
    paths: ['M12 16V4M8 8l4-4 4 4M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3'],
  },
  download: {
    paths: ['M12 4v12M8 12l4 4 4-4M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3'],
  },
  check: { paths: ['M4 12.5 9.5 18 20 6'] },
  plus: { paths: ['M12 4v16M4 12h16'] },
  minus: { paths: ['M4 12h16'] },
  chevron: { paths: ['M9 4l8 8-8 8'] },
  back: { paths: ['M15 4l-8 8 8 8'] },
  close: { paths: ['M5 5l14 14M19 5 5 19'] },
  cog: {
    paths: ['M12 2v3M12 19v3M22 12h-3M5 12H2M19 5l-2 2M7 17l-2 2M19 19l-2-2M7 7 5 5'],
    circles: [{ cx: 12, cy: 12, r: 3.5 }],
  },
  link: {
    paths: ['M9 15l6-6M8 12l-2 2a3 3 0 0 0 4 4l2-2M16 12l2-2a3 3 0 0 0-4-4l-2 2'],
  },
  sync: {
    paths: ['M4 12a8 8 0 0 1 13-6l2 2M20 12a8 8 0 0 1-13 6l-2-2M17 4v4h-4M7 20v-4h4'],
  },
  book: {
    paths: [
      'M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4V4ZM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7V4Z',
    ],
  },
  vial: {
    paths: ['M9 2h6M10 2v7l-4 8a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-4-8V2M7.5 14h9'],
  },
  coin: {
    paths: ['M12 7v10M9.5 9.5h3.5a1.5 1.5 0 0 1 0 3H10a1.5 1.5 0 0 0 0 3h4'],
    circles: [{ cx: 12, cy: 12, r: 9 }],
  },
  search: {
    paths: ['M10.5 3.5 15 6v5l-4.5 2.5L6 11V6l4.5-2.5Z', 'm14.5 12.5 5 5'],
  },
  tag: {
    paths: ['M3.5 11.5V4.5a1 1 0 0 1 1-1h7l8.5 8.5-8 8-8.5-8.5Z', 'M7.5 7.5h.01'],
  },
  filter: {
    paths: ['M3 5h18l-7 8v6l-4-2.5V13L3 5Z'],
  },
  users: {
    paths: [
      'M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z',
      'M3.5 19.5c.5-3.4 2.8-5.2 5.5-5.2s5 1.8 5.5 5.2',
      'M16 5.6a3 3 0 0 1 0 5.6M17.5 14.6c1.9.5 3 2 3.3 4.1',
    ],
  },
};
