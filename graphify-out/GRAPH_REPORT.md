# Graph Report - .  (2026-07-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 559 nodes · 1130 edges · 47 communities (24 shown, 23 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ead5bec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useTheme
- stores.ts
- dice-physics.jsx
- screens-char.jsx
- scripts
- roster-data.jsx
- CompactRollOverlay.tsx
- screens-roster.jsx
- dice3d.jsx
- tsconfig.json
- ui.jsx
- expo
- tweaks-panel.jsx
- dice-integration.jsx
- screens-hub-dice.jsx
- dice-sound.js
- react
- dependencies
- TorchGlow.tsx
- plugins
- glyphs.jsx
- BuilderScreen
- eslint.config.js
- @expo-google-fonts/cinzel
- expo
- expo-blur
- expo-gl
- @expo-google-fonts/cinzel-decorative
- @expo-google-fonts/crimson-pro
- expo-haptics
- expo-linking
- expo-status-bar
- jest-expo
- react-native
- @react-native-async-storage/async-storage
- react-native-gesture-handler
- react-native-reanimated
- react-native-safe-area-context
- react-native-screens
- react-native-svg
- react-native-worklets
- @shopify/flash-list
- @shopify/react-native-skia
- three

## God Nodes (most connected - your core abstractions)
1. `useTheme()` - 62 edges
2. `alpha()` - 37 edges
3. `mix()` - 34 edges
4. `MkDiceEngine` - 19 edges
5. `react` - 16 edges
6. `radii` - 16 edges
7. `Glyph()` - 14 edges
8. `spacing` - 14 edges
9. `fonts` - 14 edges
10. `em()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `MkCyclingDie()` --references--> `react`  [EXTRACTED]
  design/handoff/dice-integration.jsx → package.json
- `TweaksPanel()` --references--> `react`  [EXTRACTED]
  design/handoff/tweaks-panel.jsx → package.json
- `TweakRadio()` --references--> `react`  [EXTRACTED]
  design/handoff/tweaks-panel.jsx → package.json
- `TweakNumber()` --references--> `react`  [EXTRACTED]
  design/handoff/tweaks-panel.jsx → package.json
- `HpControl()` --references--> `react`  [EXTRACTED]
  design/handoff/ui.jsx → package.json

## Import Cycles
- None detected.

## Communities (47 total, 23 thin omitted)

### Community 0 - "useTheme"
Cohesion: 0.05
Nodes (98): useSyncStore, TagKind, AttackResult, AttackResultCard(), CardHead(), CardShell(), DamageResultCard(), Glyph() (+90 more)

### Community 1 - "stores.ts"
Cohesion: 0.08
Nodes (43): autoTagsFor(), emptyFilters(), filterRoster(), heroTagIds(), hpForNewHero(), LEVEL_BANDS, LevelBand, ROSTER (+35 more)

### Community 2 - "dice-physics.jsx"
Cohesion: 0.11
Nodes (20): MkDiceEngine, MKDP_GEO, MKDP_MAT, MKDP_POLY, mkdpAssignValues(), mkdpBuild(), mkdpCentroid(), mkdpCss() (+12 more)

### Community 3 - "screens-char.jsx"
Cohesion: 0.08
Nodes (14): ABILITY_INFO, ACTION_GLYPH, ANCESTRIES, buildInventory(), CLASSES, fmtTime(), inputStone, LightPanel() (+6 more)

### Community 4 - "scripts"
Cohesion: 0.07
Nodes (28): eslint, eslint-config-expo, devDependencies, eslint, eslint-config-expo, @testing-library/react-native, @types/react, @types/three (+20 more)

### Community 5 - "roster-data.jsx"
Cohesion: 0.09
Nodes (17): App(), SKIN_SWATCHES, TWEAK_DEFAULTS, autoTagsFor(), CLASS_GLYPH, emptyFilters(), FacetChip(), filterRoster() (+9 more)

### Community 6 - "CompactRollOverlay.tsx"
Cohesion: 0.16
Nodes (21): DieSides, formatFormula(), formatMod(), nextGeneration(), rollDie(), RollOutcome, rollPool(), RollRequest (+13 more)

### Community 7 - "screens-roster.jsx"
Cohesion: 0.11
Nodes (7): ABIL_ORDER, ActiveFilterChips(), CLASS_HUE, HeroListCard(), modOf(), modStr(), resolveTag()

### Community 8 - "dice3d.jsx"
Cohesion: 0.18
Nodes (12): CAM, DiceField3D(), Die3D(), DIE_CACHE, getDie(), LIGHT, orientFor(), POLY (+4 more)

### Community 9 - "tsconfig.json"
Cohesion: 0.12
Nodes (16): design, dist, docs, expo-env.d.ts, expo/tsconfig.base, .expo/types/**/*.ts, node_modules, **/*.ts (+8 more)

### Community 10 - "ui.jsx"
Cohesion: 0.14
Nodes (6): AbilityStone(), adjBtn(), BottomNav(), fieldStyle, HpControl(), navLabel()

### Community 11 - "expo"
Cohesion: 0.14
Nodes (13): typedRoutes, expo, experiments, ios, name, newArchEnabled, orientation, scheme (+5 more)

### Community 12 - "tweaks-panel.jsx"
Cohesion: 0.15
Nodes (5): TweakColor(), TweakNumber(), TweakRadio(), TweaksPanel(), __twkIsLight()

### Community 13 - "dice-integration.jsx"
Cohesion: 0.29
Nodes (9): AttackResultCard(), AttackTrayFlow(), CompactRollOverlay(), DamageResultCard(), MkCyclingDie(), MKDI_D20, MKDI_SHAPES, mkMod() (+1 more)

### Community 14 - "screens-hub-dice.jsx"
Cohesion: 0.20
Nodes (5): DICE_TYPES, DiceScreen(), HERO, stepBtn, summarize()

### Community 15 - "dice-sound.js"
Cohesion: 0.42
Nodes (7): boxImpulse(), build(), clack(), prime(), roll(), setEnabled(), unlock()

### Community 16 - "react"
Cohesion: 0.25
Nodes (9): ConsumeHealDialog(), roll4drop(), rollN(), SatchelSection(), SpellDialog(), SwipeRow(), useTweaks(), react (+1 more)

### Community 17 - "dependencies"
Cohesion: 0.22
Nodes (9): cannon-es, expo-constants, jest, dependencies, cannon-es, expo-constants, jest, zustand (+1 more)

### Community 19 - "TorchGlow.tsx"
Cohesion: 0.29
Nodes (6): FRAMES, OPACITY, SCALE, TorchGlow(), TX, TY

### Community 20 - "plugins"
Cohesion: 0.40
Nodes (5): plugins, expo-font, expo-router, expo-font, expo-router

### Community 22 - "BuilderScreen"
Cohesion: 0.50
Nodes (4): BuilderScreen(), chipBtn(), roll3(), rollInOrder()

## Knowledge Gaps
- **154 isolated node(s):** `name`, `slug`, `version`, `orientation`, `scheme` (+149 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dice-physics.jsx`, `screens-char.jsx`, `ui.jsx`, `tweaks-panel.jsx`, `dice-integration.jsx`, `dependencies`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `scripts`, `react`, `plugins`, `@expo-google-fonts/cinzel`, `expo`, `expo-blur`, `expo-gl`, `@expo-google-fonts/cinzel-decorative`, `@expo-google-fonts/crimson-pro`, `expo-haptics`, `expo-linking`, `expo-status-bar`, `jest-expo`, `react-native`, `@react-native-async-storage/async-storage`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `react-native-worklets`, `@shopify/flash-list`, `@shopify/react-native-skia`, `three`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Why does `PhysicsDiceArena()` connect `dice-physics.jsx` to `react`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **What connects `name`, `slug`, `version` to the rest of the system?**
  _154 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useTheme` be split into smaller, more focused modules?**
  _Cohesion score 0.054823039555863984 - nodes in this community are weakly interconnected._
- **Should `stores.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `dice-physics.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10741971207087486 - nodes in this community are weakly interconnected._