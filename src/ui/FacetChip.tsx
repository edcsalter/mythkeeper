// Dark-chrome selectable / removable chip — port of FacetChip
// (roster-data.jsx 172–186 / .mk-facet, styles.css 602–612). Used in the
// filter bar and bottom sheets.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TagKind } from '@/data/types';
import { Glyph, type GlyphName } from '@/glyphs/Glyph';
import { alpha, mix } from '@/theme/color';
import { radii, TAG_HUE } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { em, fonts } from '@/theme/typography';

// .mk-facet fine metrics — deliberate prototype constants
const CHIP_HEIGHT = 32;
const CHIP_RADIUS = 7;

export function FacetChip({
  label,
  glyph,
  active,
  onPress,
  onRemove,
  dotKind,
}: {
  label: string;
  glyph?: GlyphName;
  active?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  dotKind?: TagKind;
}) {
  const { t } = useTheme();
  const text = active ? t.accent : t.chromeDim;
  const bg = active ? mix(t.accent, 'transparent', 18) : alpha('#000000', 0.24);
  const ring = active ? mix(t.accent, 'transparent', 55) : t.stoneEdge;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      hitSlop={{ top: 6, bottom: 6 }}
      style={[styles.chip, { backgroundColor: bg, borderColor: ring }]}
    >
      {dotKind ? (
        <View style={[styles.dot, { backgroundColor: mix(TAG_HUE[dotKind], '#ffffff', 65) }]} />
      ) : null}
      {glyph ? <Glyph name={glyph} size={12} color={text} /> : null}
      <Text style={[styles.label, { color: text }]} numberOfLines={1}>
        {label}
      </Text>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label}`}
          hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
          style={({ pressed }) => [styles.x, pressed && styles.xPressed]}
        >
          <Glyph name="close" size={10} color={text} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    height: CHIP_HEIGHT,
    paddingHorizontal: 11,
    borderRadius: CHIP_RADIUS,
    borderWidth: 1,
  },
  dot: { width: 6, height: 6, borderRadius: radii.pill },
  label: {
    fontFamily: fonts.displaySemi,
    fontSize: 11,
    letterSpacing: em(0.06, 11),
    textTransform: 'uppercase',
  },
  x: {
    marginLeft: 1,
    marginRight: -3,
    opacity: 0.75,
  },
  xPressed: { opacity: 1 },
});
