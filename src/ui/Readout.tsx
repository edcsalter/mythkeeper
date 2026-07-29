// Big-numeral readout (ui.jsx Readout, audit MK-01/MK-06) — one contract for
// every roll/result surface. Numeral glows with its own tone.

import { Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { body, label as labelType, numeral, typeScale } from '@/theme/typography';

export function Readout({
  value,
  tone,
  label,
  sub,
  size = 'hero',
}: {
  value: string | number;
  tone?: string;
  label?: string;
  sub?: string;
  size?: 'hero' | 'xl' | 'lg' | 'md';
}) {
  const { t } = useTheme();
  const c = tone ?? t.accent;
  return (
    <View style={{ alignItems: 'center' }}>
      {label != null && <Text style={labelType('md', t.chromeDim)}>{label}</Text>}
      <Text
        style={[
          numeral(size, c),
          {
            textAlign: 'center',
            textShadowColor: c,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 18,
            marginVertical: label != null ? 3 : 0,
          },
        ]}
      >
        {value}
      </Text>
      {sub != null && <Text style={body(typeScale.cap, t.chromeFaint)}>{sub}</Text>}
    </View>
  );
}
