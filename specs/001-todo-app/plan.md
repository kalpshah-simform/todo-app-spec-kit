# Implementation Plan: Todo Application

**Branch**: `feat/todo-app` | **Date**: 2026-04-29 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/001-todo-app/spec.md`

## Summary

Build a client-side-only single-page todo application using React 19, TypeScript 5, and Vite 6.
Users can create, edit, delete, and toggle todos; all data is persisted to `localStorage` and
survives page reload. The app has no backend, no authentication, and no external services.
Technical approach: custom `useTodos` hook for all state + storage logic, CSS custom properties
for design tokens, Vitest + React Testing Library for unit/integration, Playwright for E2E.

## Technical Context

**Language/Version**: TypeScript 5.x, React 19
**Primary Dependencies**: React 19, Vite 6, Vitest 2, React Testing Library 16, Playwright 1.x
**Storage**: Browser `localStorage` (client-side JSON, no backend)
**Testing**: Vitest (unit + integration), React Testing Library (component), Playwright (E2E)
**Target Platform**: Modern browser — Chrome 120+, Firefox 124+, Safari 17+, Edge 120+ (SPA)
**Project Type**: web-app (single-page application, frontend-only)
**Performance Goals**: p95 user-action latency ≤ 100 ms; TTI ≤ 2.0 s on 4G + 4× CPU throttle; JS bundle ≤ 200 KB gzipped
**Constraints**: Offline-capable after load; localStorage ≤ 5 MB practical limit; no server round-trips
**Scale/Scope**: Single user, local device, comfortably handles 500+ todos

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design — all gates still pass.*

| Principle | Gate | Status | Notes |
|-----------|------|--------|-------|
| I. Code Quality | ESLint + TypeScript strict, peer review required, complexity ≤ 10 | ✅ Pass | Vite scaffold includes ESLint; `strict: true` in tsconfig; CRUD hooks are straightforward |
| II. Testing Standards | TDD mandatory; 90% domain coverage, 80% overall; E2E for all 4 user stories; localStorage schema contract test | ✅ Pass | Vitest covers hooks/utils; Playwright covers all 4 user stories; schema migration test is the "contract test" |
| III. UX Consistency | Design tokens via CSS custom properties; all interaction patterns defined once; WCAG 2.2 AA; delete requires confirmation | ✅ Pass | Tokens in `styles/tokens.css`; patterns defined in design section; axe-core in CI |
| IV. Performance | p95 ≤ 100 ms interactions; TTI ≤ 2.0 s; bundle budget ≤ 200 KB gzipped | ✅ Pass | localStorage ops are synchronous sub-millisecond; Vite tree-shakes aggressively; budget enforced via `rollup-plugin-visualizer` report + CI size threshold |

**No violations — Complexity Tracking table not required.**

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── localStorage-schema.md
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── TodoInput/
│   │   ├── TodoInput.tsx        # Controlled input + "Add" button
│   │   └── TodoInput.test.tsx
│   ├── TodoItem/
│   │   ├── TodoItem.tsx         # Single row: checkbox, text, edit, delete
│   │   └── TodoItem.test.tsx
│   ├── TodoList/
│   │   ├── TodoList.tsx         # Maps todos → TodoItem; EmptyState when empty
│   │   └── TodoList.test.tsx
│   └── EmptyState/
│       └── EmptyState.tsx       # "No todos yet" illustration + copy
├── hooks/
│   ├── useTodos.ts              # All CRUD ops + localStorage sync (domain logic)
│   └── useTodos.test.ts
├── types/
│   └── todo.ts                  # Todo, TodoList, StorageSchema types
├── utils/
│   ├── storage.ts               # localStorage adapter (read/write/migrate/error-handle)
│   ├── storage.test.ts
│   ├── id.ts                    # crypto.randomUUID() wrapper
│   └── id.test.ts
├── styles/
│   └── tokens.css               # CSS custom properties (color, spacing, typography, motion)
├── App.tsx
└── main.tsx

tests/
└── e2e/
    └── todo-flows.spec.ts       # Playwright: all 4 user stories (P1+P2)

index.html
vite.config.ts
tsconfig.json
.eslintrc.cjs
playwright.config.ts
```

**Structure Decision**: Single frontend project (pure SPA). No backend, no monorepo, no
separate packages. All domain logic lives in `hooks/useTodos.ts` and `utils/storage.ts`,
keeping components presentation-only and independently testable.
