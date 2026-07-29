// Progress meter (ui.jsx Meter) — recessed track, glowing gradient fill.
// Fill width animates with motion.meterFill; jumps instantly when motion is off.

import { useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  Box,
  BoxShadow,
  Canvas,
  Group,
  LinearGradient,
  RoundedRect,
  Shadow,
  rect,
  rrect,
  vec,
} from '@shopify/react-native-skia';
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { alpha, mix } from '@/theme/color';
import { motion } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';

export function Meter({
  value,
  max,
  tone = 'danger',
  height = 8,
}: {
  value: number;
  max: number;
  tone?: 'danger' | 'accent' | 'arcane';
  height?: number;
}) {
  const { t, motionEnabled } = useTheme();
  const [w, setW] = useState(0);

  const c = tone === 'danger' ? t.danger : tone === 'arcane' ? t.accent2 : t.accent;
  const frac = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;

  const progress = useSharedValue(frac);
  useEffect(() => {
    if (motionEnabled) {
      progress.value = withTiming(frac, {
        duration: motion.meterFill.duration,
        easing: Easing.bezier(...motion.meterFill.easing),
      });
    } else {
      cancelAnimation(progress);
      progress.value = frac;
    }
  }, [frac, motionEnabled, progress]);

  const fillW = useDerivedValue(() => progress.value * w, [w]);

  const r = height / 2;
  const track = rrect(rect(0, 0, w, height), r, r);
  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <Canvas
          pointerEvents="none"
          style={{ position: 'absolute', left: 0, top: 0, width: w, height }}
        >
          <Box box={track} color={alpha('#000000', 0.45)}>
            <BoxShadow dx={0} dy={1} blur={1.5} color={alpha('#000000', 0.6)} inner />
          </Box>
          <Group clip={track}>
            <RoundedRect x={0} y={0} width={fillW} height={height} r={r}>
              <Shadow dx={0} dy={0} blur={4} color={c} />
              <LinearGradient
                start={vec(0, 0)}
                end={vec(0, height)}
                colors={[mix(c, '#ffffff', 82), c]}
              />
            </RoundedRect>
          </Group>
        </Canvas>
      )}
    </View>
  );
}
