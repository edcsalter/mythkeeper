# Task Breakdown: Agentic AI Development Efficiency

**Plan**: `specs/20260729-agentic-dev-efficiency/plan.md`
**Created**: 2026-07-29
**Status**: Ready
**Total**: 34 tasks

## Task Format
- `T{NNN}` — sequential task ID
- `[P]` — parallel execution marker (different files, no dependency on other incomplete tasks)
- Plan-phase column keeps traceability to plan.md Phases 0–7
- Tests come before implementation (TDD) for all new tooling code

---

## Phase 3.1 — Setup (plan Phase 0: unblock the fan-out)

| ID | P | Plan | Task | File(s) |
|----|---|------|------|---------|
| T001 | | P0 | Build root layout: font loading (Cinzel, Cinzel Decorative, Crimson Pro), `ThemeProvider`, `SafeAreaProvider`, zustand store hydration gate, `RollHost` provider | `app/_layout.tsx` |
| T002 | | P0 | Build tab layout wiring `src/ui/BottomNav.tsx` (Altar · Hero · raised-d20 Roll · Tomes · Forge) + `TopBar` with fake realm-sync pulse | `app/(tabs)/_layout.tsx` |
| T003 | [P] | P0 | Route stubs (screen title via typography helpers + safe area, nothing else) for the 5 tabs | `app/(tabs)/index.tsx`, `app/(tabs)/hero.tsx`, `app/(tabs)/roll.tsx`, `app/(tabs)/tomes.tsx`, `app/(tabs)/forge.tsx` |
| T004 | [P] | P0 | Route stubs for pushed screens | `app/roster.tsx`, `app/vault.tsx` |
| T005 | [P] | P0 | Boot Maestro flow: launch `com.edcsalter.mythkeeper` → assertVisible Hub title → takeScreenshot | `.maestro/boot.yaml` |
| T006 | | P0 | Gate: `npm run verify` exits 0 and `npx expo export --platform ios` boot check exits 0 (delete `dist/` after) | — |
| T007 | | P0 | Commit entire foundation in conventional commits (theme, ui, data, dice, glyphs, app shell, config, docs); tag `foundation-freeze`; run `graphify update .` | repo root |
| T008 | [P] | P3 | Create pipeline state scaffold: empty state file with the 7 packages at `Specified`, plus directory for acceptance files | `docs/pipeline/state.json`, `docs/acceptance/` |

**Checkpoint (AC1)**: `main` green, tagged, graph current. No worktree exists before this line.

---

## Phase 3.2 — Tests first (TDD, red phase)

| ID | P | Plan | Task | File(s) |
|----|---|------|------|---------|
| T009 | [P] | P2 | Lint-rule fixtures: minimal `.tsx` samples that MUST fail (hex/rgba literal in style, `FlatList` import, `ScrollView`+map list, raw `fontFamily`/`fontSize`) and twins that MUST pass; jest test runs ESLint programmatically against them | `tools/__tests__/lint-rules.test.ts`, `tools/__tests__/fixtures/lint/*` |
| T010 | [P] | P2 | Fidelity-checker tests: fixtures for icon-only pressable without `accessibilityLabel`, uppercase-D dice notation, ASCII hyphen where U+2212 required, route file missing safe-area wrapper — pass and fail case per rule | `tools/__tests__/check-fidelity.test.ts`, `tools/__tests__/fixtures/fidelity/*` |
| T011 | [P] | P3 | Driver state-machine tests (mocked stage runner): legal transitions only (`Specified→Decomposed→InFlight→Verifying→Integrating→Accepted`), refute loop returns to `InFlight` with findings, 2-refute cap → `Blocked`, `rate-limited` → `Blocked` and resumes, kill/resume never repeats a completed stage, `InFlight→Accepted` without `Verifying` is impossible | `tools/__tests__/pipeline-state.test.ts` |
| T012 | [P] | P4 | Seeded-defect branches (local only, never merged): `scratch/seed-lint` (one violation per mechanical rule) and `scratch/seed-behavior` (HP clamp off-by-one in a scratch feature module) for gate validation in T024/T027 | scratch branches |

**Checkpoint**: T009–T011 committed and FAILING (implementations don't exist yet).

---

## Phase 3.3 — Core implementation (green phase)

| ID | P | Plan | Task | File(s) |
|----|---|------|------|---------|
| T013 | [P] | P1 | Acceptance criteria file per package ×7 — distilled from its WORK-PACKAGES.md row + DESIGN SPEC §6 + screen PNGs: required screen states, verbatim copy strings, state-model numbers, owned-file boundary. Agent-generated (Sonnet tier), one subagent per package, human skims each | `docs/acceptance/hub.md`, `roster.md`, `sheet.md`, `dice-tray.md`, `tomes.md`, `builder.md`, `vault.md` |
| T014 | | P2 | ESLint flat-config rules scoped to `src/features/**` and `app/**`: ban hex/rgba style literals, `no-restricted-imports` for `FlatList`, ban raw `fontFamily`/`fontSize` outside `src/theme/` — until T009 passes | `eslint.config.js` |
| T015 | | P2 | Implement fidelity checker (rules from T010) with file-glob CLI; wire into verify: `"verify": "npm run typecheck && npm run lint && node tools/check-fidelity.mjs && npm test"` — until T010 passes | `tools/check-fidelity.mjs`, `package.json` |
| T016 | | P3 | Implement pipeline driver: per-package worktree create + `npm install`, headless stages (`claude -p … --permission-mode acceptEdits` build/test-writer, read-only review, parse `VERDICT:` block), state persistence per T011 semantics, per-stage timeout, concurrency cap 2, per-stage cost/duration ledger, integrator-ready queue, `graphify update .` after merge — until T011 passes | `tools/pipeline.ps1` |
| T017 | [P] | P4 | Behavior-verifier agent definition: input = `git diff main...HEAD` + `docs/acceptance/<pkg>.md` ONLY (never builder report/reasoning); stance = refute with a concrete input/state/sequence per claim; output = verdict block with evidence; no fixes | `.claude/agents/behavior-verifier.md` |
| T018 | [P] | P1+P2 | Update feature-builder: grade against `docs/acceptance/<pkg>.md`; return conclusions only (no transcripts/full diffs); note mechanical rules are lint-enforced | `.claude/agents/feature-builder.md` |
| T019 | [P] | P1+P2 | Update design-reviewer: drop mechanically-enforced checks (grep for hex etc.) — judgment-only checklist (layout vs PNG, copy fidelity, motion feel, component reuse); grade against acceptance file; conclusions only | `.claude/agents/design-reviewer.md` |
| T020 | [P] | P1 | Update test-writer: acceptance file as oracle for spec numbers; conclusions only | `.claude/agents/test-writer.md` |
| T021 | [P] | P5 | Model-routing table + Pro-quota notes (Sonnet 5 default; Opus 5 budgeted for sheet/dice-tray/integrator/foundation; verifier lanes per plan; concurrency 2; `rate-limited` pause behavior) added to CLAUDE.md orchestration section; driver reads it via `--model` flags in T016 stage configs | `CLAUDE.md` |

**Checkpoint (AC2, AC3 partial, AC4 partial, AC6)**: T009–T011 all PASSING.

---

## Phase 3.4 — Integration

| ID | P | Plan | Task | File(s) |
|----|---|------|------|---------|
| T022 | | P4 | Wire both verifier lanes into driver `Verifying` stage: design-reviewer (Claude, fresh) + behavior verifier via Cursor CLI (`agent -p --output-format json`, non-Claude model), fail-open to fresh Claude session; any evidenced refutation → `InFlight` with findings; both survive → integrator queue | `tools/pipeline.ps1` |
| T023 | | P6 | CI workflow on PR to `main`: `npm ci` → `npm run verify` → `npx expo export --platform ios`; Maestro deliberately excluded (local-emulator only per decision) | `.github/workflows/verify.yml` |
| T024 | | P2 | Gate AC3: on `scratch/seed-lint` (T012), confirm `npm run verify` fails on every seeded mechanical violation; delete branch after | — |
| T025 | | P3 | Gate AC4: dry-run driver against a scratch package config; kill mid-stage; confirm resume from `docs/pipeline/state.json` skips completed stages | — |
| T026 | | P6 | Gate AC7: open a PR with a seeded type error; confirm CI blocks it; close PR | — |
| T027 | | P4 | Gate AC5: run behavior verifier against `scratch/seed-behavior` (T012) with diff + acceptance file only; confirm it catches the clamp bug with evidence; delete branch after | — |

---

## Phase 3.5 — Polish (plan Phase 7: pilot, then fan out)

| ID | P | Plan | Task | File(s) |
|----|---|------|------|---------|
| T028 | | P7 | Pilot: run `hub` end-to-end through the driver (worktree → build → both verifier lanes → test-writer), recording per-stage wall-clock, cost, human touches, findings | driver run; `docs/pipeline/state.json` |
| T029 | | P7 | Human-triggered integrator run merges `feat/hub` with full gauntlet; on green, `graphify update .` (automated in driver) | main repo |
| T030 | | P7 | Pilot retro appended to plan.md: cost ledger, escaped defects vs verifier findings, Pro-quota pressure (upgrade decision), Maestro-in-CI revisit (EAS deferred-decision), driver friction fixes | `specs/20260729-agentic-dev-efficiency/plan.md` |
| T031 | | P7 | Apply retro fixes to driver/agents; bump concurrency cap if quota allowed headroom | `tools/pipeline.ps1`, `.claude/agents/*` |
| T032 | | P7 | Fan out: launch remaining packages at the confirmed concurrency cap, cheapest-first seed order (tomes, vault → roster, builder → sheet → dice-tray) | driver runs |
| T033 | | P7 | Integrate remaining packages in fixed merge order as each reaches the queue (roster → tomes → vault → builder → sheet → dice-tray), revert-don't-patch per existing protocol | main repo |
| T034 | | — | Close out: update `CLAUDE.md` §Orchestration to describe the driver as the primary loop (manual `claude -p` retained as fallback); mark spec ACs done | `CLAUDE.md`, `specs/20260729-agentic-dev-efficiency/spec.md` |

---

## Dependencies Graph

```
T001 → T002 → T003/T004 (shell before stubs reference nav)
T003,T004,T005 → T006 → T007 (verify before commit/tag)
T007 → everything below (foundation-freeze is the global gate)
T008 → T016 (state file scaffold before driver)
T009 → T014   T010 → T015   T011 → T016 (TDD: red before green)
T013 → T017,T018,T019,T020 (acceptance files before agent-prompt updates reference them)
T016 + T017 + T021 → T022 (driver + verifier + routing before lane wiring)
T012 → T024,T027 (seeded branches before gate checks)
T014,T015 → T024   T016 → T025   T023 → T026   T022 → T027
T022,T024,T025,T026,T027 → T028 (all gates green before pilot)
T028 → T029 → T030 → T031 → T032 → T033 → T034
```

## Parallel Execution Examples

- **After T002**: T003, T004, T005, T008 in one batch (disjoint files).
- **After T007**: T009, T010, T011, T012 in one batch (test authoring, disjoint files); T013 can run alongside as 7 cheap-tier subagents (one per acceptance file).
- **After T013**: T017, T018, T019, T020, T021 in one batch (five different agent/docs files).
- **Gates T024–T027** are sequential-ish only because each occupies the working tree briefly; T026 (CI PR) can run alongside any of them.

## Validation Checklist
- [x] Every spec AC has tasks: AC1→T001–T007, AC2→T013, AC3→T014/T015/T024, AC4→T016/T025, AC5→T017/T022/T027, AC6→T021, AC7→T023/T026
- [x] Tests (T009–T011) precede implementations (T014–T016)
- [x] [P] tasks touch disjoint files with satisfied dependencies
- [x] Each task names exact file path(s) or is an explicit gate/run task
- [x] IDs sequential T001–T034
- [x] Dependencies documented
