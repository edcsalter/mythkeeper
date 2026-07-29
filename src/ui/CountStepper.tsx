// CountStepper — compact inline count stepper for inventory consumables
// (ui.jsx 271-288). Recessed stone2 pill: [-] value [+], clamped min..max.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Glyph } from '@/glyphs/Glyph';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts } from '@/theme/typography';

export function CountStepper({
  value,
  onChange,
  min = 0,
  max = 99,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  const { t } = useTheme();
  const atMin = value <= min;
  const atMax = value >= max;
  const tap = (v: number) => onChange(Math.max(min, Math.min(max, v)));

  return (
    <View style={[styles.row, { backgroundColor: t.stone2, borderColor: t.stoneEdge }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        accessibilityState={{ disabled: atMin }}
        disabled={atMin}
        onPress={() => tap(value - 1)}
        hitSlop={{ left: 2, right: 2 }}
        style={[styles.btn, atMin && styles.atBound]}
      >
        <Glyph name="minus" size={14} color={atMin ? t.chromeFaint : t.accent} />
      </Pressable>
      <Text style={[styles.value, { color: t.chromeText }]}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase"
        accessibilityState={{ disabled: atMax }}
        disabled={atMax}
        onPress={() => tap(value + 1)}
        hitSlop={{ left: 2, right: 2 }}
        style={[styles.btn, atMax && styles.atBound]}
      >
        <Glyph name="plus" size={14} color={atMax ? t.chromeFaint : t.accent} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    flexShrink: 0,
  },
  btn: {
    width: 40,
    height: spacing.tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  atBound: { opacity: 0.5 },
  value: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: fonts.numeral,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
});
