// Game systems, class glyphs and ability-mod helpers — typed port of
// roster-data.jsx (systems block) for the Tomes library and hero sheets.

import type { GlyphName } from '@/glyphs/Glyph';
import type { GameSystem, GameSystemId, HeroClass } from '@/data/types';

export const MK_SYSTEMS: GameSystem[] = [
  { id: 'OSE', name: 'Old-School Essentials', short: 'OSE' },
  { id: 'Knave', name: 'Knave 2e', short: 'Knave 2e' },
  { id: 'Shadowdark', name: 'Shadowdark', short: 'Shadowdark' },
  { id: 'Cairn', name: 'Cairn', short: 'Cairn' },
  { id: 'Dolmenwood', name: 'Dolmenwood', short: 'Dolmenwood' },
];

export const MK_LEVEL_MAX = 10;

export const CLASS_GLYPH: Record<HeroClass, GlyphName> = {
  Fighter: 'sword',
  Cleric: 'shield',
  'Magic-User': 'vial',
  Thief: 'gem',
};

export function systemName(id: GameSystemId): string {
  const s = MK_SYSTEMS.find((s) => s.id === id);
  return s ? s.name : id;
}

export function systemShort(id: GameSystemId): string {
  const s = MK_SYSTEMS.find((s) => s.id === id);
  return s ? s.short : id;
}

export function classGlyph(klass: HeroClass): GlyphName {
  return CLASS_GLYPH[klass] ?? 'helm';
}

export function abilityMod(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** "+2" / "−1" — true minus, matching the prototype's numeral style */
export function abilityModStr(score: number): string {
  const m = abilityMod(score);
  return (m >= 0 ? '+' : '−') + Math.abs(m);
}
