# Mythkeeper — Work-Package Decomposition

Seven file-disjoint packages over a shared foundation. **No two packages own the same
file.** Prototype files (`design/handoff/`) and screen references
(`design/handoff/docs/screens/*.png` — the single copy; there is no separate references
folder) are read-only inputs — any package may read any of them; ownership below applies
to files in the app source tree.

## Phase 0 — Foundations (built directly on `main`, before anything branches)

Must compile (`tsc --noEmit`), lint, and boot to the tab shell before any worktree is
created. Frozen once the parallel phase starts — foundation changes go through the
integrator only.

Owned by foundations:

| Area | Files |
|---|---|
| App shell | `app/_layout.tsx` (fonts, theme, safe-area, stores), `app/(tabs)/_layout.tsx` (custom BottomNav: Altar · Hero · raised-d20 Roll · Tomes · Forge; TopBar; fake realm-sync pulse) |
| Route placeholders | one stub per route so navigation always resolves; each stub is handed to its package below |
| Design tokens | `src/theme/theme.ts` (all 5 Realm Skins + Table-mode modifier, lifted from `styles.css` :root/skin blocks), `src/theme/typography.ts` (type roles §3.3), `src/theme/motion.ts` (named curves/durations §8) |
| Glyphs | `src/glyphs/paths.ts` (33 rune paths), `src/glyphs/Glyph.tsx`, `src/glyphs/RuneMedallion.tsx` |
| UI primitives (from `ui.jsx`, `roster-data.jsx`, `styles.css`) | `src/ui/`: Slab/Parch surfaces, TopBar, BottomNav, SectionLabel, Seal, StatMini, Readout, Meter, IconButton, AbilityStone, HpControl, CountStepper, Divider, Tag, FacetChip, BottomSheet, Scrim, Dialog |
| Data layer (from `roster-data.jsx`) | `src/data/types.ts` (Hero, GameSystem, Tag taxonomy, Filters, Bag, LightSource), `src/data/systems.ts`, `src/data/seed.ts`, `src/data/filters.ts`, `src/data/stores.ts` (zustand: roster/settings/bag/lights, AsyncStorage persistence) |
| Dice core (math only + fast surfaces) | `src/dice/core.ts` (notation, rollN, d100 pairing, crit/fumble rules, generation ids), `src/dice/RollHost.tsx` (typed roll-overlay API + provider), `src/dice/overlays/CompactRollOverlay.tsx` (fast-mode: silhouettes + values, §7.3 reduced-motion path), `src/dice/overlays/cards.tsx` (Attack/Damage result cards, §7.4 card phase) |
| Config | `package.json`, `tsconfig.json`, `app.json`, `.maestro/boot.yaml` (app boots to Hub shell + screenshot) |

## Parallel packages

Worktrees live **outside OneDrive** at `C:\Users\edwar\worktrees\mythkeeper\<pkg>` —
each needs its own `node_modules`, and OneDrive sync on those would thrash (the main
repo can stay where it is).

| Pkg | Branch | Worktree | Owns (app tree) | Prototype refs (read-only) | Screen refs | Depends on |
|---|---|---|---|---|---|---|
| **Hub** | `feat/hub` | `...\hub` | `app/(tabs)/index.tsx`, `src/features/hub/**`, `.maestro/hub.yaml` | `screens-hub-dice.jsx` 24–166 (HubScreen, MiniStat, RealmRibbon) | `01-hub.png` | foundations |
| **Roster** | `feat/roster` | `...\roster` | `app/roster.tsx`, `src/features/roster/**`, `.maestro/roster.yaml` | `screens-roster.jsx` (all) | `02-roster.png` | foundations |
| **Character Sheet** | `feat/sheet` | `...\sheet` | `app/(tabs)/hero.tsx`, `src/features/sheet/**`, `.maestro/character-sheet.yaml` | `screens-char.jsx` 1–1053 (SheetScreen, combat band, satchel, lights, dialogs), `dice-integration.jsx` (consumer contract only) | `03-character-sheet.png` | foundations (rolls via RollHost fast fallback until Dice merges) |
| **Dice Tray + 3D engine** | `feat/dice-tray` | `...\dice-tray` | `app/(tabs)/roll.tsx`, `src/dice/engine3d/**` (three+cannon port), `src/dice/sound/**`, `src/dice/overlays/arena-flows.tsx` (3D basin, cinematic AttackTrayFlow), `src/dice/implementations.ts` (registers 3D into RollHost), `tools/bake-dice-atlases.mjs`, `assets/dice/**`, `.maestro/dice-tray.yaml` | `dice-physics.jsx`, `dice3d.jsx`, `dice-integration.jsx/.css`, `dice-sound.js`, `screens-hub-dice.jsx` 167–410 (DiceScreen), `assets/slate-v2.png` | `04-dice-tray.png`, `01-d` (pool), `02-d` (result bar), `01-a`/`c` (attack scrim), `01-b`/`02-a`/`02-b`/`03-a` (attack rolling), `04-a` (compact check) | foundations. **Riskiest — isolated, merges last.** |
| **Tomes** | `feat/tomes` | `...\tomes` | `app/(tabs)/tomes.tsx`, `src/features/tomes/**`, `.maestro/tomes.yaml` | `screens-char.jsx` 1370–1474 (RulesetScreen) | `05-tomes.png`, `02-e` | foundations |
| **Builder** | `feat/builder` | `...\builder` | `app/(tabs)/forge.tsx`, `src/features/builder/**`, `.maestro/builder.yaml` | `screens-char.jsx` 1054–1369 (BuilderScreen, MethodPicker, ScorePool) | `06-builder.png`, `01-e` | foundations |
| **Vault** | `feat/vault` | `...\vault` | `app/vault.tsx`, `src/features/vault/**`, `.maestro/vault.yaml` | `screens-char.jsx` 1475–1520 (VaultScreen) | `07-vault.png`, `03-e` | foundations |

Disjointness: route files, `src/features/<pkg>/`, and Maestro flows are unique per
package. `src/dice/` splits cleanly — foundations owns `core.ts`, `RollHost.tsx`,
`overlays/CompactRollOverlay.tsx`, `overlays/cards.tsx`; Dice Tray owns `engine3d/`,
`sound/`, `overlays/arena-flows.tsx`, `implementations.ts`. Nothing else touches
`implementations.ts`, so the 3D upgrade lands without editing any other package's files.

## Merge order (integrator)

```
foundations (main) → hub → roster → tomes → vault → builder → sheet → dice-tray
```

Ascending complexity; Sheet lands before Dice because it is fully functional on the
fast-mode fallback (per spec §7.3/7.4 reduced-motion behavior); Dice merges last so
engine risk never blocks other packages. After each merge: typecheck, lint, tests,
boot + Maestro screenshot. A merge that breaks any of these is reverted, not patched
forward.

## Shared-file change protocol

During the parallel phase, foundation files are frozen. If a package needs a new token
or primitive change, it records the need in its PR description; the integrator applies
it on `main` and worktrees rebase. Packages never edit shared files directly.
