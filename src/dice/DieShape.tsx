// MkDieSilhouette / MkCyclingDie port (dice-integration.jsx 9–74): svg polygon
// silhouettes of the real solids over a radial skin-tinted die material.
// Shape point data transcribed verbatim from the prototype.

import React, { useEffect, useId, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Defs, Ellipse, Line, Polygon, RadialGradient, Stop } from 'react-native-svg';

import type { DieSides } from '@/dice/core';
import { mix } from '@/theme/color';
import { dieMaterial } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts } from '@/theme/typography';

type Seam = readonly [number, number, number, number];

interface ShapeSpec {
  outer: string;
  front?: string;
  inner?: string;
  seams: readonly Seam[];
  numCY: number;
  font: number;
}

const MKDI_D20 = (() => {
  const CX = 50;
  const CY = 50;
  const outer = Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 36 - 90) * Math.PI) / 180;
    return [CX + 44 * Math.cos(a), CY + 44 * Math.sin(a)] as const;
  });
  const inner = Array.from({ length: 5 }, (_, i) => {
    const a = ((i * 72 - 54) * Math.PI) / 180;
    return [CX + 20 * Math.cos(a), CY + 20 * Math.sin(a)] as const;
  });
  const pts = (arr: readonly (readonly [number, number])[]) =>
    arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const seams: Seam[] = inner.map(([ix, iy], i) => [
    ix,
    iy,
    outer[i * 2 + 1]![0],
    outer[i * 2 + 1]![1],
  ]);
  return { outer: pts(outer), inner: pts(inner), seams };
})();

const MKDI_SHAPES: Record<4 | 6 | 8 | 10 | 12 | 20, ShapeSpec> = {
  4: {
    outer: '50,8 92,88 8,88',
    seams: [
      [50, 8, 50, 60],
      [8, 88, 50, 60],
      [92, 88, 50, 60],
    ],
    numCY: 64,
    font: 26,
  },
  6: { outer: '16,16 84,16 84,84 16,84', seams: [], numCY: 50, font: 36 },
  8: {
    outer: '50,4 88,30 88,70 50,96 12,70 12,30',
    seams: [
      [12, 30, 88, 30],
      [12, 70, 88, 70],
      [50, 4, 50, 30],
      [50, 96, 50, 70],
    ],
    numCY: 50,
    font: 36,
  },
  10: {
    outer: '50,5 87,37 68,73 50,95 32,73 13,37',
    front: '50,5 87,37 50,58 13,37',
    seams: [
      [50, 58, 68, 73],
      [50, 58, 32, 73],
      [50, 58, 50, 95],
    ],
    numCY: 38,
    font: 30,
  },
  12: {
    outer: '50,4 89,31 75,92 25,92 11,31',
    seams: [
      [50, 4, 50, 34],
      [11, 31, 36, 48],
      [89, 31, 64, 48],
      [36, 48, 64, 48],
      [36, 48, 25, 92],
      [64, 48, 75, 92],
    ],
    numCY: 62,
    font: 28,
  },
  20: {
    outer: MKDI_D20.outer,
    inner: MKDI_D20.inner,
    seams: MKDI_D20.seams,
    numCY: 51,
    font: 34,
  },
};

// d100 rolls as a percentile d10 pair (§6.4) — its silhouette is the d10
const specFor = (sides: DieSides): ShapeSpec => MKDI_SHAPES[sides === 100 ? 10 : sides];

function Silhouette({ sides, size }: { sides: DieSides; size: number }) {
  const { t } = useTheme();
  const gradId = 'mkdi' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const sh = specFor(sides);
  const mat = useMemo(() => {
    const m = dieMaterial(t);
    return {
      hi: m.hi,
      base: m.base,
      deep: mix(m.base, '#000000', 34), // --mkdi-die-deep
      stroke: mix(t.accent2, '#101010', 60), // --mkdi-die-stroke
      front: mix(t.accent2, 'transparent', 16), // --mkdi-die-front
    };
  }, [t]);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={gradId} gradientUnits="userSpaceOnUse" cx={36} cy={30} r={64}>
          <Stop offset="0%" stopColor={mat.hi} />
          <Stop offset="42%" stopColor={mat.base} />
          <Stop offset="100%" stopColor={mat.deep} />
        </RadialGradient>
      </Defs>
      <Polygon
        points={sh.outer}
        fill={`url(#${gradId})`}
        stroke={mat.stroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      {sh.front ? (
        <Polygon
          points={sh.front}
          fill={mat.front}
          stroke={mat.stroke}
          strokeWidth={1.2}
          opacity={0.7}
        />
      ) : null}
      {sh.inner ? (
        <Polygon points={sh.inner} fill="none" stroke={mat.stroke} strokeWidth={1.4} opacity={0.5} />
      ) : null}
      {sh.seams.map((l, i) => (
        <Line
          key={i}
          x1={l[0]}
          y1={l[1]}
          x2={l[2]}
          y2={l[3]}
          stroke={mat.stroke}
          strokeWidth={1}
          opacity={0.34}
        />
      ))}
      {/* fixed specular highlight from the prototype — deliberately unthemed */}
      <Ellipse cx={36} cy={28} rx={10} ry={7} fill="#fff" fillOpacity={0.16} />
    </Svg>
  );
}

function FaceNumeral({
  sides,
  size,
  value,
  cycling,
}: {
  sides: DieSides;
  size: number;
  value: number;
  cycling?: boolean;
}) {
  const { t } = useTheme();
  const sh = specFor(sides);
  const fs = sh.font * (size / 120);
  const lineHeight = fs * 1.2;
  return (
    <Text
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: (sh.numCY / 100) * size - lineHeight / 2,
        textAlign: 'center',
        fontFamily: fonts.numeral,
        fontSize: fs,
        lineHeight,
        fontVariant: ['tabular-nums'],
        color: cycling ? t.accent : t.chromeText,
        textShadowColor: cycling ? t.runeGlow : 'rgba(0,0,0,0.6)',
        textShadowOffset: cycling ? { width: 0, height: 0 } : { width: 0, height: 1 },
        textShadowRadius: cycling ? 11 : 2,
        pointerEvents: 'none',
      }}
    >
      {value}
    </Text>
  );
}

export function DieShape({
  sides,
  value,
  size = 120,
}: {
  sides: DieSides;
  value?: number | null;
  size?: number;
}) {
  return (
    <View style={{ width: size, height: size }}>
      <Silhouette sides={sides} size={size} />
      {value != null ? <FaceNumeral sides={sides} size={size} value={value} /> : null}
    </View>
  );
}

/** Cycles random faces while active (gold, glowing); locks to value on settle. */
export function CyclingDie({
  sides,
  active,
  value,
  size = 120,
  interval = 75,
}: {
  sides: DieSides;
  active: boolean;
  value: number | null;
  size?: number;
  interval?: number;
}) {
  const [n, setN] = useState<number | null>(value);
  useEffect(() => {
    if (!active) {
      setN(value);
      return;
    }
    const face = () => 1 + Math.floor(Math.random() * sides);
    setN(face());
    const id = setInterval(() => setN(face()), interval);
    return () => clearInterval(id);
  }, [active, value, sides, interval]);
  const shown = active ? n : value;
  return (
    <View style={{ width: size, height: size }}>
      <Silhouette sides={sides} size={size} />
      {shown != null ? (
        <FaceNumeral sides={sides} size={size} value={shown} cycling={active} />
      ) : null}
    </View>
  );
}
