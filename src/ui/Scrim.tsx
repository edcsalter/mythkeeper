// Full-screen dim + blur behind sheets, dialogs and roll overlays — port of
// .mk-sheet-scrim (styles.css 697–699) and the char-screen Scrim
// (screens-char.jsx 653–665). Consumers lay out their own children on top.

import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { FadeIn } from 'react-native-reanimated';

import { motion } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';

// deliberate prototype constants — scrim tints are not skin-tokened
const SCRIM = 'rgba(6,4,2,0.66)';
const SCRIM_DARKER = 'rgba(5,3,2,0.84)'; // roll overlays
const BLUR_INTENSITY = 12;

export function Scrim({
  children,
  onClose,
  darker,
}: {
  children: ReactNode;
  onClose?: () => void;
  darker?: boolean;
}) {
  const { motionEnabled } = useTheme();
  return (
    <Animated.View
      style={StyleSheet.absoluteFill}
      entering={motionEnabled ? FadeIn.duration(motion.dimIn.duration) : undefined}
    >
      <BlurView
        intensity={BLUR_INTENSITY}
        tint="dark"
        experimentalBlurMethod="dimezisBlurView"
        style={[StyleSheet.absoluteFill, { backgroundColor: darker ? SCRIM_DARKER : SCRIM }]}
      />
      {onClose ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
      ) : null}
      {children}
    </Animated.View>
  );
}
