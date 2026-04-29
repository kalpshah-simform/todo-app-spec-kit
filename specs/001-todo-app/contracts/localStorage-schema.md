# Contract: localStorage Schema

**Feature**: 001-todo-app  
**Contract Type**: Persistence schema (client-side storage boundary)  
**Storage Key**: `"todo-app-v1"`  
**Current Schema Version**: 1  
**Date**: 2026-04-29

---

## Overview

This is the contract for the data persisted to `localStorage`. It defines the exact
JSON structure the app writes and reads. Any change to this structure that would cause
existing stored data to fail parsing or produce incorrect behaviour is a **breaking change**
and MUST increment `schemaVersion` with a migration path.

---

## Schema Definition

### Top-level object

```json
{
  "schemaVersion": 1,
  "todos": [ ...Todo ]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `schemaVersion` | `number` (integer ≥ 1) | ✅ | Version of this schema. Used for migrations. |
| `todos` | `Todo[]` | ✅ | Ordered array of todos. May be empty. |

---

### `Todo` object

```json
{
  "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "text": "Buy milk",
  "completed": false,
  "createdAt": "2026-04-29T10:00:00.000Z",
  "updatedAt": "2026-04-29T10:00:00.000Z"
}
```

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `id` | `string` | ✅ | RFC 4122 UUID v4; unique within `todos` array |
| `text` | `string` | ✅ | Non-empty after trim; max 500 UTF-8 characters |
| `completed` | `boolean` | ✅ | `false` = active, `true` = done |
| `createdAt` | `string` | ✅ | ISO 8601 UTC (e.g., `"2026-04-29T10:00:00.000Z"`) |
| `updatedAt` | `string` | ✅ | ISO 8601 UTC; ≥ `createdAt` |

---

## Full Example

```json
{
  "schemaVersion": 1,
  "todos": [
    {
      "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "text": "Buy milk",
      "completed": true,
      "createdAt": "2026-04-29T08:00:00.000Z",
      "updatedAt": "2026-04-29T09:30:00.000Z"
    },
    {
      "id": "3b1e5c9d-7a2f-4e88-b6d1-f0c8a1234567",
      "text": "Write unit tests",
      "completed": false,
      "createdAt": "2026-04-29T09:00:00.000Z",
      "updatedAt": "2026-04-29T09:00:00.000Z"
    }
  ]
}
```

---

## Contract Tests

These tests MUST exist in `src/utils/storage.test.ts` and must be updated in the same
PR as any schema change (Constitution Principle II — contract tests required).

| Test | Assertion |
|------|-----------|
| Read valid v1 data | Parses and returns `Todo[]` with correct fields |
| Read empty todos array | Returns `[]` without error |
| Write and read round-trip | Written data equals read data for all field types |
| Read missing `schemaVersion` | Treats as v0; applies migration; returns valid `Todo[]` |
| Read unknown `schemaVersion` (future) | Returns `[]`; emits warning |
| Read corrupted JSON | Returns `[]`; does not throw |
| Write when QuotaExceeded | In-memory state preserved; warning event emitted |
| Read non-existent key | Returns `[]` (first-time user) |

---

## Migration History

| From Version | To Version | Breaking Change | Migration |
|-------------|------------|-----------------|-----------|
| (none / missing) | 1 | — | Default to `{ schemaVersion: 1, todos: [] }` |

---

## Versioning Policy

- **Non-breaking additions** (new optional field with a default): increment `schemaVersion`
  MINOR-style but keep same key. Migration sets the default for old records.
- **Renames / type changes / removals**: always increment `schemaVersion` and write a
  migration function. The old `localStorage` key is retained; no key rename needed because
  `schemaVersion` guards the format.
- **Complete reset** (e.g., switching to IndexedDB in a future major version): use a
  new `localStorage` key (e.g., `"todo-app-v2"`) and provide a one-time migration banner.
