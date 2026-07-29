// Label-over-numeral stat (ui.jsx StatMini, audit MK-08).

import { Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { label as labelType, numeral } from '@/theme/typography';

export function StatMini({
  label,
  value,
  tone,
  size = 'md',
  align = 'center',
}: {
  label: string;
  value: string | number;
  tone?: string;
  size?: 'lg' | 'md' | 'sm';
  align?: 'left' | 'center' | 'right';
}) {
  const { t } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={[labelType('sm', t.chromeFaint), { textAlign: align }]}>{label}</Text>
      <Text style={[numeral(size, tone ?? t.chromeText), { textAlign: align, marginTop: 1 }]}>
        {value}
      </Text>
    </View>
  );
}
