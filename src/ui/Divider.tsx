// Hairline divider (ui.jsx Divider, audit MK-09) — one token, both axes.

import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

export function Divider({
  vertical = false,
  size = 22,
  style,
}: {
  vertical?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTheme();
  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      accessibilityElementsHidden
      style={[
        vertical ? { width: 1, height: size, flexShrink: 0 } : { height: 1, alignSelf: 'stretch' },
        { backgroundColor: t.hairline },
        style,
      ]}
    />
  );
}
