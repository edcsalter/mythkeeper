// Zustand stores — the app.jsx state model (settings tweaks, roster, bag +
// light sources, cosmetic realm sync), persisted to AsyncStorage.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { emptyFilters, hpForNewHero } from '@/data/filters';
import { ROSTER, SEED_CUSTOM_TAGS } from '@/data/seed';
import { systemName } from '@/data/systems';
import type {
  Abilities,
  Alignment,
  Ancestry,
  Bag,
  CustomTag,
  Filters,
  GameSystemId,
  Hero,
  HeroClass,
  LightSource,
  Settings,
  SyncState,
} from '@/data/types';

const storage = createJSONStorage(() => AsyncStorage);

/* ---- settings (prototype tweaks panel → app Settings) --------------- */

type SettingsStore = Settings & {
  set: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
};

const SETTINGS_DEFAULTS: Settings = {
  skin: 'dungeon',
  ambientMotion: true,
  dice3d: true,
  tableMode: false,
  rosterLayout: 'list',
  tagColor: 'type',
  diceSound: true,
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...SETTINGS_DEFAULTS,
      set: (key, value) => set((s) => ({ ...s, [key]: value })),
    }),
    {
      name: 'mk-settings',
      storage,
      partialize: (s): Settings => ({
        skin: s.skin,
        ambientMotion: s.ambientMotion,
        dice3d: s.dice3d,
        tableMode: s.tableMode,
        rosterLayout: s.rosterLayout,
        tagColor: s.tagColor,
        diceSound: s.diceSound,
      }),
    },
  ),
);

/* ---- roster: many heroes, one active, shared custom-tag pool -------- */

interface RosterStore {
  roster: Hero[];
  activeId: string;
  customTags: CustomTag[];
  filters: Filters;
  select: (id: string) => void;
  setHp: (v: number | ((hp: number) => number)) => void;
  createHero: (d: {
    name: string;
    klass: HeroClass;
    ancestry: Ancestry;
    align?: Alignment;
    system?: GameSystemId;
    abilities: Abilities;
  }) => void;
  createTag: (label: string) => string;
  assignTag: (heroId: string, tagId: string, on: boolean) => void;
  setFilters: (f: Filters) => void;
}

export const useRosterStore = create<RosterStore>()(
  persist(
    (set, get) => ({
      roster: ROSTER.map((h) => ({ ...h, tags: [...(h.tags || [])] })),
      activeId: ROSTER[0].id,
      customTags: SEED_CUSTOM_TAGS.map((t) => ({ ...t })),
      filters: emptyFilters(),

      select: (id) => set({ activeId: id }),

      // HP mutations clamp 0..hpMax on the active hero
      setHp: (v) =>
        set((s) => ({
          roster: s.roster.map((h) => {
            if (h.id !== s.activeId) return h;
            const next = typeof v === 'function' ? v(h.hp) : v;
            return { ...h, hp: Math.max(0, Math.min(h.hpMax, next)) };
          }),
        })),

      createHero: (d) => {
        const id = 'hero-' + Date.now().toString(36);
        const hpv = hpForNewHero(d.klass, d.abilities);
        const system = d.system || 'OSE';
        const hero: Hero = {
          id,
          name: (d.name || '').trim() || 'Unnamed Hero',
          klass: d.klass,
          level: 1,
          ancestry: d.ancestry,
          align: d.align || 'Neutral',
          system,
          ruleset: systemName(system),
          hp: hpv,
          hpMax: hpv,
          ac: 12,
          init: '+0',
          speed: 30,
          abilities: d.abilities,
          notes: '',
          tags: [],
        };
        set((s) => ({ roster: [hero, ...s.roster], activeId: id, filters: emptyFilters() }));
      },

      // case-insensitive dedupe against the pool; returns the (new or found) id
      createTag: (label) => {
        const clean = label.trim();
        const existing = get().customTags.find(
          (ct) => ct.label.toLowerCase() === clean.toLowerCase(),
        );
        if (existing) return existing.id;
        const id = 'ct-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        set((s) => ({ customTags: [...s.customTags, { id, label: clean }] }));
        return id;
      },

      assignTag: (heroId, tagId, on) =>
        set((s) => ({
          roster: s.roster.map((h) =>
            h.id === heroId
              ? {
                  ...h,
                  tags: on
                    ? Array.from(new Set([...(h.tags || []), tagId]))
                    : (h.tags || []).filter((x) => x !== tagId),
                }
              : h,
          ),
        })),

      setFilters: (f) => set({ filters: f }),
    }),
    {
      name: 'mk-roster',
      storage,
      partialize: (s) => ({ roster: s.roster, activeId: s.activeId, customTags: s.customTags }),
    },
  ),
);

export function useActiveHero(): Hero {
  return useRosterStore((s) => s.roster.find((h) => h.id === s.activeId) ?? s.roster[0]);
}

/* ---- inventory: consumable bag + burning light sources -------------- */

interface InventoryStore {
  bag: Bag;
  setBagCount: (key: keyof Bag, n: number) => void;
  lights: LightSource[];
  light: (item: {
    id: string;
    name: string;
    glyph: string;
    minutes: number;
    consumable: boolean;
    bagKey?: keyof Bag;
  }) => void;
  snuff: (uid: string) => void;
  relight: (uid: string) => void;
  discard: (uid: string) => void;
  tick: () => void;
}

export const useInventoryStore = create<InventoryStore>()(
  persist(
    (set, get) => ({
      bag: { heal: 2, torch: 6, candle: 3, scroll: 1 },

      setBagCount: (key, n) => set((s) => ({ bag: { ...s.bag, [key]: n } })),

      lights: [],

      light: (item) => {
        const total = item.minutes * 60;
        const source: LightSource = {
          uid: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          kind: item.id,
          name: item.name,
          glyph: item.glyph,
          total,
          state: 'lit',
          expires: Date.now() + total * 1000,
          remaining: total,
        };
        set((s) => ({
          lights: [...s.lights, source],
          bag:
            item.consumable && item.bagKey
              ? { ...s.bag, [item.bagKey]: Math.max(0, (s.bag[item.bagKey] || 0) - 1) }
              : s.bag,
        }));
      },

      // snuff: pause and preserve the time left
      snuff: (uid) =>
        set((s) => ({
          lights: s.lights.map((l) =>
            l.uid === uid && l.state === 'lit'
              ? {
                  ...l,
                  state: 'snuffed' as const,
                  remaining: Math.max(0, (l.expires - Date.now()) / 1000),
                }
              : l,
          ),
        })),

      // relight: resume from the preserved time
      relight: (uid) =>
        set((s) => ({
          lights: s.lights.map((l) =>
            l.uid === uid && l.state === 'snuffed'
              ? { ...l, state: 'lit' as const, expires: Date.now() + l.remaining * 1000 }
              : l,
          ),
        })),

      discard: (uid) => set((s) => ({ lights: s.lights.filter((l) => l.uid !== uid) })),

      // drop lit sources past expires; the 1 s interval lives in the consuming
      // screen. No-op ticks skip the set so persist isn't written at 1 Hz.
      tick: () => {
        const now = Date.now();
        const ls = get().lights;
        const next = ls.filter((l) => l.state !== 'lit' || l.expires > now);
        if (next.length !== ls.length) set({ lights: next });
      },
    }),
    {
      name: 'mk-inventory',
      storage,
      // lights persist as-is: expires is epoch ms, so a relaunch mid-burn
      // resumes correctly and tick() prunes anything that guttered out.
      partialize: (s) => ({ bag: s.bag, lights: s.lights }),
    },
  ),
);

/* ---- realm sync (cosmetic) ------------------------------------------ */

interface SyncStore {
  sync: SyncState;
  pulse: () => void;
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;

export const useSyncStore = create<SyncStore>()((set) => ({
  sync: 'synced',
  pulse: () => {
    if (syncTimer) clearTimeout(syncTimer);
    set({ sync: 'syncing' });
    syncTimer = setTimeout(() => set({ sync: 'synced' }), 1900);
  },
}));
