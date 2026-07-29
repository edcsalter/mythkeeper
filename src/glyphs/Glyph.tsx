// Rune glyph renderer — RN port of glyphs.jsx <Glyph>. RN has no CSS
// currentColor, so `color` is a required prop.

import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { GLYPHS, type GlyphName } from './paths';

export type { GlyphName };

export function Glyph({
  name,
  size = 24,
  stroke = 1.6,
  color,
  style,
}: {
  name: GlyphName;
  size?: number;
  stroke?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
}) {
  const def = GLYPHS[name];
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {def.paths.map((d, i) => (
        <Path key={i} d={d} />
      ))}
      {def.circles?.map((c, i) =>
        c.filled ? (
          <Circle key={`c${i}`} cx={c.cx} cy={c.cy} r={c.r} fill={color} stroke="none" />
        ) : (
          <Circle key={`c${i}`} cx={c.cx} cy={c.cy} r={c.r} />
        ),
      )}
    </Svg>
  );
}
