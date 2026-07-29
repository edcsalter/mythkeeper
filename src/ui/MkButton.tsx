// MkButton — .btn / .btn-ghost / .btn-text (styles.css 282-310).
// Primary fill, bevel and rune-glow are Skia-drawn (no expo-linear-gradient).

import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import {
  BlurMaskFilter,
  Canvas,
  Group,
  LinearGradient,
  Rect,
  RoundedRect,
  rect,
  rrect,
  vec,
} from '@shopify/react-native-skia';

import { Glyph, type GlyphName } from '@/glyphs/Glyph';
import { alpha, mix } from '@/theme/color';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { em, fonts, tracking, typeScale } from '@/theme/typography';

// canvas bleed so the rune-glow drop shadow (0 3px 12px) isn't clipped
const GLOW_PAD = 18;

export function MkButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'text';
  disabled?: boolean;
  icon?: GlyphName;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTheme();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  // .btn gradient: accent+14% white -> accent (55%) -> accent+18% black
  const gradient = useMemo(
    () => [mix(t.accent, '#ffffff', 86), t.accent, mix(t.accent, '#000000', 82)],
    [t],
  );
  // :active brightness(.96)
  const gradientPressed = useMemo(() => gradient.map((c) => mix(c, '#000000', 96)), [gradient]);

  if (variant === 'text') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={[styles.base, styles.textPad, disabled && styles.disabled, style]}
      >
        {({ pressed }) => {
          const color = pressed ? t.chromeDim : t.chromeFaint;
          return (
            <>
              {icon ? <Glyph name={icon} size={16} color={color} /> : null}
              <Text style={[styles.textLabel, { color }]}>{label}</Text>
            </>
          );
        }}
      </Pressable>
    );
  }

  if (variant === 'ghost') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          styles.ghostPad,
          { borderWidth: 1, borderColor: alpha(t.accent, 0.4) },
          disabled && styles.disabled,
          pressed && styles.pressedShift,
          style,
        ]}
      >
        {icon ? <Glyph name={icon} size={16} color={t.chromeText} /> : null}
        <Text
          style={[
            styles.btnLabel,
            {
              color: t.chromeText,
              textShadowColor: alpha('#000000', 0.6),
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 2,
            },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onLayout={(e) =>
        setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
      }
      style={({ pressed }) => [
        styles.base,
        styles.primaryPad,
        disabled && styles.disabled,
        pressed && styles.pressedShift,
        style,
      ]}
    >
      {({ pressed }) => (
        <>
          {size ? (
            <Canvas
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: -GLOW_PAD,
                top: -GLOW_PAD,
                width: size.w + GLOW_PAD * 2,
                height: size.h + GLOW_PAD * 2,
              }}
            >
              {/* 0 3px 12px rune-glow */}
              <RoundedRect
                x={GLOW_PAD}
                y={GLOW_PAD + 3}
                width={size.w}
                height={size.h}
                r={radii.card}
                color={t.runeGlow}
              >
                <BlurMaskFilter blur={6} style="normal" />
              </RoundedRect>
              <RoundedRect x={GLOW_PAD} y={GLOW_PAD} width={size.w} height={size.h} r={radii.card}>
                <LinearGradient
                  start={vec(0, GLOW_PAD)}
                  end={vec(0, GLOW_PAD + size.h)}
                  colors={pressed ? gradientPressed : gradient}
                  positions={[0, 0.55, 1]}
                />
              </RoundedRect>
              <Group clip={rrect(rect(GLOW_PAD, GLOW_PAD, size.w, size.h), radii.card, radii.card)}>
                {/* inset 0 1px 0 white .4 */}
                <Rect x={GLOW_PAD} y={GLOW_PAD} width={size.w} height={1} color={alpha('#ffffff', 0.4)} />
                {/* inset 0 -2px 4px black .3 */}
                <Rect x={GLOW_PAD} y={GLOW_PAD + size.h - 5} width={size.w} height={5}>
                  <LinearGradient
                    start={vec(0, GLOW_PAD + size.h - 5)}
                    end={vec(0, GLOW_PAD + size.h)}
                    colors={[alpha('#000000', 0), alpha('#000000', 0.3)]}
                  />
                </Rect>
              </Group>
            </Canvas>
          ) : null}
          {icon ? <Glyph name={icon} size={16} color={t.accentInk} /> : null}
          <Text style={[styles.btnLabel, { color: t.accentInk }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: spacing.tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s2,
    borderRadius: radii.card,
  },
  primaryPad: { paddingVertical: 14, paddingHorizontal: 22 },
  // 1px border replaces 1px of the primary padding (border-box parity)
  ghostPad: { paddingVertical: 13, paddingHorizontal: 21 },
  textPad: { paddingVertical: 10, paddingHorizontal: 6 },
  disabled: { opacity: 0.45 },
  pressedShift: { transform: [{ translateY: 1 }] },
  btnLabel: {
    fontFamily: fonts.displaySemi,
    fontSize: 13,
    letterSpacing: em(tracking.btn, 13),
    textTransform: 'uppercase',
  },
  textLabel: {
    fontFamily: fonts.displaySemi,
    fontSize: typeScale.labelLg,
    letterSpacing: em(tracking.md, typeScale.labelLg),
    textTransform: 'uppercase',
  },
});
