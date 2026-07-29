// Vital seal (ui.jsx Seal) — HP / AC / etc. in a recessed stone cell.

import { Text } from 'react-native';

import { Glyph, type GlyphName } from '@/glyphs/Glyph';
import { SlabRecess } from '@/ui/Surface';
import { spacing, tableNumeralScale } from '@/theme/theme';
import { useTheme } from '@/theme/ThemeProvider';
import { body, label as labelType, numeral } from '@/theme/typography';

export function Seal({
  label,
  value,
  sub,
  glyph,
  tone = 'accent',
}: {
  label: string;
  value: string | number;
  sub?: string;
  glyph: GlyphName;
  tone?: 'accent' | 'danger';
}) {
  const { t, tableMode } = useTheme();
  const c = tone === 'danger' ? t.danger : t.accent;
  return (
    <SlabRecess
      radius={6}
      style={{
        flex: 1,
        paddingTop: spacing.s3,
        paddingHorizontal: spacing.s2,
        paddingBottom: 11,
        alignItems: 'center',
        gap: 3,
      }}
    >
      <Glyph name={glyph} size={18} color={c} />
      <Text
        style={[
          numeral('lg', t.chromeText),
          tableMode && { transform: [{ scale: tableNumeralScale }] },
        ]}
      >
        {value}
      </Text>
      <Text style={labelType('sm', t.chromeDim)}>{label}</Text>
      {sub != null && <Text style={body(11, t.chromeFaint)}>{sub}</Text>}
    </SlabRecess>
  );
}
