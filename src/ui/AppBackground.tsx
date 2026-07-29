// Full-screen skin atmosphere + layered stone noise (styles.css .mk-app::before
// / ::after). Renders behind children on every screen.

import React, { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  Canvas,
  ColorMatrix,
  Fill,
  FractalNoise,
  RadialGradient,
  Rect,
  vec,
} from '@shopify/react-native-skia';

import { alpha } from '@/theme/color';
import { useTheme } from '@/theme/ThemeProvider';

// feColorMatrix type="saturate" values="0" — coarse noise is desaturated
const DESATURATE = [
  0.2126, 0.7152, 0.0722, 0, 0, 0.2126, 0.7152, 0.0722, 0, 0, 0.2126, 0.7152,
  0.0722, 0, 0, 0, 0, 0, 1, 0,
];

/** CSS elliptical radial-gradient: rx/ry as an x-radius gradient scaled in y. */
function Ellipse({
  cx,
  cy,
  rx,
  ry,
  colors,
  positions,
  width,
  height,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  colors: string[];
  positions: number[];
  width: number;
  height: number;
}) {
  return (
    <Rect x={0} y={0} width={width} height={height}>
      <RadialGradient
        c={vec(cx, cy)}
        r={rx}
        origin={vec(cx, cy)}
        transform={[{ scaleY: ry / rx }]}
        colors={colors}
        positions={positions}
      />
    </Rect>
  );
}

export function AppBackground({ children }: { children: ReactNode }) {
  const { t } = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
  };
  const { w, h } = size;

  return (
    <View style={[styles.root, { backgroundColor: t.bg1 }]} onLayout={onLayout}>
      {w > 0 && h > 0 && (
        <Canvas style={styles.canvas} pointerEvents="none">
          <Fill color={t.bg1} />
          {/* edge vignette — pushes the walls back into shadow */}
          <Ellipse
            cx={w * 0.5}
            cy={h * 0.42}
            rx={w * 1.12}
            ry={h * 0.96}
            colors={[alpha('#000000', 0), alpha('#000000', 0.42), alpha('#000000', 0.62)]}
            positions={[0.52, 0.84, 1]}
            width={w}
            height={h}
          />
          {/* deep floor void for grounding */}
          <Ellipse
            cx={w * 0.5}
            cy={h * 1.22}
            rx={w * 1.5}
            ry={h * 1.05}
            colors={[t.bg0, alpha(t.bg0, 0)]}
            positions={[0, 0.64]}
            width={w}
            height={h}
          />
          {/* cool arcane counter-glow rising from the floor */}
          <Ellipse
            cx={w * 0.5}
            cy={h * 1.08}
            rx={w * 1.2}
            ry={h * 0.6}
            colors={[alpha(t.accent2, 0.1), alpha(t.accent2, 0)]}
            positions={[0, 0.6]}
            width={w}
            height={h}
          />
          {/* torch/accent glow from the top */}
          <Ellipse
            cx={w * 0.5}
            cy={h * -0.02}
            rx={w * 0.88}
            ry={h * 0.5}
            colors={[alpha(t.accent, 0.2), alpha(t.accent, 0)]}
            positions={[0, 0.58]}
            width={w}
            height={h}
          />
          {/* coarse cloudy turbulence reads as uneven carved rock */}
          <Rect x={0} y={0} width={w} height={h} opacity={0.62} blendMode="softLight">
            <FractalNoise freqX={0.009} freqY={0.014} octaves={4} seed={7} />
            <ColorMatrix matrix={DESATURATE} />
          </Rect>
          {/* fine high-frequency grain reads as stone tooth */}
          <Rect x={0} y={0} width={w} height={h} opacity={0.62} blendMode="softLight">
            <FractalNoise freqX={0.9} freqY={0.9} octaves={2} />
          </Rect>
        </Canvas>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  canvas: { ...StyleSheet.absoluteFillObject },
});
