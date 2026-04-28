<!--
SYNC IMPACT REPORT
==================
Version change: [unversioned template] → 1.0.0
Bump rationale: Initial ratification of the project constitution. All placeholder
tokens replaced with concrete principles and governance rules.

Modified principles: N/A (initial adoption)
Added sections:
  - Core Principles
    - I. Code Quality (NON-NEGOTIABLE)
    - II. Testing Standards (NON-NEGOTIABLE)
    - III. User Experience Consistency
    - IV. Performance Requirements
  - Quality Gates & Tooling
  - Development Workflow
  - Governance
Removed sections: None

Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (Constitution Check gate references
       the four principles below; no structural change required)
  - ✅ .specify/templates/spec-template.md (no changes needed; UX/perf
       constraints already accommodated via NEEDS CLARIFICATION pattern)
  - ✅ .specify/templates/tasks-template.md (testing-first task ordering
       remains aligned with Principle II)
  - ✅ .github/prompts/speckit.constitution.prompt.md (no outdated references)

Follow-up TODOs:
  - TODO(RATIFICATION_DATE): Recorded as 2026-04-28 (initial adoption); revise
    if project history predates this date.
-->

# Todo App Spec Kit Constitution

## Core Principles

### I. Code Quality (NON-NEGOTIABLE)

All code MUST be readable, maintainable, and reviewed before merging.

- Every change MUST pass automated linting and static analysis with zero new
  warnings; suppressions MUST include a comment explaining why.
- Every change MUST be reviewed by at least one engineer other than the author
  before merging to the main branch.
- Public functions, modules, and exported types MUST have clear names and, when
  behavior is non-obvious, a short doc comment describing intent and edge cases.
- Cyclomatic complexity per function SHOULD remain ≤ 10; functions exceeding
  this MUST be refactored or accompanied by a justification in the PR.
- Dead code, commented-out code, and unused dependencies MUST be removed before
  merging.

**Rationale**: A todo application is small in surface area but long-lived; the
cost of low-quality code compounds quickly. Enforcing readability and review at
the gate prevents drift and keeps onboarding cheap.

### II. Testing Standards (NON-NEGOTIABLE)

Tests are written first, run continuously, and gate every release.

- Test-Driven Development is mandatory for all new behavior: write a failing
  test, get it reviewed, watch it fail, then implement until it passes.
- Minimum coverage thresholds: **90%** line coverage for domain/business logic
  modules and **80%** overall project coverage. CI MUST fail when thresholds
  regress.
- Every user-facing feature MUST have at least one end-to-end test covering its
  primary success path and one covering its primary failure path.
- Contract tests MUST exist for every API boundary (HTTP, IPC, persistence
  schema) and MUST be updated in the same PR as the contract change.
- Flaky tests MUST be quarantined within one business day and fixed or deleted
  within five; a flaky test is never an acceptable steady state.

**Rationale**: Tests are the executable specification of the product. Writing
them first forces clarity of intent, and treating coverage and flakiness as
hard gates prevents the slow erosion of trust that makes test suites useless.

### III. User Experience Consistency

The product MUST feel like one application, not a collection of screens.

- A single design system (tokens for color, spacing, typography, motion) MUST
  be the source of truth; ad-hoc styling outside the system is prohibited.
- Interaction patterns (create, edit, delete, undo, empty states, loading
  states, error states) MUST be defined once and reused across every view.
- Every interactive element MUST meet WCAG 2.2 AA: keyboard reachable, visible
  focus, sufficient contrast, and screen-reader labels.
- User-visible copy MUST follow the project voice & tone guide; error messages
  MUST tell the user what happened and what to do next.
- Destructive actions MUST be reversible (undo) or require explicit
  confirmation; silent data loss is never acceptable.

**Rationale**: Todo apps live or die by trust and muscle memory. Inconsistent
patterns or inaccessible flows break both, and the cost of fixing them later is
far higher than enforcing consistency from the start.

### IV. Performance Requirements

The application MUST feel fast on the hardware our users actually own.

- **Interaction latency**: p95 of user-initiated actions (add, toggle, edit,
  delete a todo) MUST complete within **100 ms** on a mid-tier device; p99
  within **250 ms**.
- **Initial load**: Time-to-interactive MUST be ≤ **2.0 s** on a simulated
  4G connection and a mid-tier mobile CPU (4× throttling).
- **Backend p95 latency** for any single API call MUST be ≤ **200 ms** under
  expected peak load; sustained error rate MUST stay below **0.1%**.
- Performance budgets (bundle size, memory, request count) MUST be defined per
  surface and enforced in CI; a regression that blows the budget MUST block the
  merge until justified or remediated.
- Every release MUST be measured against these targets in a representative
  environment; regressions ≥ 10% on any tracked metric MUST be treated as bugs.

**Rationale**: Speed is a feature, especially for a tool used many times a
day. Codifying budgets and measuring them in CI turns "feels slow" into an
objective, fixable condition.

## Quality Gates & Tooling

The following gates MUST pass before any change can merge to the main branch:

1. Linter and formatter clean (zero new violations).
2. Unit, integration, and contract tests green; coverage thresholds met.
3. End-to-end smoke suite green on at least one supported browser/runtime.
4. Accessibility checks (automated axe or equivalent) report zero new
   violations on changed views.
5. Performance budgets validated; bundle-size and Lighthouse (or equivalent)
   regressions within tolerance.
6. At least one approving human review.

CI configuration MUST be the single source of truth for these gates; local
overrides are not permitted.

## Development Workflow

- Work proceeds through Spec Kit: `/speckit.specify` → `/speckit.clarify` →
  `/speckit.plan` → `/speckit.tasks` → `/speckit.implement`. Skipping phases
  requires explicit justification recorded in the PR.
- The `Constitution Check` gate in `plan-template.md` MUST be evaluated against
  the four principles above; violations MUST be either resolved or recorded in
  the plan's Complexity Tracking table with a defensible rationale.
- Branches are short-lived (≤ 5 working days when feasible) and named
  `###-feature-slug` to match the spec directory.
- Commit messages MUST be descriptive; merge commits MUST link the spec and
  any related issues.
- Every PR MUST include: a summary of intent, the principle(s) it touches, and
  evidence (screenshots, traces, benchmark results) when UX or performance
  changes are involved.

## Governance

This constitution supersedes all other process documents. When a conflict
arises between this file and any other guidance, this file wins until amended.

Amendment procedure:

1. Open a PR that modifies `.specify/memory/constitution.md` and any dependent
   templates in the same change.
2. Include a Sync Impact Report at the top of the file describing the version
   bump, modified/added/removed sections, and templates touched.
3. Obtain review from at least one maintainer; merging requires explicit
   approval and a passing CI run.

Versioning policy (semantic):

- **MAJOR**: Backward-incompatible removal or redefinition of a principle or
  governance rule.
- **MINOR**: A new principle or section is added, or existing guidance is
  materially expanded.
- **PATCH**: Wording, typo, or clarification changes that do not alter intent.

Compliance review:

- Every PR review MUST confirm that the change respects the four core
  principles; reviewers MUST cite the principle when requesting changes on
  constitutional grounds.
- A quarterly audit MUST sample recent merges to verify gates were honored and
  to surface drift; findings feed back into amendments.

**Version**: 1.0.0 | **Ratified**: 2026-04-28 | **Last Amended**: 2026-04-28
