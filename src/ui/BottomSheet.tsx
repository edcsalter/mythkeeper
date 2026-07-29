// Bottom sheet shell — port of BottomSheet (screens-roster.jsx 194–208) and
// .mk-sheet* (styles.css 697–712): scrim, grip, title row + recess close,
// scrollable body, optional footer. Rises 24 px / 0.3 s (motion.sheetUp).

import { useEffect, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { title as titleStyle } from '@/theme/typography';
import { IconButton } from '@/ui/IconButton';
import { Scrim } from '@/ui/Scrim';

export function BottomSheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { t, motionEnabled } = useTheme();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ w: 0, h: 0 });

  const prog = useSharedValue(motionEnabled ? 0 : 1);
  useEffect(() => {
    if (motionEnabled) {
      prog.value = withTiming(1, {
        duration: motion.sheetUp.duration,
        easing: Easing.bezier(...motion.sheetUp.easing),
      });
    } else {
      prog.value = 1;
    }
  }, [motionEnabled, prog]);
  const anim = useAnimatedStyle(() => ({
    opacity: prog.value,
    transform: [{ translateY: (1 - prog.value) * motion.sheetUp.translateY }],
  }));

  // linear-gradient(180deg, color-mix(stone 92%, #fff 3%), stone2)
  const gradTop = mix(t.stone, '#ffffff', 97);
  // gradient/ring extend past the bottom edge so only the top corners round
  const over = radii.sheet;

  return (
    <Modal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <Scrim onClose={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.pin}
        >
          <Animated.View
            style={[
              styles.sheet,
              { backgroundColor: t.stone2, paddingBottom: spacing.s6 + insets.bottom },
              anim,
            ]}
            onLayout={(e) =>
              setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
            }
          >
            {size.w > 0 ? (
              <Canvas pointerEvents="none" style={[styles.bgCanvas, { bottom: -over }]}>
                <Group clip={rrect(rect(0, 0, size.w, size.h + over), radii.sheet, radii.sheet)}>
                  <Rect x={0} y={0} width={size.w} height={size.h + over}>
                    <LinearGradient
                      start={vec(0, 0)}
                      end={vec(0, size.h)}
                      colors={[gradTop, t.stone2]}
                    />
                  </Rect>
                  <Rect x={0} y={1} width={size.w} height={1} color={t.stoneHi} />
                </Group>
                <RoundedRect
                  x={0.5}
                  y={0.5}
                  width={size.w - 1}
                  height={size.h + over}
                  r={radii.sheet}
                  style="stroke"
                  strokeWidth={1}
                  color={t.stoneEdge}
                />
              </Canvas>
            ) : null}
            <View style={[styles.grip, { backgroundColor: t.chromeFaint }]} />
            <View style={[styles.header, { borderBottomColor: t.hairline }]}>
              <Text style={[titleStyle(15, t.chromeText), styles.headerTitle]} numberOfLines={1}>
                {title}
              </Text>
              <IconButton
                glyph="close"
                label="Close"
                size={16}
                tone={t.chromeDim}
                variant="recess"
                onPress={onClose}
              />
            </View>
            <ScrollView
              style={styles.body}
              contentContainerStyle={styles.bodyContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
            {footer ? (
              <View style={[styles.footer, { borderTopColor: t.hairline }]}>{footer}</View>
            ) : null}
          </Animated.View>
        </KeyboardAvoidingView>
      </Scrim>
    </Modal>
  );
}

const styles = StyleSheet.create({
  pin: { flex: 1, justifyContent: 'flex-end', pointerEvents: 'box-none' },
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    // 0 -16px 44px rgba(0,0,0,0.6) — iOS only; the scrim carries Android
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -16 },
    shadowOpacity: 0.6,
    shadowRadius: 22,
  },
  bgCanvas: { position: 'absolute', top: 0, left: 0, right: 0 },
  grip: {
    width: 38,
    height: 4,
    borderRadius: radii.pill,
    opacity: 0.5,
    alignSelf: 'center',
    marginTop: 9,
    marginBottom: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 6,
    paddingHorizontal: spacing.s4,
    paddingBottom: spacing.s3,
    borderBottomWidth: 1,
  },
  headerTitle: { flex: 1 },
  body: { flexGrow: 0, flexShrink: 1 },
  bodyContent: { padding: spacing.s4 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: spacing.s3,
    paddingHorizontal: spacing.s4,
    borderTopWidth: 1,
  },
});
