# Implementation Plan: Agentic AI Development Efficiency

**Branch**: work lands on `main` (process/tooling changes) — feature packages keep their `feat/<pkg>` branches
**Spec**: `specs/20260729-agentic-dev-efficiency/spec.md`
**Created**: 2026-07-29
**Status**: Ready for Review (clarifications resolved 2026-07-29: cross-model verifier via Cursor CLI; Claude Pro-only routing; local-emulator Maestro)
**Input**: User-provided "AI Coding Agent Landscape Report: Mid-2026" + online research (2026-07-29) + repo survey

---

## Technical Context

### Project Stack
- **Language**: TypeScript (strict), React 19.2 / React Native 0.86
- **Framework**: Expo SDK 57 managed workflow, Expo Router
- **Build/verify**: `npm run verify` = `tsc --noEmit` + `expo lint` + `jest --passWithNoTests`
- **E2E**: Maestro flows per package (planned; `.maestro/` does not exist yet)
- **Agent pipeline**: Claude Code with 4 custom subagents (`.claude/agents/`: feature-builder, design-reviewer, test-writer, integrator), one git worktree per package outside OneDrive, graphify knowledge graph with PreToolUse hook-guards
- **Also available**: the same four roles exist as Cursor subagent types in this workspace, and Cursor CLI (`agent -p --force`) provides a second headless lane with a different model family

### Current state (surveyed 2026-07-29)

| Area | State |
|---|---|
| Foundation source (`src/theme`, `src/ui`, `src/data`, `src/dice`, `src/glyphs`) | Built, **entirely uncommitted** on `main` |
| App shell (`app/_layout.tsx`, `app/(tabs)/_layout.tsx`, route stubs) | **Missing** — Phase 0 of WORK-PACKAGES.md is incomplete |
| `.maestro/boot.yaml` | Missing |
| `feat/*` branches / worktrees | None exist — parallel phase has not started |
| Pipeline execution | Fully manual: human types `claude -p` per step, per package |
| Pipeline state | Not persisted anywhere (lives in the human's head) |
| Mechanical design rules (no hex colors, FlashList, a11y labels) | Enforced only by LLM review (design-reviewer grep checklist) |
| CI | None (`.github/workflows/` absent) |
| Model routing / spend control | None — every step runs whatever the session default is |

### Report patterns → this repo (gap analysis)

| Report pattern | Already present | Gap |
|---|---|---|
| P1 Spec gate | WORK-PACKAGES.md rows + design spec + PNGs | Criteria not gradeable per package; reviewer re-derives them each run |
| P2 Coordinator/worker, conclusion-only returns | Subagent roles exist, depth ≤ 2 | Agent .md files don't require conclusion-only returns |
| P3 Pipeline not barrier | Per-package flow is already a pipeline | Human serializes packages in practice because each step is manual |
| P4 Explicit state machine | — | No persisted state; interruptions lose the run |
| P5 Model/effort routing | — | No routing; no spending caps |
| P6 Adversarial verification | design-reviewer is fresh-context, read-only, sees diff not reasoning | Single lens (design fidelity); nothing refutes behavior/regressions |
| P7 Write isolation, integrate on a spine | Worktrees + fixed merge order + revert-don't-patch | Nothing to change — keep as is |

### Research findings that shape this plan
- Claude Code now has native `--worktree`, subagent `isolation: worktree` frontmatter, agent view (auto-worktree), and experimental agent teams. Practitioner consensus: **agent teams do not isolate files** and add token cost — our file-disjoint worktree design is the recommended shape already; do not migrate to agent teams.
- Review is the throughput bottleneck once builds parallelize ("Run 10 agents, review is your real bottleneck"). Deterministic gates before LLM review and adversarial fresh-context verifiers are the two mitigations with evidence behind them.
- Verifier separation protocols (Proof Loop, AVP, maker-checker studies) agree on: freeze criteria before build, verifier gets diff + criteria only, verifier files a verdict and never fixes, cross-model verification breaks shared blind spots.
- Cursor CLI headless (`agent -p --force`, `--output-format json`) is scriptable and can serve as the cross-model verification lane.
- EAS Workflows has a first-class `maestro` job type chained to a build job — the lowest-glue path to Maestro in CI for Expo apps.

---

## Foundation Check

No `/directive/foundation.md` exists (Plan-skill prerequisite waived). Checked against the repo's own conventions (`CLAUDE.md`):

| Principle | Status | Notes |
|---|---|---|
| Never eject; no `android/`/`ios/` committed | Compliant | Plan adds no native config |
| All styling via `src/theme/` tokens | Strengthened | Phase 2 makes this machine-enforced |
| Foundation frozen during parallel phase; only integrator edits | Compliant | Phase 0 completes and tags the freeze point |
| FlashList, safe-area, `useRoll()` conventions | Strengthened | Moved from review checklist into lint where possible |
| Revert-don't-patch integration | Compliant | Untouched |
| graphify before exploration; `graphify update .` after changes | Compliant | Driver script runs `graphify update .` after each merge |

---

## Implementation Phases

### Phase 0 — Unblock the fan-out (prerequisite, ~half day)
**Deliverable**: committed, tagged, verified foundation on `main`

The single biggest efficiency loss right now is that seven parallelizable packages are
blocked on an incomplete Phase 0. Nothing else in this plan pays off until this ships.

1. Build the missing app shell: `app/_layout.tsx` (fonts, ThemeProvider, safe-area,
   store hydration), `app/(tabs)/_layout.tsx` (BottomNav wiring), one stub per route
   (`index`, `hero`, `roll`, `tomes`, `forge`, `roster`, `vault`).
2. Create `.maestro/boot.yaml` (launch → assertVisible Hub title → takeScreenshot).
3. `npm run verify` green; `npx expo export` boot check green.
4. Commit the entire foundation in conventional commits; tag `foundation-freeze`.
5. `graphify update .` so the graph reflects the shell before builders spawn.

**Gate**: AC1. No worktree is created before this gate passes.

### Phase 1 — Spec gate: gradeable acceptance criteria per package (~half day)
**Deliverable**: `docs/acceptance/<pkg>.md` × 7

Report Pattern 1: agents under-specified don't stall — they confidently build a
plausible wrong thing, and with 7 parallel branches the divergence is discovered 7×
at integration. Freeze criteria before dispatch.

For each package, distill from its WORK-PACKAGES.md row + DESIGN SPEC §6 section +
screen PNGs a checklist a fresh-context verifier can grade pass/fail: required screen
states (empty/active/combat), verbatim copy strings, state-model behaviors with
concrete numbers (HP clamps 0..hpMax, torch 60 min, d100 pairing rule…), owned-file
boundary. Generation itself is agent work (cheap tier, one subagent per package,
human skims each file — this is the one artifact worth human eyes before fan-out).

Update `feature-builder.md`, `design-reviewer.md`, `test-writer.md` to take
`docs/acceptance/<pkg>.md` as the grading oracle, and add to each: **return
conclusions only — never raw transcripts or full diffs** (report Pattern 2).

**Gate**: AC2; spot-check that one acceptance file grades the existing prototype
correctly.

### Phase 2 — Deterministic gates before LLM review (~half day)
**Deliverable**: mechanical rules enforced by `npm run verify`

The design-reviewer currently spends frontier tokens grepping for hex colors. Every
mechanically checkable rule moves into code (report: deterministic Context Gates
backing probabilistic review; also the cheapest cost lever available):

1. ESLint (flat config already present): `no-restricted-syntax`/`no-restricted-imports`
   rules scoped to `src/features/**` and `app/**` — ban hex/rgba literals in styles,
   ban `FlatList` import and `ScrollView`+map for lists, ban raw `fontFamily`/`fontSize`
   outside `src/theme/`.
2. `tools/check-fidelity.mjs`: rules lint can't express — icon-only pressables missing
   `accessibilityLabel`, dice-notation regex (lowercase-d, U+2212), safe-area wrapper
   presence per route file. Wire into `verify`.
3. Trim `design-reviewer.md`'s checklist to judgment-only items (layout vs PNG, copy
   fidelity, motion feel, component reuse) and state explicitly that mechanical checks
   are pre-verified — do not re-run them.

**Gate**: AC3; seeded violation of each rule fails `npm run verify`.

### Phase 3 — Pipeline driver + persisted state machine (~1 day)
**Deliverable**: `tools/pipeline.ps1` + `docs/pipeline/state.json`

Replaces the human-as-orchestrator loop in `CLAUDE.md` §1–3. Per package, the driver:

1. Creates the worktree + branch if absent (`git worktree add … -b feat/<pkg> main`),
   runs `npm install` there.
2. Runs the stages headlessly, piping the stage-appropriate prompt:
   `claude -p … --permission-mode acceptEdits` for build/test-writer,
   read-only invocation for review; parses the reviewer's `VERDICT:` block.
3. Persists state per package in `docs/pipeline/state.json` using the report's
   Pattern 4 states: `Specified → Decomposed → InFlight → Verifying → (findings ⇒
   InFlight) → Integrating → Accepted`, plus `Blocked` with a reason. Resumable: on
   restart the driver picks up from the recorded state. "Builder says done" is never
   terminal — the only path out of `InFlight` is through `Verifying`.
4. Runs packages as a **pipeline, not a barrier** (Pattern 3): each package advances
   through its stages independently; launch order seeds cheapest-first
   (hub, tomes, vault → roster, builder → sheet → dice-tray) but no stage waits on
   sibling packages. Concurrency cap defaults to 2 worktrees (Claude Pro usage windows
   plus review bandwidth — the research consistently finds human review is the real
   bottleneck, so don't build 7 at once on day one).
5. On `Verifying` pass: appends the package to an integrator-ready queue; integration
   itself stays a deliberate, human-triggered `claude -p` integrator run from the main
   repo (merges are the destructive step — keep a human on the trigger).
6. After each successful merge: `graphify update .` (Phase 7 hygiene, automated here).

**Gate**: AC4; kill the driver mid-package and confirm resume continues from the
recorded state without repeating completed stages.

### Phase 4 — Adversarial verification, second lens (~half day)
**Deliverable**: `.claude/agents/behavior-verifier.md` + driver wiring

design-reviewer stays as the design-fidelity lens. Add a second fresh-context verifier
(report Pattern 6; Proof Loop/maker-checker research):

- **Input**: `git diff main...HEAD` + `docs/acceptance/<pkg>.md` only. Explicitly never
  the builder's report or reasoning (anchoring collapses independence).
- **Prompt stance**: *refute* — "find a concrete input, state, or sequence under which
  this change violates a criterion"; every claim needs a trace or a test, no
  "looks correct" verdicts.
- **Cross-model lane** (confirmed): run this verifier via Cursor CLI (`agent -p
  --output-format json`) with a non-Claude model so the two lenses fail differently
  (single-family panels share blind spots). Fails open to a Claude fresh session if
  Cursor CLI is unavailable. Side benefit under Claude Pro: verification spend moves
  off the Claude quota entirely.
- Driver treats the two verdicts per Pattern 6: any refutation with evidence sends the
  package back to `InFlight` with findings attached; survival of both lenses promotes
  to the integrator queue.

**Gate**: AC5; plant one behavior bug (e.g. HP clamp off-by-one) in a scratch branch
and confirm the verifier catches it from diff + criteria alone.

### Phase 5 — Model/effort routing + spend control (~2 hours)
**Deliverable**: routing table in `CLAUDE.md` + driver `--model` flags

Report Pattern 5, with its two hard rules (never route decomposition/architecture
cheap; never verify with the producing instance):

Confirmed constraint: **Claude Pro only** (no Max). Opus 5 is available on Pro but the
5-hour usage windows are tight for sustained agentic work, so the table treats Opus 5
as a scarce resource and offloads what it can to the Cursor lane:

| Task class | Tier | Rationale |
|---|---|---|
| Acceptance-file generation, Maestro YAML scaffolds, test boilerplate | Sonnet 5 | Mechanical; criteria already frozen |
| feature-builder: hub, tomes, vault, roster | Sonnet 5 (default) | Standard implementation against strong contracts |
| feature-builder: sheet, dice-tray; integrator; any foundation change | Opus 5, budgeted | Architecture risk propagates downstream; dice-tray is flagged riskiest |
| Design-fidelity verifier (design-reviewer) | Sonnet 5, fresh context | Judgment-only checklist after Phase 2 shrinks its scope |
| Behavior verifier | Cursor CLI, non-Claude frontier model | Cross-model independence; zero Claude-quota cost |

Pro-specific mitigations: concurrency cap starts at **2** (not 3) so a single 5-hour
window can cover the in-flight builders; the driver's `Blocked` state gets a
`rate-limited` reason so a quota hit pauses cleanly and resumes next window instead of
failing the package. Expect total spend well under the report's ~$100–200/dev/month
band; the driver's per-package stage log is the cost ledger, and the pilot retro
(Phase 7) decides whether Pro limits are the actual bottleneck before any upgrade
decision.

**Gate**: AC6; routing documented and the driver passes the right model per stage.

### Phase 6 — CI safety net (~half day)
**Deliverable**: `.github/workflows/verify.yml`

1. GitHub Actions on PR to `main`: `npm ci` → `npm run verify` → `npx expo export`
   boot check. This backstops the integrator's local gauntlet and catches anything a
   worktree's stale `node_modules` masked.
2. Maestro stays **local-emulator only** (confirmed): the integrator runs
   `.maestro/*.yaml` when an emulator is available and reports honestly when it isn't
   (existing protocol). The EAS Workflows `maestro` job type is the documented upgrade
   path if the pilot shows escaped UI defects that local runs would have caught —
   revisit at the Phase 7 retro, not before.

**Gate**: AC7; a PR with a seeded type error is blocked by CI.

### Phase 7 — Pilot, then fan out (~1 day pilot)
**Deliverable**: `hub` package shipped end-to-end through the new pipeline

Run one package (hub — smallest, first in merge order) through the full automated
loop before opening 3+ concurrent worktrees. Measure per stage: wall-clock, token
cost, human touches, verifier findings vs escaped defects. Fix driver friction, then
fan out to the concurrency cap. This is the report's own closing advice operationalized:
*evaluate on your own codebase* — benchmark noise means the routing table in Phase 5
is a hypothesis until the pilot confirms it.

**Gate**: hub merged to `main` with gauntlet green and pipeline state showing
`Accepted`; retro notes appended to this plan.

---

## Testing Strategy

- **Unit**: `tools/check-fidelity.mjs` gets its own jest tests (rule fixtures: pass and
  fail cases per rule). Driver state transitions tested with a mocked stage runner
  (interrupt/resume, verifier-refute loop, never-skip-Verifying invariant).
- **Integration**: seeded-violation checks at each phase gate (lint rule catches planted
  hex color; behavior-verifier catches planted clamp bug; CI blocks planted type error).
- **End-to-end**: the Phase 7 pilot is the E2E test of the pipeline itself; Maestro
  `boot.yaml` + `hub.yaml` are the E2E tests of the app.
- **Test data**: scratch branches with planted defects, kept local, never merged.

## Risk Assessment

| Risk | Impact | Mitigation |
|---|---|---|
| Foundation defect discovered after 7 branches exist | High | Phase 0 gate + `foundation-freeze` tag; foundation requests flow through integrator only (existing protocol) |
| Verifiers over-refute and the pipeline livelocks (InFlight ⇄ Verifying) | Medium | Cap refute cycles at 2 per package, then `Blocked` for human adjudication with both findings sets attached |
| Headless `claude -p` runs drift or hang unattended | Medium | Driver enforces per-stage timeouts; state file makes any abort resumable; conclusion-only returns keep logs greppable |
| Token spend / Pro quota exhaustion with concurrency | Medium | Concurrency cap 2; routing table (Sonnet default, Opus budgeted); driver pauses on `rate-limited` and resumes next window; per-stage cost ledger reviewed at pilot retro |
| Cross-model verifier lane unavailable (subscription/auth churn — see report's OSS-access warnings) | Low | Fails open to fresh-context same-family verifier; independence preserved even if diversity isn't |
| OneDrive sync on the main repo slows npm/git during integration | Low | Worktrees already live outside OneDrive; if gauntlet times suffer, move main checkout too (report this at pilot retro rather than pre-emptively) |
| Maestro-in-CI cost/flake | Low | Optional phase; local-emulator path with honest "not run" reporting already exists |

## Complexity Tracking

- New code: ~600 lines (driver script ~300, fidelity checker ~150, lint config ~50, CI yaml ~60, verifier agent .md ~40)
- Modified code: ~150 lines (4 agent .md files, CLAUDE.md routing table, package.json verify)
- Test code: ~250 lines (fixtures + driver state tests)
- Docs/criteria: ~7 × acceptance files (agent-generated, human-skimmed)

### Foundation Deviations
Plan-skill prerequisites (PAI install, `/directive/foundation.md`, prior `spec.md`)
were absent; a spec was synthesized from the user request and this plan uses the
default template. No deviations from repo conventions in `CLAUDE.md`.

## Execution Status
- [x] Spec loaded and understood (synthesized `spec.md` in this folder)
- [x] Technical context documented
- [x] Foundation check passed (against `CLAUDE.md` conventions)
- [x] Phases defined
- [x] Testing strategy planned
- [x] Risks assessed
- [x] Clarifications resolved (2026-07-29: cross-model verifier via Cursor CLI; Claude Pro-only routing with Opus 5 budgeted; Maestro local-emulator only, EAS deferred to pilot retro)
