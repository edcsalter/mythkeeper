// Accent stat chip (.chip, styles.css 493–500) — display caps on an accent tint.

import { Text, View } from 'react-native';

import { Glyph, type GlyphName } from '@/glyphs/Glyph';
import { alpha } from '@/theme/color';
import { radii } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { em, fonts, tracking, typeScale } from '@/theme/typography';

export function Chip({ label, glyph }: { label: string; glyph?: GlyphName }) {
  const { t } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: radii.xs,
        backgroundColor: alpha(t.accent, 0.16),
        borderWidth: 1,
        borderColor: alpha(t.accent, 0.32),
      }}
    >
      {glyph != null && <Glyph name={glyph} size={12} color={t.accent} />}
      <Text
        style={{
          fontFamily: fonts.displaySemi,
          fontSize: typeScale.labelMd,
          letterSpacing: em(tracking.sm, typeScale.labelMd),
          textTransform: 'uppercase',
          color: t.accent,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
