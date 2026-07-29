// Tag derivation and roster filtering — logic ported 1:1 from roster-data.jsx.
// Text search matches name OR klass; systems are OR; tags are AND; level range
// is inclusive.

import type { Abilities, AutoTag, CustomTag, Filters, Hero, HeroClass } from '@/data/types';
import { abilityMod, MK_LEVEL_MAX, systemShort } from '@/data/systems';

/** auto (simple) tags — derived from the character sheet; kind drives the type-colour swatch */
export function autoTagsFor(hero: Hero): AutoTag[] {
  return [
    { id: 'ancestry:' + hero.ancestry, label: hero.ancestry, kind: 'ancestry' },
    { id: 'class:' + hero.klass, label: hero.klass, kind: 'class' },
    { id: 'align:' + hero.align, label: hero.align, kind: 'align' },
    { id: 'system:' + hero.system, label: systemShort(hero.system), kind: 'system' },
  ];
}

/** every tag id a hero carries — auto ∪ custom */
export function heroTagIds(hero: Hero): string[] {
  return [...autoTagsFor(hero).map((t) => t.id), ...(hero.tags || [])];
}

/** resolve a custom tag id to its label via the live pool */
export function customLabel(id: string, pool: CustomTag[]): string {
  const t = (pool || []).find((t) => t.id === id);
  return t ? t.label : id;
}

export interface LevelBand {
  id: string;
  label: string;
  min: number;
  max: number;
}

/** level presets (also settable via the range) */
export const LEVEL_BANDS: LevelBand[] = [
  { id: '1-2', label: '1–2', min: 1, max: 2 },
  { id: '3-5', label: '3–5', min: 3, max: 5 },
  { id: '6+', label: '6+', min: 6, max: MK_LEVEL_MAX },
];

export const emptyFilters = (): Filters => ({
  q: '',
  systems: [],
  min: 1,
  max: MK_LEVEL_MAX,
  tags: [],
});

export function filtersActive(f: Filters): boolean {
  return Boolean(
    (f.q && f.q.trim()) || f.systems.length || f.tags.length || f.min > 1 || f.max < MK_LEVEL_MAX,
  );
}

export function countFilters(f: Filters): number {
  return (
    f.systems.length +
    f.tags.length +
    (f.min > 1 || f.max < MK_LEVEL_MAX ? 1 : 0) +
    (f.q && f.q.trim() ? 1 : 0)
  );
}

/** the one filter predicate — text (name/class) · systems (OR) · level range · tags (AND) */
export function filterRoster(roster: Hero[], f: Filters): Hero[] {
  const q = (f.q || '').trim().toLowerCase();
  return roster.filter((h) => {
    if (q && !(h.name.toLowerCase().includes(q) || h.klass.toLowerCase().includes(q))) return false;
    if (f.systems.length && !f.systems.includes(h.system)) return false;
    if (h.level < f.min || h.level > f.max) return false;
    if (f.tags.length) {
      const ids = new Set(heroTagIds(h));
      if (!f.tags.every((t) => ids.has(t))) return false;
    }
    return true;
  });
}

/** new-hero helper (Forge → roster): class hit die + CON mod, floor 1 */
export function hpForNewHero(klass: HeroClass, abilities?: Abilities): number {
  const hd: Record<HeroClass, number> = { Fighter: 8, Cleric: 6, 'Magic-User': 4, Thief: 4 };
  const con = abilities && abilities.CON ? abilities.CON : 10;
  return Math.max(1, (hd[klass] ?? 6) + abilityMod(con));
}
