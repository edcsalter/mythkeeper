// Skia-backed material surfaces — port of styles.css .slab (204–227),
// .slab-recess (220–227) and .parch (232–249). The canvas bleeds past the view
// bounds so outer drop shadows are not clipped; children render above it.

import { useCallback, useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type ViewProps } from 'react-native';
import {
  Box,
  BoxShadow,
  Canvas,
  ColorMatrix,
  FractalNoise,
  Group,
  LinearGradient,
  RadialGradient,
  Rect,
  RoundedRect,
  Shadow,
  rect,
  rrect,
  vec,
} from '@shopify/react-native-skia';

import { alpha, mix } from '@/theme/color';
import { radii } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';

export type SurfaceProps = ViewProps & { radius?: number };

// feColorMatrix saturate(0) — the prototype's noise overlays are grayscale
const DESAT = [
  0.2126, 0.7152, 0.0722, 0, 0, 0.2126, 0.7152, 0.0722, 0, 0, 0.2126, 0.7152,
  0.0722, 0, 0, 0, 0, 0, 1, 0,
];

// CSS box-shadow blur radius ≈ 2× the sigma Skia's blur filters expect
const sigma = (cssBlur: number) => cssBlur / 2;

// deliberate constants inside .parch (styles.css 238, 243) — not skin tokens
const PARCH_SHADE = '#6b4f2a';
const PARCH_VIGNETTE = 'rgba(120,86,40,0.28)';

interface Size {
  w: number;
  h: number;
}

function SurfaceView({
  bleed,
  paint,
  style,
  children,
  onLayout,
  ...rest
}: ViewProps & { bleed: number; paint: (w: number, h: number) => ReactNode }) {
  const [size, setSize] = useState<Size | null>(null);
  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      setSize((s) => (s && s.w === width && s.h === height ? s : { w: width, h: height }));
      onLayout?.(e);
    },
    [onLayout],
  );
  return (
    <View {...rest} onLayout={handleLayout} style={style}>
      {size != null && (
        <Canvas
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: -bleed,
            top: -bleed,
            width: size.w + bleed * 2,
            height: size.h + bleed * 2,
          }}
        >
          <Group transform={[{ translateX: bleed }, { translateY: bleed }]}>
            {paint(size.w, size.h)}
          </Group>
        </Canvas>
      )}
      {children}
    </View>
  );
}

/** Raised carved stone (.slab). Table mode swaps shadows for an accent ring. */
export function Slab({ radius = radii.slab, ...props }: SurfaceProps) {
  const { t, tableMode } = useTheme();
  const paint = (w: number, h: number) => {
    const box = rrect(rect(0, 0, w, h), radius, radius);
    return (
      <>
        <RoundedRect rect={box}>
          {!tableMode && (
            <Shadow dx={0} dy={3} blur={sigma(10)} color={alpha('#000000', 0.45)} />
          )}
          <LinearGradient
            start={vec(0, 0)}
            end={vec(0, h)}
            colors={[mix(t.stone, '#ffffff', 96), t.stone, t.stone2]}
            positions={[0, 0.22, 1]}
          />
        </RoundedRect>
        <Group clip={box}>
          <Rect x={0} y={0} width={w} height={1} color={t.stoneHi} />
          {!tableMode && (
            <Box box={box} color="transparent">
              <BoxShadow dx={0} dy={-3} blur={sigma(6)} color={t.stoneLo} inner />
            </Box>
          )}
          {!tableMode && (
            <RoundedRect
              rect={rrect(rect(0.5, 0.5, w - 1, h - 1), radius, radius)}
              style="stroke"
              strokeWidth={1}
              color={t.stoneEdge}
            />
          )}
          <Rect x={0} y={0} width={w} height={h} opacity={0.5} blendMode="overlay">
            <FractalNoise freqX={0.04} freqY={0.07} octaves={3} />
            <ColorMatrix matrix={DESAT} />
          </Rect>
        </Group>
        {tableMode && (
          <RoundedRect
            rect={rrect(rect(-0.5, -0.5, w + 1, h + 1), radius, radius)}
            style="stroke"
            strokeWidth={1}
            color={alpha(t.accent, 0.28)}
          />
        )}
      </>
    );
  };
  return <SurfaceView bleed={20} paint={paint} {...props} />;
}

/** Inset carving (.slab-recess) — stat wells, ribbons. */
export function SlabRecess({ radius = radii.slab, ...props }: SurfaceProps) {
  const { t, tableMode } = useTheme();
  const paint = (w: number, h: number) => {
    const box = rrect(rect(0, 0, w, h), radius, radius);
    return (
      <>
        <RoundedRect rect={box}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(0, h)}
            colors={[t.stone2, mix(t.stone2, '#000000', 70)]}
          />
        </RoundedRect>
        <Group clip={box}>
          {tableMode ? (
            <Rect x={0} y={0} width={w} height={1} color={t.stoneHi} />
          ) : (
            <>
              <Box box={box} color="transparent">
                <BoxShadow dx={0} dy={2} blur={sigma(6)} color={alpha('#000000', 0.7)} inner />
              </Box>
              <Rect x={0} y={h - 1} width={w} height={1} color={t.stoneHi} />
            </>
          )}
        </Group>
        {tableMode && (
          <RoundedRect
            rect={rrect(rect(-0.5, -0.5, w + 1, h + 1), radius, radius)}
            style="stroke"
            strokeWidth={1}
            color={alpha(t.accent, 0.28)}
          />
        )}
      </>
    );
  };
  return <SurfaceView bleed={2} paint={paint} {...props} />;
}

/** Readable parchment card (.parch). */
export function Parch({ radius = radii.xs, ...props }: SurfaceProps) {
  const { t } = useTheme();
  const paint = (w: number, h: number) => {
    const box = rrect(rect(0, 0, w, h), radius, radius);
    const hi = mix(t.parch, '#ffffff', 92);
    const lo = alpha(mix(t.parch2, PARCH_SHADE, 87), 0.92);
    return (
      <>
        <RoundedRect rect={box} color={t.parch}>
          <Shadow dx={0} dy={4} blur={sigma(14)} color={alpha('#000000', 0.5)} />
        </RoundedRect>
        <Group clip={box}>
          <Rect x={0} y={0} width={w} height={h}>
            <RadialGradient
              c={vec(w, h)}
              r={Math.max(w, h) * 1.2}
              colors={[lo, alpha(lo, 0)]}
              positions={[0, 0.6]}
            />
          </Rect>
          <Rect x={0} y={0} width={w} height={h}>
            <RadialGradient
              c={vec(0, 0)}
              r={Math.max(w * 1.2, h)}
              colors={[hi, alpha(hi, 0)]}
              positions={[0, 0.55]}
            />
          </Rect>
          <Box box={box} color="transparent">
            <BoxShadow dx={0} dy={0} blur={sigma(28)} color={PARCH_VIGNETTE} inner />
          </Box>
          <RoundedRect
            rect={rrect(rect(0.5, 0.5, w - 1, h - 1), radius, radius)}
            style="stroke"
            strokeWidth={1}
            color={t.parchEdge}
          />
          <Rect x={0} y={0} width={w} height={h} opacity={0.35} blendMode="multiply">
            <FractalNoise freqX={0.012} freqY={0.04} octaves={3} />
            <ColorMatrix matrix={DESAT} />
          </Rect>
        </Group>
      </>
    );
  };
  return <SurfaceView bleed={26} paint={paint} {...props} />;
}
