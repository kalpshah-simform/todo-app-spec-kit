import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTodos, validateTodoText } from './useTodos';
import { STORAGE_KEY, VALIDATION_MESSAGES, type Todo } from '../types/todo';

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

describe('validateTodoText', () => {
  it('returns valid for non-empty trimmed text', () => {
    const result = validateTodoText('Buy milk');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('returns invalid for empty string', () => {
    const result = validateTodoText('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe(VALIDATION_MESSAGES.EMPTY_TEXT);
  });

  it('returns invalid for whitespace-only string', () => {
    const result = validateTodoText('   \t\n  ');
    expect(result.valid).toBe(false);
    expect(result.error).toBe(VALIDATION_MESSAGES.EMPTY_TEXT);
  });

  it('returns invalid for text exceeding max length', () => {
    const longText = 'a'.repeat(501);
    const result = validateTodoText(longText);
    expect(result.valid).toBe(false);
    expect(result.error).toBe(VALIDATION_MESSAGES.TEXT_TOO_LONG);
  });

  it('returns valid for text at max length', () => {
    const maxText = 'a'.repeat(500);
    const result = validateTodoText(maxText);
    expect(result.valid).toBe(true);
  });
});

describe('useTodos', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('initial load', () => {
    it('starts with empty todos when localStorage is empty', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      expect(result.current.todos).toEqual([]);
    });

    it('loads existing todos from localStorage', async () => {
      const existingTodo = createTodo({ text: 'Existing todo' });
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schemaVersion: 1, todos: [existingTodo] })
      );

      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].text).toBe('Existing todo');
    });
  });

  describe('persistence', () => {
    it('persists new todo to localStorage after add', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('New todo');
      });

      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        expect(stored.todos).toHaveLength(1);
        expect(stored.todos[0].text).toBe('New todo');
      });
    });

    it('persists toggle state to localStorage', async () => {
      const existingTodo = createTodo({ text: 'Toggle me', completed: false });
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schemaVersion: 1, todos: [existingTodo] })
      );

      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.toggleTodo(existingTodo.id);
      });

      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        expect(stored.todos[0].completed).toBe(true);
      });
    });
  });

  describe('addTodo', () => {
    it('adds a new todo with valid text', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      let validation;
      act(() => {
        validation = result.current.addTodo('Buy groceries');
      });

      expect(validation).toEqual({ valid: true });
      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].text).toBe('Buy groceries');
    });

    it('trims whitespace from todo text', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('  Trimmed text  ');
      });

      expect(result.current.todos[0].text).toBe('Trimmed text');
    });

    it('returns validation error for empty text', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      let validation;
      act(() => {
        validation = result.current.addTodo('');
      });

      expect(validation).toEqual({
        valid: false,
        error: VALIDATION_MESSAGES.EMPTY_TEXT,
      });
      expect(result.current.todos).toHaveLength(0);
    });

    it('returns validation error for whitespace-only text', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      let validation;
      act(() => {
        validation = result.current.addTodo('   \t\n  ');
      });

      expect(validation).toEqual({
        valid: false,
        error: VALIDATION_MESSAGES.EMPTY_TEXT,
      });
      expect(result.current.todos).toHaveLength(0);
    });

    it('returns validation error for text exceeding max length', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      const longText = 'a'.repeat(501);
      let validation;
      act(() => {
        validation = result.current.addTodo(longText);
      });

      expect(validation).toEqual({
        valid: false,
        error: VALIDATION_MESSAGES.TEXT_TOO_LONG,
      });
      expect(result.current.todos).toHaveLength(0);
    });

    it('appends new todos in insertion order', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('First');
      });

      act(() => {
        result.current.addTodo('Second');
      });

      act(() => {
        result.current.addTodo('Third');
      });

      expect(result.current.todos).toHaveLength(3);
      expect(result.current.todos[0].text).toBe('First');
      expect(result.current.todos[1].text).toBe('Second');
      expect(result.current.todos[2].text).toBe('Third');
    });

    it('sets completed to false for new todos', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('New todo');
      });

      expect(result.current.todos[0].completed).toBe(false);
    });

    it('sets createdAt and updatedAt timestamps', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('New todo');
      });

      const todo = result.current.todos[0];
      expect(todo.createdAt).toBeDefined();
      expect(todo.updatedAt).toBeDefined();
      expect(todo.createdAt).toBe(todo.updatedAt);
    });

    it('generates unique IDs for each todo', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('First');
      });

      act(() => {
        result.current.addTodo('Second');
      });

      expect(result.current.todos[0].id).toBeDefined();
      expect(result.current.todos[1].id).toBeDefined();
      expect(result.current.todos[0].id).not.toBe(result.current.todos[1].id);
    });
  });

  describe('toggleTodo', () => {
    it('toggles completed from false to true', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Toggle me');
      });

      const todoId = result.current.todos[0].id;
      expect(result.current.todos[0].completed).toBe(false);

      act(() => {
        result.current.toggleTodo(todoId);
      });

      expect(result.current.todos[0].completed).toBe(true);
    });

    it('toggles completed from true to false', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Toggle me');
      });

      const todoId = result.current.todos[0].id;

      // Toggle to true
      act(() => {
        result.current.toggleTodo(todoId);
      });

      expect(result.current.todos[0].completed).toBe(true);

      // Toggle back to false
      act(() => {
        result.current.toggleTodo(todoId);
      });

      expect(result.current.todos[0].completed).toBe(false);
    });

    it('updates updatedAt timestamp on toggle', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Toggle me');
      });

      const todoId = result.current.todos[0].id;
      const originalUpdatedAt = result.current.todos[0].updatedAt;

      // Wait a tiny bit to ensure different timestamp
      await new Promise((resolve) => setTimeout(resolve, 10));

      act(() => {
        result.current.toggleTodo(todoId);
      });

      expect(result.current.todos[0].updatedAt).not.toBe(originalUpdatedAt);
    });

    it('does not change createdAt on toggle', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Toggle me');
      });

      const todoId = result.current.todos[0].id;
      const originalCreatedAt = result.current.todos[0].createdAt;

      act(() => {
        result.current.toggleTodo(todoId);
      });

      expect(result.current.todos[0].createdAt).toBe(originalCreatedAt);
    });

    it('only toggles the specified todo', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('First');
      });

      act(() => {
        result.current.addTodo('Second');
      });

      act(() => {
        result.current.addTodo('Third');
      });

      const secondId = result.current.todos[1].id;

      act(() => {
        result.current.toggleTodo(secondId);
      });

      expect(result.current.todos[0].completed).toBe(false);
      expect(result.current.todos[1].completed).toBe(true);
      expect(result.current.todos[2].completed).toBe(false);
    });

    it('persists toggle state to localStorage', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Persist me');
      });

      const todoId = result.current.todos[0].id;

      act(() => {
        result.current.toggleTodo(todoId);
      });

      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        expect(stored.todos[0].completed).toBe(true);
      });
    });
  });

  describe('editTodo', () => {
    it('updates todo text with valid input', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Original text');
      });

      const todoId = result.current.todos[0].id;
      let validation;
      act(() => {
        validation = result.current.editTodo(todoId, 'Updated text');
      });

      expect(validation).toEqual({ valid: true });
      expect(result.current.todos[0].text).toBe('Updated text');
    });

    it('trims whitespace from updated text', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Original');
      });

      const todoId = result.current.todos[0].id;
      act(() => {
        result.current.editTodo(todoId, '  Trimmed text  ');
      });

      expect(result.current.todos[0].text).toBe('Trimmed text');
    });

    it('updates updatedAt timestamp on edit', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Original');
      });

      const todoId = result.current.todos[0].id;
      const originalUpdatedAt = result.current.todos[0].updatedAt;

      await new Promise((resolve) => setTimeout(resolve, 10));

      act(() => {
        result.current.editTodo(todoId, 'Updated');
      });

      expect(result.current.todos[0].updatedAt).not.toBe(originalUpdatedAt);
    });

    it('does not change createdAt on edit', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Original');
      });

      const todoId = result.current.todos[0].id;
      const originalCreatedAt = result.current.todos[0].createdAt;

      act(() => {
        result.current.editTodo(todoId, 'Updated');
      });

      expect(result.current.todos[0].createdAt).toBe(originalCreatedAt);
    });

    it('returns validation error for empty text', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Original');
      });

      const todoId = result.current.todos[0].id;
      let validation;
      act(() => {
        validation = result.current.editTodo(todoId, '');
      });

      expect(validation).toEqual({
        valid: false,
        error: VALIDATION_MESSAGES.EMPTY_TEXT,
      });
      // Original text unchanged
      expect(result.current.todos[0].text).toBe('Original');
    });

    it('does not change other todos when editing one', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('First');
      });

      act(() => {
        result.current.addTodo('Second');
      });

      const secondId = result.current.todos[1].id;

      act(() => {
        result.current.editTodo(secondId, 'Second Updated');
      });

      expect(result.current.todos[0].text).toBe('First');
      expect(result.current.todos[1].text).toBe('Second Updated');
    });

    it('persists edit to localStorage', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Original');
      });

      const todoId = result.current.todos[0].id;

      act(() => {
        result.current.editTodo(todoId, 'Updated');
      });

      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        expect(stored.todos[0].text).toBe('Updated');
      });
    });
  });

  describe('deleteTodo', () => {
    it('removes todo by id', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Delete me');
      });

      expect(result.current.todos).toHaveLength(1);

      const todoId = result.current.todos[0].id;
      act(() => {
        result.current.deleteTodo(todoId);
      });

      expect(result.current.todos).toHaveLength(0);
    });

    it('only removes the specified todo', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('First');
      });

      act(() => {
        result.current.addTodo('Second');
      });

      act(() => {
        result.current.addTodo('Third');
      });

      const secondId = result.current.todos[1].id;

      act(() => {
        result.current.deleteTodo(secondId);
      });

      expect(result.current.todos).toHaveLength(2);
      expect(result.current.todos[0].text).toBe('First');
      expect(result.current.todos[1].text).toBe('Third');
    });

    it('persists deletion to localStorage', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Delete me');
      });

      const todoId = result.current.todos[0].id;

      act(() => {
        result.current.deleteTodo(todoId);
      });

      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        expect(stored.todos).toHaveLength(0);
      });
    });

    it('does nothing when deleting non-existent id', async () => {
      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.initialized).toBe(true);
      });

      act(() => {
        result.current.addTodo('Keep me');
      });

      act(() => {
        result.current.deleteTodo('non-existent-id');
      });

      expect(result.current.todos).toHaveLength(1);
    });
  });
});
