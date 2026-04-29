/**
 * localStorage adapter for Todo persistence
 * @see specs/001-todo-app/contracts/localStorage-schema.md
 */

import {
  type Todo,
  type StorageSchema,
  CURRENT_SCHEMA_VERSION,
  STORAGE_KEY,
  VALIDATION_MESSAGES,
} from '../types/todo';

/**
 * Result of a storage read operation
 */
export interface StorageReadResult {
  todos: Todo[];
  warning?: string;
}

/**
 * Result of a storage write operation
 */
export interface StorageWriteResult {
  success: boolean;
  error?: string;
}

/**
 * Validates a Todo object has all required fields with correct types
 */
function isValidTodo(item: unknown): item is Todo {
  if (typeof item !== 'object' || item === null) return false;

  const obj = item as Record<string, unknown>;

  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.text === 'string' &&
    obj.text.length > 0 &&
    typeof obj.completed === 'boolean' &&
    typeof obj.createdAt === 'string' &&
    typeof obj.updatedAt === 'string'
  );
}

/**
 * Validates a StorageSchema object
 */
function isValidStorageSchema(data: unknown): data is StorageSchema {
  if (typeof data !== 'object' || data === null) return false;

  const obj = data as Record<string, unknown>;

  if (typeof obj.schemaVersion !== 'number') return false;
  if (!Array.isArray(obj.todos)) return false;

  return obj.todos.every(isValidTodo);
}

/**
 * Migrates data from older schema versions to current version
 * @param data - The raw parsed data
 * @returns Migrated StorageSchema or null if migration fails
 */
function migrateSchema(data: unknown): StorageSchema | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }

  const obj = data as Record<string, unknown>;

  // Handle missing schemaVersion (treat as v0)
  if (obj.schemaVersion === undefined) {
    // v0 -> v1: Just add schemaVersion
    if (Array.isArray(obj.todos) && obj.todos.every(isValidTodo)) {
      return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        todos: obj.todos as Todo[],
      };
    }
    return null;
  }

  // If already at current version, validate and return
  if (obj.schemaVersion === CURRENT_SCHEMA_VERSION) {
    if (isValidStorageSchema(data)) {
      return data;
    }
    return null;
  }

  // Future version - can't migrate down
  if (typeof obj.schemaVersion === 'number' && obj.schemaVersion > CURRENT_SCHEMA_VERSION) {
    return null;
  }

  // Handle version upgrades here when we have v2, v3, etc.
  return null;
}

/**
 * Reads todos from localStorage
 * @returns StorageReadResult with todos array and optional warning
 */
export function readTodos(): StorageReadResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    // First-time user or cleared storage
    if (raw === null) {
      return { todos: [] };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Corrupted JSON
      return { todos: [], warning: 'Storage data corrupted. Starting fresh.' };
    }

    // Check for future version before migration
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'schemaVersion' in parsed &&
      typeof (parsed as Record<string, unknown>).schemaVersion === 'number' &&
      ((parsed as Record<string, unknown>).schemaVersion as number) > CURRENT_SCHEMA_VERSION
    ) {
      return { todos: [], warning: VALIDATION_MESSAGES.FUTURE_VERSION };
    }

    const migrated = migrateSchema(parsed);

    if (migrated === null) {
      return { todos: [], warning: 'Storage data invalid. Starting fresh.' };
    }

    return { todos: migrated.todos };
  } catch {
    // Unexpected error
    return { todos: [], warning: 'Failed to read storage.' };
  }
}

/**
 * Writes todos to localStorage
 * @param todos - The todos array to persist
 * @returns StorageWriteResult indicating success or failure
 */
export function writeTodos(todos: Todo[]): StorageWriteResult {
  try {
    const schema: StorageSchema = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      todos,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(schema));
    return { success: true };
  } catch (error) {
    // QuotaExceeded or other storage errors
    const message =
      error instanceof DOMException && error.name === 'QuotaExceededError'
        ? 'Storage quota exceeded. Changes may not persist.'
        : 'Failed to save changes.';

    return { success: false, error: message };
  }
}

/**
 * Clears all todo data from localStorage
 */
export function clearTodos(): void {
  localStorage.removeItem(STORAGE_KEY);
}
