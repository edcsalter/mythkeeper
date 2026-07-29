// HpControl — out-of-combat HP panel (ui.jsx 200-268): drag the bar to set,
// tap the numeral to type exact. HP always clamps 0..hpMax.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  Easing,
  runOnJS,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  BlurMaskFilter,
  Canvas,
  Circle,
  Group,
  LinearGradient,
  RadialGradient,
  Rect,
  RoundedRect,
  rect,
  rrect,
  vec,
} from '@shopify/react-native-skia';

import { Glyph } from '@/glyphs/Glyph';
import { alpha, mix } from '@/theme/color';
import { motion } from '@/theme/motion';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { SlabRecess } from '@/ui/Surface';
import { fonts, label, numeral, typeScale } from '@/theme/typography';

// canvas bleed: fill glow + thumb overhang at 0%/100%
const PAD = 16;
const HIT_H = 28;
const TRACK_H = 12;
const THUMB_R = 12;

export function HpControl({
  hp,
  hpMax,
  setHp,
}: {
  hp: number;
  hpMax: number;
  setHp: (v: number) => void;
}) {
  const { t, motionEnabled } = useTheme();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [trackW, setTrackW] = useState(0);

  const low = hpMax > 0 && hp / hpMax <= 0.25;
  const frac = hpMax > 0 ? Math.max(0, Math.min(1, hp / hpMax)) : 0;

  const pct = useSharedValue(frac);
  const dragging = useSharedValue(false);

  useEffect(() => {
    if (dragging.value || !motionEnabled) {
      pct.value = frac;
    } else {
      // prototype: width/left .25s cubic-bezier(.2,.7,.2,1) when not dragging
      const [x1, y1, x2, y2] = motion.meterFill.easing;
      pct.value = withTiming(frac, { duration: 250, easing: Easing.bezier(x1, y1, x2, y2) });
    }
  }, [frac, motionEnabled, pct, dragging]);

  const applyHp = useCallback(
    (n: number) => setHp(Math.max(0, Math.min(hpMax, n))),
    [setHp, hpMax],
  );

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .onBegin((e) => {
          dragging.value = true;
          if (trackW > 0) {
            const p = Math.max(0, Math.min(1, e.x / trackW));
            runOnJS(applyHp)(Math.round(p * hpMax));
          }
        })
        .onUpdate((e) => {
          if (trackW > 0) {
            const p = Math.max(0, Math.min(1, e.x / trackW));
            runOnJS(applyHp)(Math.round(p * hpMax));
          }
        })
        .onFinalize(() => {
          dragging.value = false;
        }),
    [trackW, hpMax, applyHp, dragging],
  );

  const commitDraft = () => {
    const n = parseInt(draft, 10);
    if (!Number.isNaN(n)) applyHp(n);
    setEditing(false);
  };

  const trackY = PAD + (HIT_H - TRACK_H) / 2;
  const cy = PAD + HIT_H / 2;
  const fillW = useDerivedValue(() => trackW * pct.value, [trackW]);
  const thumbX = useDerivedValue(() => PAD + trackW * pct.value, [trackW]);
  // radial highlight centred at 50% / 32% of the thumb
  const thumbC = useDerivedValue(
    () => vec(PAD + trackW * pct.value, cy - THUMB_R * 2 * 0.18),
    [trackW],
  );

  return (
    <SlabRecess radius={6} style={styles.panel}>
      <View style={styles.header}>
        <Glyph name="heart" size={16} color={t.danger} />
        <Text style={[label('lg', t.chromeDim), styles.headerTitle]}>Hit Points</Text>
        <Text style={label('sm', t.chromeFaint)}>drag to set</Text>
      </View>

      <View style={styles.valueRow}>
        {editing ? (
          <TextInput
            autoFocus
            keyboardType="number-pad"
            returnKeyType="done"
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={commitDraft}
            onBlur={commitDraft}
            style={[
              styles.field,
              {
                backgroundColor: alpha('#000000', 0.35),
                borderColor: t.accent,
                color: t.chromeText,
              },
            ]}
          />
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setDraft(String(hp));
              setEditing(true);
            }}
          >
            <Text
              style={[
                numeral('xl'),
                { color: low ? t.danger : t.chromeText },
                low
                  ? {
                      textShadowColor: t.danger,
                      textShadowOffset: { width: 0, height: 0 },
                      textShadowRadius: 14,
                    }
                  : null,
              ]}
            >
              {hp}
              <Text style={{ fontSize: 16, color: t.chromeFaint }}>{` / ${hpMax}`}</Text>
            </Text>
          </Pressable>
        )}
      </View>

      <GestureDetector gesture={pan}>
        <View
          onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
          style={styles.track}
        >
          {trackW > 0 ? (
            <Canvas
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: -PAD,
                top: -PAD,
                width: trackW + PAD * 2,
                height: HIT_H + PAD * 2,
              }}
            >
              <RoundedRect
                x={PAD}
                y={trackY}
                width={trackW}
                height={TRACK_H}
                r={TRACK_H / 2}
                color={alpha('#000000', 0.45)}
              />
              {/* inset 0 1px 3px black .6 */}
              <Group clip={rrect(rect(PAD, trackY, trackW, TRACK_H), TRACK_H / 2, TRACK_H / 2)}>
                <Rect x={PAD} y={trackY} width={trackW} height={4}>
                  <LinearGradient
                    start={vec(0, trackY)}
                    end={vec(0, trackY + 4)}
                    colors={[alpha('#000000', 0.6), alpha('#000000', 0)]}
                  />
                </Rect>
              </Group>
              {/* fill glow 0 0 8px danger */}
              <RoundedRect
                x={PAD}
                y={trackY}
                width={fillW}
                height={TRACK_H}
                r={TRACK_H / 2}
                color={t.danger}
              >
                <BlurMaskFilter blur={4} style="normal" />
              </RoundedRect>
              <RoundedRect x={PAD} y={trackY} width={fillW} height={TRACK_H} r={TRACK_H / 2}>
                <LinearGradient
                  start={vec(0, trackY)}
                  end={vec(0, trackY + TRACK_H)}
                  colors={[mix(t.danger, '#ffffff', 82), t.danger]}
                />
              </RoundedRect>
              {/* stone thumb: drop shadow, base, radial highlight, danger ring */}
              <Circle cx={thumbX} cy={cy + 2} r={THUMB_R} color={alpha('#000000', 0.65)}>
                <BlurMaskFilter blur={3.5} style="normal" />
              </Circle>
              <Circle cx={thumbX} cy={cy} r={THUMB_R} color={t.stone2} />
              <Circle cx={thumbX} cy={cy} r={THUMB_R}>
                <RadialGradient
                  c={thumbC}
                  r={THUMB_R * 1.4}
                  colors={[t.stoneHi, alpha(t.stoneHi, 0)]}
                />
              </Circle>
              <Circle
                cx={thumbX}
                cy={cy}
                r={THUMB_R - 1}
                style="stroke"
                strokeWidth={2}
                color={t.danger}
              />
            </Canvas>
          ) : null}
        </View>
      </GestureDetector>

      <Text style={[label('sm', t.chromeFaint), styles.footer]}>tap numeral to edit</Text>
    </SlabRecess>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginTop: spacing.s2,
    paddingTop: spacing.s3,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    marginBottom: 9,
  },
  headerTitle: { flex: 1 },
  valueRow: { alignItems: 'center', marginBottom: 11 },
  field: {
    width: 76,
    textAlign: 'center',
    borderWidth: 1,
    borderRadius: radii.md,
    fontFamily: fonts.numeral,
    fontSize: typeScale.numXl,
    fontVariant: ['tabular-nums'],
    paddingVertical: 2,
  },
  track: { height: HIT_H, justifyContent: 'center' },
  footer: { textAlign: 'center', marginTop: 7 },
});
