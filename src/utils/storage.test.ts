import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readTodos, writeTodos, clearTodos } from './storage';
import { STORAGE_KEY, CURRENT_SCHEMA_VERSION, VALIDATION_MESSAGES, type Todo } from '../types/todo';

// Helper to create valid todo
function createTodo(overrides: Partial<Todo> = {}): Todo {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    text: 'Test todo',
    completed: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('readTodos', () => {
    it('returns empty array for non-existent key (first-time user)', () => {
      const result = readTodos();
      expect(result.todos).toEqual([]);
      expect(result.warning).toBeUndefined();
    });

    it('reads valid v1 data and returns Todo[] with correct fields', () => {
      const todo = createTodo({ text: 'Buy milk', completed: true });
      const schema = {
        schemaVersion: 1,
        todos: [todo],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(schema));

      const result = readTodos();

      expect(result.todos).toHaveLength(1);
      expect(result.todos[0]).toEqual(todo);
      expect(result.warning).toBeUndefined();
    });

    it('reads empty todos array without error', () => {
      const schema = {
        schemaVersion: 1,
        todos: [],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(schema));

      const result = readTodos();

      expect(result.todos).toEqual([]);
      expect(result.warning).toBeUndefined();
    });

    it('treats missing schemaVersion as v0 and applies migration', () => {
      const todo = createTodo();
      const legacyData = { todos: [todo] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(legacyData));

      const result = readTodos();

      expect(result.todos).toHaveLength(1);
      expect(result.todos[0]).toEqual(todo);
      expect(result.warning).toBeUndefined();
    });

    it('returns empty array with warning for unknown schemaVersion (future)', () => {
      const futureSchema = {
        schemaVersion: CURRENT_SCHEMA_VERSION + 1,
        todos: [createTodo()],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(futureSchema));

      const result = readTodos();

      expect(result.todos).toEqual([]);
      expect(result.warning).toBe(VALIDATION_MESSAGES.FUTURE_VERSION);
    });

    it('returns empty array without throwing for corrupted JSON', () => {
      localStorage.setItem(STORAGE_KEY, 'not valid json {{{');

      const result = readTodos();

      expect(result.todos).toEqual([]);
      expect(result.warning).toBeDefined();
    });

    it('returns empty array for invalid todo structure', () => {
      const invalidSchema = {
        schemaVersion: 1,
        todos: [{ id: '123' }], // Missing required fields
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(invalidSchema));

      const result = readTodos();

      expect(result.todos).toEqual([]);
      expect(result.warning).toBeDefined();
    });
  });

  describe('writeTodos', () => {
    it('writes and reads round-trip with all field types preserved', () => {
      const todos: Todo[] = [
        createTodo({ text: 'First todo', completed: false }),
        createTodo({ text: 'Second todo', completed: true }),
      ];

      const writeResult = writeTodos(todos);
      expect(writeResult.success).toBe(true);

      const readResult = readTodos();
      expect(readResult.todos).toEqual(todos);
    });

    it('writes empty array successfully', () => {
      const result = writeTodos([]);
      expect(result.success).toBe(true);

      const readResult = readTodos();
      expect(readResult.todos).toEqual([]);
    });

    it('handles QuotaExceeded error gracefully', () => {
      // Mock localStorage.setItem to throw QuotaExceededError
      const quotaError = new DOMException('Quota exceeded', 'QuotaExceededError');
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw quotaError;
      });

      const result = writeTodos([createTodo()]);

      expect(result.success).toBe(false);
      expect(result.error).toContain('quota');

      // Restore
      setItemSpy.mockRestore();
    });
  });

  describe('clearTodos', () => {
    it('removes storage data', () => {
      writeTodos([createTodo()]);
      expect(readTodos().todos).toHaveLength(1);

      clearTodos();

      expect(readTodos().todos).toEqual([]);
    });
  });
});
