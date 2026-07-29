// Top chrome: back arrow (sub-screens) or d20 medallion, screen title over the
// realm sync status line, spinning sync glyph while syncing (ui.jsx TopBar).

import React, { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Canvas, RadialGradient, RoundedRect, vec } from '@shopify/react-native-skia';

import { useSyncStore } from '@/data/stores';
import type { SyncState } from '@/data/types';
import { Glyph } from '@/glyphs/Glyph';
import { alpha } from '@/theme/color';
import { motion } from '@/theme/motion';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { em, fonts, title as titleStyle, tracking } from '@/theme/typography';
import { IconButton } from '@/ui/IconButton';

const SUB_LABEL: Record<SyncState, string> = {
  synced: 'Realm · synced',
  syncing: 'Realm · syncing',
  offline: 'Realm · local',
};

const MEDALLION = 38;

export function TopBar({ title, onBack }: { title: string; onBack?: () => void }) {
  const { t, motionEnabled } = useTheme();
  const insets = useSafeAreaInsets();
  const sync = useSyncStore((s) => s.sync);
  const syncing = sync === 'syncing';

  const dotColor =
    sync === 'synced' ? t.accent2 : sync === 'syncing' ? t.accent : t.chromeFaint;

  const pulse = useSharedValue(1);
  const spin = useSharedValue(0);
  useEffect(() => {
    if (syncing && motionEnabled) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(0.35, {
            duration: motion.pulse.duration / 2,
            easing: Easing.inOut(Easing.ease),
          }),
          withTiming(1, {
            duration: motion.pulse.duration / 2,
            easing: Easing.inOut(Easing.ease),
          }),
        ),
        -1,
      );
      spin.value = 0;
      spin.value = withRepeat(
        withTiming(360, { duration: motion.spin.duration, easing: Easing.linear }),
        -1,
      );
    } else {
      cancelAnimation(pulse);
      cancelAnimation(spin);
      pulse.value = 1;
      spin.value = 0;
    }
  }, [syncing, motionEnabled, pulse, spin]);

  const pulseStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  const dotStyle: StyleProp<ViewStyle> = {
    backgroundColor: dotColor,
    boxShadow: `0 0 7px ${dotColor}`,
  };

  return (
    <View style={[styles.row, { paddingTop: insets.top + spacing.s2 }]}>
      {onBack ? (
        <IconButton
          glyph="back"
          label="Back"
          size={18}
          tone={t.chromeDim}
          variant="outline"
          onPress={onBack}
        />
      ) : (
        <View style={styles.medallion}>
          <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            <RoundedRect x={0} y={0} width={MEDALLION} height={MEDALLION} r={radii.md}>
              <RadialGradient
                c={vec(MEDALLION / 2, MEDALLION * 0.4)}
                r={MEDALLION * 0.78}
                colors={[alpha(t.accent, 0.26), alpha(t.accent, 0)]}
                positions={[0, 0.7]}
              />
            </RoundedRect>
          </Canvas>
          <Glyph name="d20" size={22} color={t.accent} />
        </View>
      )}
      <View style={styles.center}>
        <Text
          numberOfLines={1}
          style={[titleStyle(17, t.chromeText), { letterSpacing: em(0.14, 17) }]}
        >
          {title}
        </Text>
        <View style={styles.subRow}>
          <Animated.View style={[styles.dot, dotStyle, pulseStyle]} />
          <Text
            style={{
              fontFamily: fonts.displaySemi,
              fontSize: 11,
              letterSpacing: em(tracking.md, 11),
              textTransform: 'uppercase',
              color: t.chromeFaint,
            }}
          >
            {SUB_LABEL[sync]}
          </Text>
        </View>
      </View>
      <Animated.View style={spinStyle} accessible={false}>
        <Glyph name="sync" size={18} color={t.chromeFaint} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingHorizontal: 18,
    paddingBottom: spacing.s3,
  },
  medallion: {
    width: MEDALLION,
    height: MEDALLION,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, minWidth: 0 },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  dot: { width: 7, height: 7, borderRadius: radii.pill },
});
