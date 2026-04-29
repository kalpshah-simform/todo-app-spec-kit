/**
 * Core domain types for Todo Application
 * @see specs/001-todo-app/data-model.md
 */

/**
 * Represents a single user task.
 */
export interface Todo {
  /** UUID v4 - Generated on creation; never mutated */
  id: string;
  /** Task description; trimmed; 1–500 characters */
  text: string;
  /** false = active, true = done */
  completed: boolean;
  /** ISO 8601 UTC timestamp - auto-set on creation */
  createdAt: string;
  /** ISO 8601 UTC timestamp - updated on every edit */
  updatedAt: string;
}

/**
 * The full ordered collection of todos.
 * Ordered by createdAt ascending (oldest first).
 */
export type TodoList = Todo[];

/**
 * The top-level object persisted to localStorage.
 * Key: "todo-app-v1"
 */
export interface StorageSchema {
  /** Current: 1. Increment on breaking schema changes. */
  schemaVersion: number;
  /** Ordered list of todos */
  todos: Todo[];
}

/** Current schema version */
export const CURRENT_SCHEMA_VERSION = 1;

/** localStorage key for todo data */
export const STORAGE_KEY = 'todo-app-v1';

/** Maximum allowed length for todo text */
export const MAX_TODO_TEXT_LENGTH = 500;

/** Validation error messages */
export const VALIDATION_MESSAGES = {
  EMPTY_TEXT: 'Todo text cannot be empty.',
  TEXT_TOO_LONG: `Todo text cannot exceed ${MAX_TODO_TEXT_LENGTH} characters.`,
  FUTURE_VERSION: 'Data from a newer version detected.',
} as const;
