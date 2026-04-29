# Research: Todo Application

**Feature**: 001-todo-app  
**Phase**: 0 — Outline & Research  
**Date**: 2026-04-29

## 1. Technology Stack

### Decision: React 19 + TypeScript 5 + Vite 6

**Rationale**: The feature description explicitly requests React, TypeScript, and Vite. This
combination is the current industry standard for new SPAs in 2026:
- Vite 6 offers near-instant HMR and optimized production builds with minimal config.
- React 19 ships stable concurrent rendering and the new compiler (React Compiler) which
  reduces the need for manual `useMemo`/`useCallback` in simple CRUD UIs.
- TypeScript 5 strict mode catches property-access bugs that are common in todo state
  management (e.g., referencing `todo.id` when `id` might be undefined after JSON parse).

**Alternatives considered**:
- Next.js — rejected; server-side rendering adds no value for a local-only SPA with
  no backend and no SEO requirement.
- SvelteKit — rejected; spec explicitly requests React.
- Remix — same rejection reason.

---

## 2. State Management

### Decision: React `useReducer` + custom `useTodos` hook (no external state library)

**Rationale**: The todo feature has exactly one data entity (`Todo`) and four operations
(create, toggle, edit, delete). This is well within the complexity ceiling where a single
`useReducer` + context is idiomatic and avoids a third-party state dependency:
- No async data fetching (localStorage is synchronous).
- No cross-component derived state beyond the todo array.
- Adding Redux, Zustand, or Jotai here would violate Principle I (dead dependency) and
  Principle IV (unnecessary bundle weight).

`useTodos` hook exposes:
```ts
{ todos, addTodo, toggleTodo, editTodo, deleteTodo }
```

All localStorage reads/writes happen inside this hook via the `storage` utility, so
components are purely presentational.

**Alternatives considered**:
- Zustand — rejected; overkill for a single-entity CRUD. Can be added in a future
  phase if filtering, tags, or multi-list support is introduced.
- React Context alone (no reducer) — rejected; a reducer gives an explicit action log
  that is easier to test and extend.

---

## 3. Testing Stack

### Decision: Vitest 2 + React Testing Library 16 (unit/integration) + Playwright 1.x (E2E)

**Rationale**: This is the canonical 2026 testing stack for Vite + React projects:

| Layer | Tool | Why |
|-------|------|-----|
| Unit / hook | Vitest | Native Vite integration; faster than Jest; `vi.spyOn` replaces `jest.spyOn` 1-for-1 |
| Component | React Testing Library | Tests behaviour, not implementation; pairs with `@testing-library/user-event` for realistic interactions |
| Accessibility | `@axe-core/react` (dev) + `axe-playwright` (E2E) | Automated WCAG 2.2 AA checks — required by Principle III |
| E2E | Playwright | Chromium + Firefox + WebKit in one tool; supports keyboard navigation testing; headless in CI |

Coverage targets (Constitution Principle II):
- `src/hooks/` and `src/utils/`: ≥ 90% line coverage
- Overall project: ≥ 80% line coverage
- Vitest `coverage.thresholds` enforced in `vite.config.ts` so CI fails on regression.

**Alternatives considered**:
- Jest — rejected; Vite's native ESM build requires extra transforms with Jest; Vitest is
  drop-in and faster.
- Cypress — rejected; Playwright's multi-browser support and built-in accessibility
  integration edge it out. Bundle size and startup time are also lower.

---

## 4. localStorage Strategy

### Decision: Versioned schema with a typed adapter (`utils/storage.ts`) + `crypto.randomUUID()`

**Rationale**: Raw `localStorage.setItem` / `getItem` calls scattered in components are
hard to test and brittle. A dedicated adapter:
1. Centralises the storage key (`"todo-app-v1"`) — one place to change.
2. Handles `QuotaExceededError` gracefully (falls back to in-memory only, surfaces a
   toast/banner to the user).
3. Handles `JSON.parse` errors (corrupted data) by resetting to an empty list and logging
   a warning, rather than crashing the app.
4. Carries a `schemaVersion` field so future migrations can be applied on read.

`crypto.randomUUID()` (browser built-in since Chrome 92, Firefox 95, Safari 15.4) generates
RFC 4122 compliant UUIDs with no third-party dependency. No `uuid` npm package needed.

**Alternatives considered**:
- `nanoid` — rejected; `crypto.randomUUID()` is now universally supported in target
  browsers and avoids adding a dependency.
- IndexedDB — rejected; overkill for < 1000 small JSON objects; localStorage is
  synchronous and simpler to test.
- localStorage without schema versioning — rejected; any future migration (e.g., adding
  a `priority` field) would need to handle old data anyway; better to design it in now.

---

## 5. Styling

### Decision: CSS Modules + CSS custom properties for design tokens

**Rationale**: Keeps styling co-located with components, zero runtime overhead, and works
out-of-the-box with Vite. A single `src/styles/tokens.css` file defines all design tokens
(colour palette, spacing scale, typography, motion durations) as `--token-name` custom
properties, imported globally. Components import their `.module.css` and reference tokens.

Benefits:
- WCAG 2.2 AA contrast ratios enforced at the token level (one place to audit).
- No Tailwind purge config, no PostCSS complexity.
- TypeScript-friendly with `vite-plugin-dts` or `@types/css-modules`.

**Alternatives considered**:
- Tailwind CSS v4 — considered but rejected for v1: adds build pipeline complexity
  (PostCSS / Oxide engine), and utility classes risk UX inconsistency if tokens are
  not enforced by a linter. Can be adopted in a future phase if design system grows.
- Styled-components / Emotion — rejected; runtime CSS-in-JS adds bundle weight and
  breaks static CSS extraction. Violates Principle IV (bundle budget).

---

## 6. Accessibility (WCAG 2.2 AA)

### Decision: Semantic HTML + ARIA where necessary + axe-core in CI

Key patterns for the todo UI:
- Todo list rendered as `<ul>` / `<li>` — correct landmark for screen readers.
- Checkboxes are native `<input type="checkbox">` (not `<div>` + click handler) —
  keyboard-accessible by default.
- Edit mode uses a `<input type="text">` with `aria-label="Edit todo"`.
- Delete button includes `aria-label="Delete: {todo text}"` so screen readers announce
  which item will be removed.
- Empty state is rendered with `role="status"` so dynamic updates are announced.
- Focus management: when edit mode opens, focus moves to the text input; when it closes,
  focus returns to the edited todo item.

Tooling:
- `@axe-core/react` dev overlay for rapid iteration during development.
- `axe-playwright` assertions in every Playwright test — zero new violations gate.

---

## 7. Build & Performance Budget

| Budget Item | Target | Enforcement |
|-------------|--------|-------------|
| JS bundle (gzipped) | ≤ 200 KB | `rollup-plugin-visualizer` report + CI size check |
| TTI (4G, 4× CPU) | ≤ 2.0 s | Lighthouse CI (`lhci`) in GitHub Actions |
| p95 interaction latency | ≤ 100 ms | Playwright `page.evaluate` + `performance.now()` assertions |
| Lighthouse Performance score | ≥ 90 | Lighthouse CI threshold |
| Lighthouse Accessibility score | 100 | Lighthouse CI threshold |

Expected actual bundle: React 19 + ReactDOM ≈ 45 KB gzipped. With app code, well under 200 KB.

---

## Summary of Decisions

| Area | Decision | Rationale Key Point |
|------|----------|---------------------|
| Framework | React 19 + TypeScript 5 + Vite 6 | Explicitly requested; industry standard |
| State | `useReducer` + `useTodos` hook | Single entity; no async; no external lib |
| Testing | Vitest + RTL + Playwright | Native Vite; WCAG automated; multi-browser |
| Storage | Versioned `localStorage` adapter + `crypto.randomUUID()` | Testable; error-safe; no extra deps |
| Styling | CSS Modules + CSS custom property tokens | Zero runtime; WCAG-auditable; simple |
| Accessibility | Semantic HTML + ARIA labels + axe-core | WCAG 2.2 AA required by Principle III |
| Performance | Bundle ≤ 200 KB, TTI ≤ 2 s, Lighthouse CI | Required by Principle IV |
