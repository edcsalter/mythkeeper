// Parchment display pill — port of Tag (roster-data.jsx 140–169 / .mk-tag,
// styles.css 615–622). Three treatments: 'type' (kind-coloured dot + tinted
// fill), 'accent', 'ink'.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TagKind, TagTreatment } from '@/data/types';
import { Glyph } from '@/glyphs/Glyph';
import { mix } from '@/theme/color';
import { radii, TAG_HUE } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { em, fonts } from '@/theme/typography';

const FONT = 9.5; // .mk-tag — deliberate prototype constant
// ink bases the prototype mixes toward (roster-data.jsx 143, 152)
const ACCENT_INK_BASE = '#241708';
const TYPE_INK_BASE = '#1a1206';

export function Tag({
  label,
  kind = 'custom',
  treatment = 'type',
  onRemove,
}: {
  label: string;
  kind?: TagKind;
  treatment?: TagTreatment;
  onRemove?: () => void;
}) {
  const { t } = useTheme();

  let color: string;
  let bg: string;
  let ring: string;
  let dot: string | null = null;
  if (treatment === 'accent') {
    color = mix(t.accent, ACCENT_INK_BASE, 78);
    bg = mix(t.accent, 'transparent', 15);
    ring = mix(t.accent, 'transparent', 42);
  } else if (treatment === 'ink') {
    color = t.parchInkSoft;
    bg = mix(t.parchInkSoft, 'transparent', 9);
    ring = t.parchLine;
  } else {
    const hue = TAG_HUE[kind];
    color = mix(hue, TYPE_INK_BASE, 82);
    bg = mix(hue, 'transparent', 13);
    ring = mix(hue, 'transparent', 40);
    dot = hue;
  }

  return (
    <View style={[styles.pill, { backgroundColor: bg, borderColor: ring }]}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      {!dot && kind === 'custom' ? (
        <Glyph name="tag" size={9} color={color} style={styles.glyph} />
      ) : null}
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label}`}
          hitSlop={{ top: 14, bottom: 14, left: 10, right: 10 }}
          style={({ pressed }) => [styles.x, pressed && styles.xPressed]}
        >
          <Glyph name="close" size={9} color={color} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radii.xs,
    borderWidth: 1,
  },
  dot: { width: 6, height: 6, borderRadius: radii.pill },
  glyph: { opacity: 0.85 },
  label: {
    fontFamily: fonts.displaySemi,
    fontSize: FONT,
    lineHeight: FONT * 1.35,
    letterSpacing: em(0.1, FONT),
    textTransform: 'uppercase',
  },
  x: {
    marginLeft: 1,
    marginRight: -3,
    marginVertical: -2,
    padding: 1,
    opacity: 0.7,
  },
  xPressed: { opacity: 1 },
});
