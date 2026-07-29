// Centered modal dialog — design spec §5 "Dialogs": stone dialogs (~286–300
// wide) for actions, parchment dialogs for fiction content. Card styling per
// .dice-modal-card (styles.css 481–490); popIn overshoot per motion.popIn.

import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  Canvas,
  Group,
  LinearGradient,
  Rect,
  RoundedRect,
  rect,
  rrect,
  vec,
} from '@shopify/react-native-skia';

import { mix } from '@/theme/color';
import { motion } from '@/theme/motion';
import { radii } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { Parch } from '@/ui/Surface';
import { Scrim } from '@/ui/Scrim';

const DIALOG_WIDTH = 286; // prototype stone dialog width (screens-char.jsx 670)

export function Dialog({
  children,
  onClose,
  variant = 'stone',
  width = DIALOG_WIDTH,
}: {
  children: ReactNode;
  onClose: () => void;
  variant?: 'stone' | 'parch';
  width?: number;
}) {
  const { t, motionEnabled } = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });

  const prog = useSharedValue(motionEnabled ? 0 : 1);
  useEffect(() => {
    if (motionEnabled) {
      prog.value = withTiming(1, {
        duration: motion.popIn.duration,
        easing: Easing.bezier(...motion.popIn.easing),
      });
    } else {
      prog.value = 1;
    }
  }, [motionEnabled, prog]);
  const anim = useAnimatedStyle(() => ({
    opacity: Math.min(1, prog.value),
    transform: [{ scale: motion.popIn.fromScale + (1 - motion.popIn.fromScale) * prog.value }],
  }));

  // linear-gradient(180deg, color-mix(stone 92%, #fff 4%), stone2)
  const gradTop = mix(t.stone, '#ffffff', 96);
  const accentRing = mix(t.accent, 'transparent', 26);

  const card =
    variant === 'parch' ? (
      <Parch radius={radii.lg} style={[styles.pad, { width }]}>
        {children}
      </Parch>
    ) : (
      <View
        style={[styles.stone, { width, backgroundColor: t.stone2 }]}
        onLayout={(e) =>
          setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
        }
      >
        {size.w > 0 ? (
          <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Group clip={rrect(rect(1, 1, size.w - 2, size.h - 2), radii.lg - 1, radii.lg - 1)}>
              <Rect x={1} y={1} width={size.w - 2} height={size.h - 2}>
                <LinearGradient
                  start={vec(0, 0)}
                  end={vec(0, size.h)}
                  colors={[gradTop, t.stone2]}
                />
              </Rect>
              <Rect x={1} y={2} width={size.w - 2} height={1} color={t.stoneHi} />
            </Group>
            <RoundedRect
              x={1.5}
              y={1.5}
              width={size.w - 3}
              height={size.h - 3}
              r={radii.lg - 1.5}
              style="stroke"
              strokeWidth={1}
              color={t.stoneEdge}
            />
            <RoundedRect
              x={0.5}
              y={0.5}
              width={size.w - 1}
              height={size.h - 1}
              r={radii.lg - 0.5}
              style="stroke"
              strokeWidth={1}
              color={accentRing}
            />
          </Canvas>
        ) : null}
        <View style={styles.pad}>{children}</View>
      </View>
    );

  return (
    <Modal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <Scrim onClose={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.center}
        >
          <Animated.View style={anim}>{card}</Animated.View>
        </KeyboardAvoidingView>
      </Scrim>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 26, // prototype scrim padding (screens-char.jsx 656)
    pointerEvents: 'box-none',
  },
  stone: {
    borderRadius: radii.lg,
    // 0 16px 40px rgba(0,0,0,0.6)
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 16,
  },
  pad: { paddingVertical: 16, paddingHorizontal: 18 },
});
