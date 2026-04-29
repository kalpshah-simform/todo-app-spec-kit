# Quickstart: Todo Application

**Feature**: 001-todo-app  
**Stack**: React 19 + TypeScript 5 + Vite 6  
**Date**: 2026-04-29

---

## Prerequisites

- Node.js ≥ 20 (LTS) — `node --version`
- npm ≥ 10 — `npm --version`
- A modern browser (Chrome 120+, Firefox 124+, Safari 17+, Edge 120+)

---

## 1. Scaffold the Project

```bash
npm create vite@latest todo-app -- --template react-ts
cd todo-app
npm install
```

---

## 2. Install Development Dependencies

```bash
# Testing
npm install -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom

# E2E
npm install -D playwright @playwright/test axe-playwright
npx playwright install --with-deps chromium firefox webkit

# Accessibility (dev overlay)
npm install -D @axe-core/react

# Performance budget
npm install -D rollup-plugin-visualizer @lhci/cli
```

---

## 3. Configure Vite

Update `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      thresholds: {
        lines: 80,
        // Domain logic (hooks + utils) enforced per-file in individual test configs
      },
    },
  },
});
```

Create `src/test-setup.ts`:

```ts
import '@testing-library/jest-dom';
```

---

## 4. Project Source Structure

Follow the structure defined in [plan.md](./plan.md#source-code-repository-root):

```
src/
├── components/     # Presentational React components
├── hooks/          # useTodos — all domain logic
├── types/          # Shared TypeScript interfaces
├── utils/          # storage adapter, id generator
├── styles/         # tokens.css design system
├── App.tsx
└── main.tsx
tests/
└── e2e/            # Playwright test suites
```

---

## 5. Run in Development

```bash
npm run dev
# Open http://localhost:5173
```

---

## 6. Run Tests

```bash
# Unit + integration (Vitest)
npm run test

# Unit with coverage report
npm run test -- --coverage

# E2E (Playwright, headless)
npx playwright test

# E2E with browser UI
npx playwright test --headed
```

---

## 7. Build for Production

```bash
npm run build
# Output in dist/ — open dist/index.html or serve with:
npx vite preview
```

---

## 8. Key Files Reference

| File | Purpose |
|------|---------|
| `src/hooks/useTodos.ts` | All CRUD logic + localStorage sync |
| `src/utils/storage.ts` | localStorage read/write/migrate adapter |
| `src/utils/id.ts` | `crypto.randomUUID()` wrapper |
| `src/types/todo.ts` | `Todo`, `TodoList`, `StorageSchema` types |
| `src/styles/tokens.css` | CSS custom property design tokens |
| `specs/001-todo-app/data-model.md` | Entity definitions and state transitions |
| `specs/001-todo-app/contracts/localStorage-schema.md` | localStorage contract + migration policy |

---

## 9. CI Quality Gates

All of the following MUST pass before merging (Constitution §Quality Gates):

```bash
# 1. Lint
npm run lint

# 2. Type-check
npx tsc --noEmit

# 3. Unit tests + coverage
npm run test -- --coverage

# 4. E2E tests
npx playwright test

# 5. Lighthouse CI (performance + accessibility budgets)
npx lhci autorun
```
