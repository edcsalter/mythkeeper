# Spec: Increase Agentic AI Development Efficiency on MythKeeper

**Created**: 2026-07-29
**Status**: Accepted (derived from user request; no formal /buddy:spec run)

## Problem

MythKeeper is built by a multi-agent pipeline (feature-builder → design-reviewer →
test-writer → integrator, one git worktree per work package) defined in `CLAUDE.md` and
`docs/WORK-PACKAGES.md`. The pipeline is structurally sound but operationally manual:
every step is a human-typed `claude -p` invocation, pipeline state lives only in the
human's head, verification burns frontier-model tokens on mechanically checkable rules,
and there is no CI safety net, no model/effort routing, and no spend control.

## Goal

Reduce wall-clock time and cost per work package, and reduce human toil per package,
without weakening the existing quality gates (design fidelity, token discipline,
revert-don't-patch integration).

## Inputs

1. "AI Coding Agent Landscape Report: Mid-2026" (user-provided) — especially the
   Organization Patterns section (Patterns 1–7 and the anti-pattern table).
2. Online research performed 2026-07-29: Claude Code worktree/subagent/agent-teams
   documentation and practitioner guides, adversarial-verification protocols
   (builder/verifier separation, fresh-context critics), Cursor CLI headless mode,
   Expo EAS Workflows Maestro integration.
3. The repository's current state (foundation partially built and uncommitted; no
   `app/` shell, no `.maestro/`, no `specs/`, no CI).

## Acceptance criteria (gradeable)

- AC1: `main` contains a committed, verified foundation (typecheck, lint, test all exit
  0) including the app shell, route stubs, and `.maestro/boot.yaml`, tagged
  `foundation-freeze`.
- AC2: Each of the 7 work packages has a gradeable acceptance file
  `docs/acceptance/<pkg>.md` that a fresh-context verifier can grade pass/fail without
  seeing the implementation conversation.
- AC3: Mechanical design rules (hardcoded colors/spacing, FlatList/ScrollView-for-lists,
  missing accessibilityLabel) are enforced by lint/scripts inside `npm run verify`, not
  by LLM review.
- AC4: A pipeline driver script exists that runs build → review → test for a package
  headlessly, persists package state to a file in the repo, and is resumable after
  interruption.
- AC5: Verification of a package uses at least one fresh-context verifier that sees only
  the diff and the acceptance criteria (never the builder's reasoning), prompted to
  refute rather than confirm.
- AC6: Model/effort routing is documented and applied: cheap tier for mechanical tasks,
  frontier tier for architecture-risk packages and for verification, never the same
  instance verifying its own work.
- AC7: CI runs `npm run verify` plus an `expo export` boot check on every PR to `main`.
