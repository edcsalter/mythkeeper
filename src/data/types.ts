// Domain model — typed port of roster-data.jsx + the app.jsx state shapes
// (design spec §9).

import type { SkinId } from '@/theme/theme';

export type AbilityCode = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';
export type Abilities = Record<AbilityCode, number>;

export type GameSystemId = 'OSE' | 'Knave' | 'Shadowdark' | 'Cairn' | 'Dolmenwood';
export interface GameSystem {
  id: GameSystemId;
  name: string;
  short: string;
}

export type HeroClass = 'Fighter' | 'Cleric' | 'Magic-User' | 'Thief';
export type Ancestry = 'Human' | 'Elf' | 'Dwarf' | 'Halfling' | 'Half-Orc' | 'Gnome';
export type Alignment = 'Lawful' | 'Neutral' | 'Chaotic';

export interface Hero {
  id: string;
  name: string;
  klass: HeroClass;
  level: number;
  ancestry: Ancestry;
  align: Alignment;
  system: GameSystemId;
  ruleset: string;
  hp: number;
  hpMax: number;
  ac: number;
  init: string; // display string, e.g. "+1"
  speed: number;
  abilities: Abilities;
  notes: string;
  tags: string[]; // custom tag ids
}

export type TagKind = 'ancestry' | 'class' | 'align' | 'system' | 'custom';
export interface CustomTag {
  id: string;
  label: string;
}
export interface AutoTag {
  id: string;
  label: string;
  kind: TagKind;
}

export interface Filters {
  q: string;
  systems: GameSystemId[];
  min: number;
  max: number;
  tags: string[];
}

/** consumable counts (app.jsx bag) */
export interface Bag {
  heal: number;
  torch: number;
  candle: number;
  scroll: number;
}

export type LightState = 'lit' | 'snuffed';
export interface LightSource {
  uid: string;
  kind: string;
  name: string;
  glyph: string;
  /** total burn seconds */
  total: number;
  state: LightState;
  /** epoch ms when a lit source gutters out */
  expires: number;
  /** seconds remaining (frozen while snuffed) */
  remaining: number;
}

export type RosterLayout = 'list' | 'grid';
export type TagTreatment = 'type' | 'accent' | 'ink';

/** persisted user settings (prototype tweaks — design spec §9/§11) */
export interface Settings {
  skin: SkinId;
  ambientMotion: boolean;
  dice3d: boolean;
  tableMode: boolean;
  rosterLayout: RosterLayout;
  tagColor: TagTreatment;
  diceSound: boolean;
}

export type SyncState = 'synced' | 'syncing' | 'offline';
