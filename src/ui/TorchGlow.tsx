// Ambient torch glow (.mk-torch, styles.css 183–199) — radial rune-glow with
// the torchFlicker wobble. Static at 0.8 opacity when motion is disabled.

import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Blur, Canvas, Circle, RadialGradient, vec } from '@shopify/react-native-skia';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { alpha } from '@/theme/color';
import { motion } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';

// torchFlicker keyframes (0% / 25% / 50% / 72% / 100%)
const FRAMES = [0, 0.25, 0.5, 0.72, 1];
const OPACITY = [0.82, 0.62, 0.9, 0.55, 0.82];
const SCALE = [1, 0.985, 1.02, 0.97, 1];
const TX = [0, 1, -1, 0, 0];
const TY = [0, -1, 1, 0, 0];

export function TorchGlow({
  size = 320,
  style,
}: {
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { t, motionEnabled } = useTheme();
  const prog = useSharedValue(0);

  useEffect(() => {
    if (motionEnabled) {
      prog.value = 0;
      prog.value = withRepeat(
        withTiming(1, {
          duration: motion.torchFlicker.duration,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        false,
      );
    } else {
      cancelAnimation(prog);
      prog.value = 0;
    }
    return () => cancelAnimation(prog);
  }, [motionEnabled, prog]);

  const flicker = useAnimatedStyle(() => {
    if (!motionEnabled) {
      return { opacity: 0.8, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] };
    }
    return {
      opacity: interpolate(prog.value, FRAMES, OPACITY),
      transform: [
        { translateX: interpolate(prog.value, FRAMES, TX) },
        { translateY: interpolate(prog.value, FRAMES, TY) },
        { scale: interpolate(prog.value, FRAMES, SCALE) },
      ],
    };
  }, [motionEnabled]);

  const r = size / 2;
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', width: size, height: size }, flicker, style]}
    >
      <Canvas style={{ width: size, height: size }}>
        <Circle cx={r} cy={r} r={r}>
          <RadialGradient
            c={vec(r, r)}
            r={r}
            colors={[t.runeGlow, alpha(t.runeGlow, 0)]}
            positions={[0, 0.68]}
          />
          <Blur blur={6} />
        </Circle>
      </Canvas>
    </Animated.View>
  );
}
