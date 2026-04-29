# Data Model: Todo Application

**Feature**: 001-todo-app  
**Phase**: 1 — Design  
**Date**: 2026-04-29

## Core Entities

### Todo

Represents a single user task.

```ts
interface Todo {
  id: string;          // UUID v4 (crypto.randomUUID())
  text: string;        // Task description; trimmed; 1–500 characters
  completed: boolean;  // false = active, true = done
  createdAt: string;   // ISO 8601 UTC timestamp (new Date().toISOString())
  updatedAt: string;   // ISO 8601 UTC timestamp; updated on every edit
}
```

**Validation rules**:
- `id`: Non-empty, unique within the list. Generated on creation; never mutated.
- `text`: Non-empty after `trim()`; max 500 characters. Rejection message: "Todo text cannot be empty."
- `completed`: Defaults to `false` on creation.
- `createdAt` / `updatedAt`: Auto-set by `useTodos`; never user-supplied.

**State transitions**:

```
created ──(toggle)──> completed
completed ──(toggle)──> created
created / completed ──(edit)──> same status, new text + updatedAt
any ──(delete)──> removed from list
```

---

### TodoList

Represents the full ordered collection of todos for this user session.

```ts
type TodoList = Todo[];
```

- Ordered by `createdAt` ascending (oldest first) — insertion order is preserved.
- All mutations return a new array (immutable update pattern, compatible with React state).

---

### StorageSchema

The top-level object persisted to `localStorage` under the key `"todo-app-v1"`.

```ts
interface StorageSchema {
  schemaVersion: number;  // Current: 1. Increment on breaking schema changes.
  todos: Todo[];
}
```

**Migration policy**:
- On app load, `storage.read()` checks `schemaVersion`.
- If `schemaVersion < CURRENT_VERSION`, the migration function for each intermediate
  version is applied in sequence before the data is used.
- If `schemaVersion > CURRENT_VERSION` (data from a newer app version), return an
  empty list and display a "Data from a newer version detected" notice.
- Version history:
  - `v1` (initial): `{ schemaVersion: 1, todos: Todo[] }`

---

## Relationships

```
StorageSchema
└── todos: Todo[]   (0 or more Todo items, ordered by createdAt)
```

There is only one `StorageSchema` per browser origin. There are no cross-references
between Todo items (no parent/child, no tags, no dependencies in v1).

---

## useTodos Hook — State Shape

The hook manages the in-memory `Todo[]` and synchronises it to `StorageSchema` on every
mutation.

```ts
interface UseTodosReturn {
  todos: Todo[];
  addTodo: (text: string) => void;      // validates, creates, appends
  toggleTodo: (id: string) => void;     // flips completed flag
  editTodo: (id: string, text: string) => void;  // validates, replaces text + updatedAt
  deleteTodo: (id: string) => void;     // removes by id
}
```

**Invariants maintained by the hook**:
1. `todos` is always a valid `Todo[]` (never `undefined`, never `null`).
2. Every `id` in `todos` is unique.
3. `todos` is persisted to `localStorage` after every mutation (synchronous).
4. A failed `localStorage.setItem` (e.g., `QuotaExceededError`) triggers a user-visible
   warning banner but does NOT roll back the in-memory state.
