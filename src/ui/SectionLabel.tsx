// Eyebrow between two fading hairlines — the ".rule" diamond rule (styles.css
// 321–328) as used by SectionLabel in ui.jsx.

import { useId } from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Rect as SvgRect,
  Stop,
} from 'react-native-svg';

import { alpha } from '@/theme/color';
import { spacing } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { eyebrow } from '@/theme/typography';

function Hairline({ color }: { color: string }) {
  // useId output contains ":" which breaks url(#...) references
  const id = 'rule' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg style={{ flex: 1 }} height={1} viewBox="0 0 100 1" preserveAspectRatio="none">
      <Defs>
        <SvgLinearGradient id={id} x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={color} stopOpacity="0" />
          <Stop offset="0.5" stopColor={color} stopOpacity="1" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </SvgLinearGradient>
      </Defs>
      <SvgRect x="0" y="0" width="100" height="1" fill={`url(#${id})`} />
    </Svg>
  );
}

export function SectionLabel({
  children,
  style,
}: {
  children: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTheme();
  const line = alpha(t.accent, 0.6);
  return (
    <View
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.s3 },
        style,
      ]}
    >
      <Hairline color={line} />
      <Text numberOfLines={1} style={eyebrow(t.accent)}>
        {children}
      </Text>
      <Hairline color={line} />
    </View>
  );
}
