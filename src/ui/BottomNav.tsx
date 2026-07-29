// Carved stone bottom band with the raised center d20 medallion (ui.jsx
// BottomNav). Wired as the custom tabBar in app/(tabs)/_layout.tsx.

import React from 'react';
import { Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Canvas, Circle, LinearGradient, vec } from '@shopify/react-native-skia';

import { Glyph, type GlyphName } from '@/glyphs/Glyph';
import { alpha, mix } from '@/theme/color';
import { radii, spacing, type ThemeTokens } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { em, fonts, tracking } from '@/theme/typography';
import { Slab } from '@/ui/Surface';

const ITEMS: { route: string; name: string; glyph: GlyphName; center?: boolean }[] = [
  { route: 'index', name: 'Altar', glyph: 'altar' },
  { route: 'hero', name: 'Hero', glyph: 'helm' },
  { route: 'roll', name: 'Roll', glyph: 'd20', center: true },
  { route: 'tomes', name: 'Tomes', glyph: 'scroll' },
  { route: 'forge', name: 'Forge', glyph: 'flame' },
];

const ORB = 62;

function navLabel(active: boolean, t: ThemeTokens): TextStyle {
  return {
    fontFamily: fonts.displaySemi,
    fontSize: 9.5,
    letterSpacing: em(tracking.md, 9.5),
    textTransform: 'uppercase',
    color: active ? t.accent : t.chromeFaint,
  };
}

export function BottomNav({
  active,
  onTab,
}: {
  active: string;
  onTab: (route: string) => void;
}) {
  const { t } = useTheme();
  const insets = useSafeAreaInsets();

  const orbHi = mix(t.accent, '#ffffff', 87);
  const orbLo = mix(t.accent, '#000000', 84);
  const orbRing = mix(t.bg1, '#000000', 70);

  return (
    <Slab
      radius={0}
      style={{
        paddingTop: spacing.s2,
        paddingBottom: Math.max(insets.bottom, 26),
        boxShadow: `inset 0 2px 0 ${t.stoneHi}, inset 0 14px 22px ${alpha('#000000', 0.5)}, 0 -4px 18px ${alpha('#000000', 0.5)}`,
      }}
    >
      <View style={styles.itemRow}>
        {ITEMS.map((it) => {
          const isActive = active === it.route;
          if (it.center) {
            return (
              <Pressable
                key={it.route}
                onPress={() => onTab(it.route)}
                accessibilityRole="button"
                accessibilityLabel={it.name}
                accessibilityState={{ selected: isActive }}
                style={styles.centerItem}
              >
                <View
                  style={[
                    styles.orb,
                    {
                      backgroundColor: t.accent,
                      boxShadow: `0 0 22px ${t.runeGlow}, 0 6px 14px ${alpha('#000000', 0.5)}`,
                    },
                  ]}
                >
                  <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
                    <Circle c={vec(ORB / 2, ORB / 2)} r={ORB / 2}>
                      <LinearGradient
                        start={vec(ORB / 2, 0)}
                        end={vec(ORB / 2, ORB)}
                        colors={[orbHi, t.accent, orbLo]}
                        positions={[0, 0.6, 1]}
                      />
                    </Circle>
                    {/* inner bevels: top highlight + bottom shade */}
                    <Circle c={vec(ORB / 2, ORB / 2)} r={ORB / 2 - 3} style="stroke" strokeWidth={2}>
                      <LinearGradient
                        start={vec(ORB / 2, 0)}
                        end={vec(ORB / 2, ORB * 0.7)}
                        colors={[alpha('#ffffff', 0.4), alpha('#ffffff', 0)]}
                      />
                    </Circle>
                    <Circle c={vec(ORB / 2, ORB / 2)} r={ORB / 2 - 3} style="stroke" strokeWidth={4}>
                      <LinearGradient
                        start={vec(ORB / 2, ORB * 0.4)}
                        end={vec(ORB / 2, ORB)}
                        colors={[alpha('#000000', 0), alpha('#000000', 0.35)]}
                      />
                    </Circle>
                    <Circle
                      c={vec(ORB / 2, ORB / 2)}
                      r={ORB / 2 - 1}
                      style="stroke"
                      strokeWidth={2}
                      color={orbRing}
                    />
                  </Canvas>
                  <Glyph name={it.glyph} size={30} stroke={1.7} color={t.accentInk} />
                </View>
                <Text style={navLabel(isActive, t)}>{it.name}</Text>
              </Pressable>
            );
          }
          return (
            <Pressable
              key={it.route}
              onPress={() => onTab(it.route)}
              accessibilityRole="button"
              accessibilityLabel={it.name}
              accessibilityState={{ selected: isActive }}
              style={styles.item}
            >
              <View
                style={
                  isActive
                    ? [styles.glyphWrap, { boxShadow: `0 0 6px ${t.runeGlow}` }]
                    : styles.glyphWrap
                }
              >
                <Glyph
                  name={it.glyph}
                  size={23}
                  stroke={1.6}
                  color={isActive ? t.accent : t.chromeFaint}
                />
              </View>
              <Text style={navLabel(isActive, t)}>{it.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </Slab>
  );
}

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.s2,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s1,
    paddingVertical: 6,
    paddingHorizontal: 10,
    minWidth: 52,
    minHeight: spacing.tapMin,
  },
  centerItem: {
    alignItems: 'center',
    gap: 3,
    marginTop: -34,
  },
  orb: {
    width: ORB,
    height: ORB,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyphWrap: { borderRadius: radii.pill },
});
