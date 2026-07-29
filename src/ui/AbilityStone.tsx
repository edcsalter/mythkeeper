// AbilityStone — hexagonal ability cell (ui.jsx 138-196). Hex fill, hatch,
// ring and pressed wash are Skia-drawn inside the clip path.

import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BlurMaskFilter,
  Canvas,
  Group,
  LinearGradient,
  Path,
  Rect,
  Skia,
  vec,
} from '@shopify/react-native-skia';

import { Glyph } from '@/glyphs/Glyph';
import { alpha, mix } from '@/theme/color';
import { spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { em, fonts } from '@/theme/typography';

// polygon(50% 0, 93% 25, 93% 75, 50% 100, 7% 75, 7% 25)
const HEX: ReadonlyArray<readonly [number, number]> = [
  [0.5, 0],
  [0.93, 0.25],
  [0.93, 0.75],
  [0.5, 1],
  [0.07, 0.75],
  [0.07, 0.25],
];
// canvas bleed for the highlight glow (0 0 14px rune-glow)
const PAD = 14;
// repeating-linear-gradient(135deg, ...) — 12px period along the down-right diagonal
const HATCH_STEP = 12 / Math.SQRT2;

export function AbilityStone({
  ab,
  score,
  onAdjust,
  onRoll,
  onPick,
  highlight,
}: {
  ab: string;
  score: number | null;
  onAdjust?: (d: 1 | -1) => void;
  onRoll?: (ab: string) => void;
  onPick?: (ab: string) => void;
  highlight?: boolean;
}) {
  const { t } = useTheme();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [pressed, setPressed] = useState(false);

  const empty = score == null;
  const mod = score == null ? 0 : Math.floor((score - 10) / 2);
  const modStr = mod >= 0 ? `+${mod}` : `−${-mod}`;

  const path = useMemo(() => {
    if (!size) return null;
    const p = Skia.Path.Make();
    HEX.forEach(([px, py], i) => {
      const x = PAD + px * size.w;
      const y = PAD + py * size.h;
      if (i === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    });
    p.close();
    return p;
  }, [size]);

  const tapHandler = onAdjust ? undefined : (onPick ?? onRoll);

  return (
    <View
      style={styles.cell}
      onLayout={(e) =>
        setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
      }
    >
      {size && path ? (
        <Canvas
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: -PAD,
            top: -PAD,
            width: size.w + PAD * 2,
            height: size.h + PAD * 2,
          }}
        >
          {highlight ? (
            <Path path={path} color={t.runeGlow}>
              <BlurMaskFilter blur={7} style="normal" />
            </Path>
          ) : null}
          <Group clip={path}>
            <Rect x={PAD} y={PAD} width={size.w} height={size.h}>
              {empty ? (
                <LinearGradient
                  start={vec(PAD, PAD)}
                  end={vec(PAD + HATCH_STEP, PAD + HATCH_STEP)}
                  mode="repeat"
                  colors={[
                    alpha('#000000', 0.28),
                    alpha('#000000', 0.28),
                    alpha('#ffffff', 0.03),
                    alpha('#ffffff', 0.03),
                  ]}
                  positions={[0, 0.5, 0.5, 1]}
                />
              ) : (
                <LinearGradient
                  start={vec(0, PAD)}
                  end={vec(0, PAD + size.h)}
                  colors={[mix(t.stone, '#ffffff', 95), t.stone2]}
                />
              )}
            </Rect>
            {/* stroke is clipped to the hex: width 2|4 reads as a 1|2px inner ring */}
            <Path
              path={path}
              style="stroke"
              strokeWidth={highlight ? 4 : 2}
              color={highlight ? t.accent : t.stoneEdge}
            />
            {pressed ? (
              <Rect x={PAD} y={PAD} width={size.w} height={size.h} color={alpha(t.accent, 0.16)} />
            ) : null}
          </Group>
        </Canvas>
      ) : null}

      <View pointerEvents="none" style={styles.content}>
        <Text style={[styles.code, { color: t.accent }]}>{ab}</Text>
        <Text
          style={[
            styles.score,
            empty
              ? { color: t.chromeFaint }
              : {
                  color: t.chromeText,
                  textShadowColor: alpha('#000000', 0.6),
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 3,
                },
          ]}
        >
          {empty ? '—' : score}
        </Text>
        {empty ? (
          <Text style={[styles.hint, { color: highlight ? t.accent : t.chromeFaint }]}>
            {highlight ? 'place' : 'empty'}
          </Text>
        ) : (
          <Text style={[styles.mod, { color: mod >= 0 ? t.accent2 : t.danger }]}>{modStr}</Text>
        )}
      </View>

      {onAdjust ? (
        <View style={[StyleSheet.absoluteFill, styles.adjustColumn]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Increase ${ab}`}
            onPress={() => onAdjust(1)}
            style={styles.adjustHalf}
          >
            <Glyph name="plus" size={12} color={t.chromeFaint} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Decrease ${ab}`}
            onPress={() => onAdjust(-1)}
            style={styles.adjustHalf}
          >
            <Glyph name="minus" size={12} color={t.chromeFaint} />
          </Pressable>
        </View>
      ) : null}

      {tapHandler ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={(onPick ? 'Assign ' : 'Roll ') + ab}
          onPress={() => tapHandler(ab)}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { aspectRatio: 1 / 1.08 },
  content: {
    ...StyleSheet.absoluteFillObject,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  code: {
    fontFamily: fonts.displaySemi,
    fontSize: 9.5,
    letterSpacing: em(0.14, 9.5),
    textTransform: 'uppercase',
  },
  score: {
    fontFamily: fonts.numeral,
    fontSize: 26,
    lineHeight: 26,
    fontVariant: ['tabular-nums'],
  },
  hint: {
    fontFamily: fonts.displaySemi,
    fontSize: 9,
    letterSpacing: em(0.1, 9),
    textTransform: 'uppercase',
  },
  mod: { fontFamily: fonts.bodySemi, fontSize: 12 },
  adjustColumn: { justifyContent: 'space-between' },
  adjustHalf: {
    flex: 1,
    minHeight: spacing.tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
