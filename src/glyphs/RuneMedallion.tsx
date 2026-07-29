// Circular rune medallion (glyphs.jsx RuneMedallion) for hub tiles / nav.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';

import { Glyph, type GlyphName } from './Glyph';

export function RuneMedallion({
  name,
  size = 56,
  active = false,
}: {
  name: GlyphName;
  size?: number;
  active?: boolean;
}) {
  const { t } = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size, borderRadius: size / 2 },
        // CSS: box-shadow 0 0 18px var(--rune-glow) — blur 18 ≈ shadowRadius 9
        active && {
          shadowColor: t.runeGlow,
          shadowOpacity: 1,
          shadowRadius: 9,
          shadowOffset: { width: 0, height: 0 },
          elevation: 8,
        },
      ]}
    >
      {active ? (
        <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
          <Defs>
            {/* radial-gradient(circle at 50% 35%, accent 38%, transparent 70%) */}
            <RadialGradient id="runeMedallionGlow" cx="50%" cy="35%" r="70%">
              <Stop offset="0%" stopColor={t.accent} stopOpacity={0.38} />
              <Stop offset="100%" stopColor={t.accent} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="50" fill="url(#runeMedallionGlow)" />
        </Svg>
      ) : null}
      <Glyph name={name} size={size * 0.5} stroke={1.5} color={active ? t.accent : t.chromeDim} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
