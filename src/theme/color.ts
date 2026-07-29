// Color math for the token system. The prototype leans on CSS
// `color-mix(in oklab, a X%, b)` — mix() reproduces that in OKLab so derived
// surface colors (bevels, tints, die material) match the web prototype.

export type Rgba = { r: number; g: number; b: number; a: number };

export function parseColor(c: string): Rgba {
  const s = c.trim();
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    const n = (i: number, len: number) => parseInt(hex.slice(i, i + len), 16);
    if (hex.length === 3) {
      return { r: n(0, 1) * 17, g: n(1, 1) * 17, b: n(2, 1) * 17, a: 1 };
    }
    return {
      r: n(0, 2),
      g: n(2, 2),
      b: n(4, 2),
      a: hex.length === 8 ? n(6, 2) / 255 : 1,
    };
  }
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const parts = m[1].split(',').map((p) => parseFloat(p));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  }
  throw new Error(`parseColor: unsupported color "${c}"`);
}

export function toCss({ r, g, b, a }: Rgba): string {
  const ri = Math.round(r);
  const gi = Math.round(g);
  const bi = Math.round(b);
  if (a >= 1) {
    const h = (v: number) => v.toString(16).padStart(2, '0');
    return `#${h(ri)}${h(gi)}${h(bi)}`;
  }
  return `rgba(${ri},${gi},${bi},${+a.toFixed(3)})`;
}

// sRGB <-> OKLab (Björn Ottosson's reference constants)
const srgbToLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const linearToSrgb = (v: number) => {
  const c = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, c * 255));
};

function rgbToOklab({ r, g, b }: Rgba): [number, number, number] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToRgb(L: number, A: number, B: number, alpha: number): Rgba {
  const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3);
  const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3);
  const s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
  return {
    r: linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    a: alpha,
  };
}

/**
 * CSS `color-mix(in oklab, a pct%, b)`. Mixing toward 'transparent' follows the
 * design spec's RN mapping: the color keeps its own hue at pct% opacity.
 */
export function mix(a: string, b: string, pct: number): string {
  const t = pct / 100;
  if (b === 'transparent') return alpha(a, t);
  if (a === 'transparent') return alpha(b, 1 - t);
  const ca = parseColor(a);
  const cb = parseColor(b);
  const [la, aa, ba] = rgbToOklab(ca);
  const [lb, ab, bb] = rgbToOklab(cb);
  const lerp = (x: number, y: number) => x * t + y * (1 - t);
  const out = oklabToRgb(lerp(la, lb), lerp(aa, ab), lerp(ba, bb), lerp(ca.a, cb.a));
  return toCss(out);
}

/** color at the given opacity (0..1), preserving an existing alpha by multiplying. */
export function alpha(c: string, a: number): string {
  const p = parseColor(c);
  return toCss({ ...p, a: p.a * a });
}
