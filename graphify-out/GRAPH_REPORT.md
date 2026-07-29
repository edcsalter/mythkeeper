# Graph Report - mythkeeper  (2026-07-29)

## Corpus Check
- 90 files · ~135,558 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 717 nodes · 1264 edges · 72 communities (39 shown, 33 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ea5a067`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useTheme
- stores.ts
- dice-physics.jsx
- screens-char.jsx
- scripts
- roster-data.jsx
- cards.tsx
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
- What You Must Do When Invoked
- expo-font
- glyphs.jsx
- BuilderScreen
- eslint.config.js
- @expo-google-fonts/cinzel
- expo
- expo-blur
- What You Must Do When Invoked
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
- Orchestration — parallel build with worktrees
- graphify reference: extra exports and benchmark
- graphify reference: extra exports and benchmark
- graphify reference: query, path, explain
- graphify reference: query, path, explain
- integrator.md
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native AGENTS.md integration
- graphify reference: incremental update and cluster-only
- design-reviewer.md
- feature-builder.md
- test-writer.md
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: incremental update and cluster-only
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- .agents/skills/graphify/references/extraction-spec.md
- cannon-es
- .claude/CLAUDE.md
- .claude/skills/graphify/references/extraction-spec.md
- expo-router
- zustand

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
- `TweakNumber()` --references--> `react`  [EXTRACTED]
  design/handoff/tweaks-panel.jsx → package.json
- `TweakRadio()` --references--> `react`  [EXTRACTED]
  design/handoff/tweaks-panel.jsx → package.json
- `TweaksPanel()` --references--> `react`  [EXTRACTED]
  design/handoff/tweaks-panel.jsx → package.json
- `HpControl()` --references--> `react`  [EXTRACTED]
  design/handoff/ui.jsx → package.json

## Import Cycles
- None detected.

## Communities (72 total, 33 thin omitted)

### Community 0 - "useTheme"
Cohesion: 0.05
Nodes (92): useSyncStore, TagKind, Glyph(), GlyphDef, GlyphName, GLYPHS, RuneMedallion(), styles (+84 more)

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

### Community 6 - "cards.tsx"
Cohesion: 0.11
Nodes (33): DieSides, formatFormula(), formatMod(), nextGeneration(), rollDie(), RollOutcome, rollPool(), RollRequest (+25 more)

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
Cohesion: 0.12
Nodes (16): typedRoutes, expo, experiments, ios, name, newArchEnabled, orientation, plugins (+8 more)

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
Cohesion: 0.29
Nodes (7): expo-constants, expo-gl, jest, dependencies, expo-constants, expo-gl, jest

### Community 19 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (24): For /graphify add and --watch, For /graphify query, For the commit hook and native AGENTS.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+16 more)

### Community 22 - "BuilderScreen"
Cohesion: 0.50
Nodes (4): BuilderScreen(), chipBtn(), roll3(), rollInOrder()

### Community 27 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (24): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+16 more)

### Community 47 - "Orchestration — parallel build with worktrees"
Cohesion: 0.12
Nodes (16): 0 · One-time setup, 1 · Start a package (repeat per package, any order, parallel OK), 2 · Build it, 3 · Review + tests (same worktree), 4 · Integrate (from the main repo, after any package reaches PASS + tests), 5 · Clean up a merged package, CLAUDE.md — Conventions for AI agents working in MythKeeper, Commit hygiene (+8 more)

### Community 48 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 49 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 50 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 51 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 52 - "integrator.md"
Cohesion: 0.40
Nodes (4): Foundation-change requests, Merge order (docs/WORK-PACKAGES.md), Per-merge procedure, Reporting

### Community 53 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 54 - "graphify reference: commit hook and native AGENTS.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native AGENTS.md integration, graphify reference: commit hook and native AGENTS.md integration

### Community 55 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 56 - "design-reviewer.md"
Cohesion: 0.50
Nodes (3): Checklist (verify each, cite file:line for every finding), Output, Reference material

### Community 57 - "feature-builder.md"
Cohesion: 0.50
Nodes (3): Definition of done (all of these, verified by commands you actually ran), Hard rules, Inputs (read in this order, before writing any code)

### Community 58 - "test-writer.md"
Cohesion: 0.50
Nodes (3): Definition of done, Rules, Scope

### Community 59 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 60 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 61 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

## Knowledge Gaps
- **267 isolated node(s):** `Usage`, `What graphify is for`, `Step 0 - GitHub repos and multi-path merge (only if a URL or several paths)`, `Step 1 - Ensure graphify is installed`, `Step 2 - Detect files` (+262 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `dice-physics.jsx`, `screens-char.jsx`, `ui.jsx`, `tweaks-panel.jsx`, `dice-integration.jsx`, `dependencies`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `scripts`, `react`, `expo-font`, `@expo-google-fonts/cinzel`, `expo`, `expo-blur`, `@expo-google-fonts/cinzel-decorative`, `@expo-google-fonts/crimson-pro`, `expo-haptics`, `expo-linking`, `expo-status-bar`, `jest-expo`, `react-native`, `@react-native-async-storage/async-storage`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `react-native-worklets`, `@shopify/flash-list`, `@shopify/react-native-skia`, `three`, `cannon-es`, `expo-router`, `zustand`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `PhysicsDiceArena()` connect `dice-physics.jsx` to `react`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `Usage`, `What graphify is for`, `Step 0 - GitHub repos and multi-path merge (only if a URL or several paths)` to the rest of the system?**
  _267 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useTheme` be split into smaller, more focused modules?**
  _Cohesion score 0.05389457120377655 - nodes in this community are weakly interconnected._
- **Should `stores.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0784313725490196 - nodes in this community are weakly interconnected._
- **Should `dice-physics.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10741971207087486 - nodes in this community are weakly interconnected._