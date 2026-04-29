# Tasks: Todo Application

**Input**: Design documents from `/specs/001-todo-app/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/localStorage-schema.md`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the React + TypeScript + Vite workspace and baseline quality tooling

- [x] T001 Initialize Vite React TypeScript app and base scripts in `package.json`
- [x] T002 Configure TypeScript strict mode and path defaults in `tsconfig.json`
- [x] T003 [P] Configure Vitest + coverage thresholds in `vite.config.ts`
- [x] T004 [P] Configure Playwright test runner and browsers in `playwright.config.ts`
- [x] T005 [P] Configure linting rules and scripts in `eslint.config.js`
- [x] T006 Create global test setup with jest-dom in `src/test-setup.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build shared domain, storage, and app shell required by all user stories

**⚠️ CRITICAL**: No user story implementation should start until this phase is complete

- [x] T007 Define core todo and storage schema types in `src/types/todo.ts`
- [x] T008 Implement UUID generator wrapper in `src/utils/id.ts`
- [x] T009 [P] Write unit tests for id generation in `src/utils/id.test.ts`
- [x] T010 Implement localStorage adapter (read/write/migrate/error handling) in `src/utils/storage.ts`
- [x] T011 [P] Write storage contract tests from schema contract in `src/utils/storage.test.ts`
- [x] T012 Implement `useTodos` reducer/hook state API in `src/hooks/useTodos.ts`
- [x] T013 [P] Write hook baseline tests for initial load and persistence in `src/hooks/useTodos.test.ts`
- [x] T014 Create design token variables for color/spacing/type/motion in `src/styles/tokens.css`
- [x] T015 Build base app shell and hook wiring in `src/App.tsx`
- [x] T016 Add app bootstrap import for tokens and root render in `src/main.tsx`

**Checkpoint**: Foundation complete; user stories can be developed and tested independently

---

## Phase 3: User Story 1 - Create a New Todo (Priority: P1) 🎯 MVP

**Goal**: Users can add a new todo with keyboard/button submission and validation

**Independent Test**: From an empty app, add a valid todo and verify it appears immediately, input clears, and data persists after reload

### Tests for User Story 1 (write first, must fail before implementation)

- [x] T017 [P] [US1] Add component test for todo input submit/clear behavior in `src/components/TodoInput/TodoInput.test.tsx`
- [x] T018 [P] [US1] Add hook test for add-todo validation and append logic in `src/hooks/useTodos.test.ts`
- [x] T019 [P] [US1] Add E2E scenario for add todo and reload persistence in `tests/e2e/todo-flows.spec.ts`
- [x] T047 [P] [US1] Add E2E failure-path scenario for empty/whitespace submit showing feedback and no item creation in `tests/e2e/todo-flows.spec.ts`
- [x] T048 [P] [US1] Add component test for user-friendly validation feedback text and screen-reader announcement on invalid submit in `src/components/TodoInput/TodoInput.test.tsx`

### Implementation for User Story 1

- [x] T020 [US1] Implement controlled input with add action in `src/components/TodoInput/TodoInput.tsx`
- [x] T021 [US1] Implement empty-state placeholder component in `src/components/EmptyState/EmptyState.tsx`
- [x] T022 [US1] Implement list rendering shell and empty-state switch in `src/components/TodoList/TodoList.tsx`
- [x] T023 [US1] Compose input and list into app flow in `src/App.tsx`
- [x] T049 [US1] Implement inline validation feedback message for invalid add attempts in `src/components/TodoInput/TodoInput.tsx`

**Checkpoint**: US1 delivers a functioning MVP (create + persist + reload)

---

## Phase 4: User Story 2 - Mark Todo Completed/Uncompleted (Priority: P1)

**Goal**: Users can toggle completion state and see clear visual state changes

**Independent Test**: Toggle an existing todo to completed and back; verify style and persisted state after reload

### Tests for User Story 2 (write first, must fail before implementation)

- [x] T024 [P] [US2] Add component test for checkbox toggle and completed styling in `src/components/TodoItem/TodoItem.test.tsx`
- [x] T025 [P] [US2] Add hook test for toggle mutation and persistence in `src/hooks/useTodos.test.ts`
- [x] T026 [P] [US2] Add E2E scenario for toggle/reload status persistence in `tests/e2e/todo-flows.spec.ts`
- [x] T050 [P] [US2] Add E2E alternate/failure-path scenario for toggle then undo-toggle flow with persisted final state in `tests/e2e/todo-flows.spec.ts`

### Implementation for User Story 2

- [x] T027 [US2] Implement todo row UI with native checkbox and completed state class in `src/components/TodoItem/TodoItem.tsx`
- [x] T028 [US2] Integrate todo item toggle action into list mapping in `src/components/TodoList/TodoList.tsx`
- [x] T029 [US2] Update app-level accessibility labels for status changes in `src/App.tsx`

**Checkpoint**: US2 works independently on top of foundation and preserves state across reloads

---

## Phase 5: User Story 3 - Edit an Existing Todo (Priority: P2)

**Goal**: Users can edit todo text with save/cancel keyboard and button flows

**Independent Test**: Enter edit mode, change text, save with Enter, and cancel with Escape while preserving original value

### Tests for User Story 3 (write first, must fail before implementation)

- [x] T030 [P] [US3] Add component test for edit mode, save, and cancel interactions in `src/components/TodoItem/TodoItem.test.tsx`
- [x] T031 [P] [US3] Add hook test for edit mutation updating text and `updatedAt` in `src/hooks/useTodos.test.ts`
- [x] T032 [P] [US3] Add E2E scenario for edit-save and edit-cancel flows in `tests/e2e/todo-flows.spec.ts`

### Implementation for User Story 3

- [x] T033 [US3] Implement inline edit mode with keyboard support in `src/components/TodoItem/TodoItem.tsx`
- [x] T034 [US3] Wire edit action handlers through list component in `src/components/TodoList/TodoList.tsx`
- [x] T035 [US3] Add focus management for edit open/close in `src/components/TodoItem/TodoItem.tsx`

**Checkpoint**: US3 can be validated independently (edit, save, cancel, persistence)

---

## Phase 6: User Story 4 - Delete a Todo (Priority: P2)

**Goal**: Users can remove todos safely with confirmation and persistence

**Independent Test**: Delete one todo from multiple items, confirm others remain, and verify deleted item does not return after reload

### Tests for User Story 4 (write first, must fail before implementation)

- [x] T036 [P] [US4] Add component test for delete action and confirmation handling in `src/components/TodoItem/TodoItem.test.tsx`
- [x] T037 [P] [US4] Add hook test for delete mutation by id in `src/hooks/useTodos.test.ts`
- [x] T038 [P] [US4] Add E2E scenario for deleting todo and reload verification in `tests/e2e/todo-flows.spec.ts`
- [x] T051 [P] [US4] Add E2E failure-path scenario for delete cancellation leaving item intact after reload in `tests/e2e/todo-flows.spec.ts`

### Implementation for User Story 4

- [x] T039 [US4] Implement delete control with accessible label and confirm path in `src/components/TodoItem/TodoItem.tsx`
- [x] T040 [US4] Wire delete action through list component in `src/components/TodoList/TodoList.tsx`
- [x] T041 [US4] Add empty-list transition behavior after final deletion in `src/components/TodoList/TodoList.tsx`

**Checkpoint**: All CRUD user stories are independently functional and persistent

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final quality, accessibility, and performance hardening across all stories

- [x] T042 [P] Add WCAG regression assertions with axe-playwright in `tests/e2e/todo-flows.spec.ts`
- [x] T043 [P] Add performance assertions for interaction latency in `tests/e2e/todo-flows.spec.ts`
- [x] T044 [P] Add bundle-size budget report with `rollup-plugin-visualizer` and CI threshold check in `vite.config.ts`
- [x] T045 Ensure quickstart commands and scripts align with implementation in `specs/001-todo-app/quickstart.md`
- [x] T046 Run full validation suite and resolve script gaps in `package.json`
- [x] T052 [P] Add live-region announcement tests for add/toggle/delete status updates in `tests/e2e/todo-flows.spec.ts`
- [x] T053 Add `aria-live` status region for user-visible list and action updates in `src/App.tsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (Phase 1): No dependencies
- Foundational (Phase 2): Depends on Phase 1; blocks all user stories
- User Stories (Phases 3-6): Depend on Phase 2 completion
- Polish (Phase 7): Depends on completion of desired user stories

### User Story Dependencies

- US1 (P1): Starts after Foundational; delivers MVP by itself
- US2 (P1): Starts after Foundational; independent from US1 implementation details
- US3 (P2): Starts after Foundational; independent but reuses shared Todo row component
- US4 (P2): Starts after Foundational; independent but reuses shared Todo row component

### Within Each User Story

- Tests first and failing before implementation
- Hook/data updates before UI wiring when both are required
- Story checkpoint must pass before moving to next priority slice

---

## Parallel Execution Examples

### User Story 1

```bash
# Parallel test authoring
T017 src/components/TodoInput/TodoInput.test.tsx
T018 src/hooks/useTodos.test.ts
T019 tests/e2e/todo-flows.spec.ts
```

### User Story 2

```bash
# Parallel test authoring
T024 src/components/TodoItem/TodoItem.test.tsx
T025 src/hooks/useTodos.test.ts
T026 tests/e2e/todo-flows.spec.ts
```

### User Story 3

```bash
# Parallel test authoring
T030 src/components/TodoItem/TodoItem.test.tsx
T031 src/hooks/useTodos.test.ts
T032 tests/e2e/todo-flows.spec.ts
```

### User Story 4

```bash
# Parallel test authoring
T036 src/components/TodoItem/TodoItem.test.tsx
T037 src/hooks/useTodos.test.ts
T038 tests/e2e/todo-flows.spec.ts
```

---

## Implementation Strategy

### MVP First (US1 only)

1. Complete Phase 1 and Phase 2
2. Complete Phase 3 (US1)
3. Validate MVP via T019 and reload persistence checks
4. Demo/release MVP slice

### Incremental Delivery

1. Foundation complete
2. Add US1 (create)
3. Add US2 (toggle)
4. Add US3 (edit)
5. Add US4 (delete)
6. Execute Phase 7 polish gates

### Team Parallelism

- One developer can own `hooks`/`utils`, another `components`, another E2E tests after Phase 2
- Parallelize [P] tasks only when files do not overlap
