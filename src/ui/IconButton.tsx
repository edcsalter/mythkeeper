// IconButton — icon-only control with the enforced 44px tap floor and a
// required accessibility label (ui.jsx 310-328, audit MK-04 / MK-13).

import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Glyph, type GlyphName } from '@/glyphs/Glyph';
import { alpha } from '@/theme/color';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';

export function IconButton({
  glyph,
  label,
  size = 18,
  onPress,
  tone,
  variant = 'bare',
  disabled = false,
  style,
}: {
  glyph: GlyphName;
  label: string;
  size?: number;
  onPress: () => void;
  tone?: string;
  variant?: 'bare' | 'outline' | 'recess';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTheme();
  const color = tone ?? t.chromeDim;
  const variantStyle: ViewStyle | null =
    variant === 'outline'
      ? { borderWidth: 1, borderColor: alpha(t.accent, 0.24) }
      : variant === 'recess'
        ? { backgroundColor: t.stone2, borderWidth: 1, borderColor: t.stoneEdge }
        : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyle,
        { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Glyph name={glyph} size={size} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: spacing.tapMin,
    minHeight: spacing.tapMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
  },
});
