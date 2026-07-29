// Text inputs. TextField — recessed stone search-style row (.mk-search,
// styles.css 574–581). NumberField — the shared numeric-field decoration
// (ui.jsx fieldStyle, audit MK-11): black-0.35 fill, accent border, Cinzel
// Decorative numerals.

import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type ReturnKeyTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Box, BoxShadow, Canvas, RoundedRect, rect, rrect } from '@shopify/react-native-skia';

import { Glyph, type GlyphName } from '@/glyphs/Glyph';
import { alpha } from '@/theme/color';
import { radii, spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, typeScale } from '@/theme/typography';

// inset 0 2px 5px rgba(0,0,0,0.55) — deliberate prototype constant
const INNER_SHADOW = 'rgba(0,0,0,0.55)';
const FIELD_HEIGHT = spacing.tapMin;

export function TextField({
  value,
  onChangeText,
  placeholder,
  glyph,
  clearLabel = 'Clear text',
  autoFocus,
  onSubmitEditing,
  returnKeyType,
  style,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  glyph?: GlyphName;
  clearLabel?: string;
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
  returnKeyType?: ReturnKeyTypeOptions;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTheme();
  const [w, setW] = useState(0);

  return (
    <View
      style={[styles.field, style]}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
    >
      {w > 0 ? (
        <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Box box={rrect(rect(0, 0, w, FIELD_HEIGHT), radii.md, radii.md)} color={t.stone2}>
            <BoxShadow dx={0} dy={2} blur={5} color={INNER_SHADOW} inner />
          </Box>
          <RoundedRect
            x={0.5}
            y={0.5}
            width={w - 1}
            height={FIELD_HEIGHT - 1}
            r={radii.md - 0.5}
            style="stroke"
            strokeWidth={1}
            color={t.stoneEdge}
          />
        </Canvas>
      ) : null}
      {glyph ? <Glyph name={glyph} size={16} color={t.chromeFaint} /> : null}
      <TextInput
        style={[styles.input, { color: t.chromeText }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.chromeFaint}
        autoFocus={autoFocus}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          hitSlop={{ top: 9, bottom: 9, left: 9, right: 9 }}
          style={styles.x}
        >
          <Glyph name="close" size={13} color={t.chromeFaint} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function NumberField({
  value,
  onChangeText,
  width = 76,
  fontSize = typeScale.numLg,
  align = 'center',
  autoFocus,
  onBlur,
  onSubmitEditing,
  style,
}: {
  value: string;
  onChangeText: (v: string) => void;
  width?: number;
  fontSize?: number;
  align?: 'left' | 'center' | 'right';
  autoFocus?: boolean;
  onBlur?: () => void;
  onSubmitEditing?: () => void;
  style?: StyleProp<TextStyle>;
}) {
  const { t } = useTheme();
  return (
    <TextInput
      style={[
        styles.number,
        {
          width,
          fontSize,
          textAlign: align,
          color: t.chromeText,
          borderColor: t.accent,
          backgroundColor: alpha('#000000', 0.35),
        },
        style,
      ]}
      value={value}
      onChangeText={onChangeText}
      keyboardType="number-pad"
      selectTextOnFocus
      autoFocus={autoFocus}
      onBlur={onBlur}
      onSubmitEditing={onSubmitEditing}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    height: FIELD_HEIGHT,
    paddingLeft: spacing.s3,
    paddingRight: 10,
    borderRadius: radii.md,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.body,
    fontSize: 15,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  x: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    borderWidth: 1,
    borderRadius: radii.md,
    fontFamily: fonts.numeral,
    fontVariant: ['tabular-nums'],
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
});
