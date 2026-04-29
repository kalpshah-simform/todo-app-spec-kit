/**
 * useTodos hook - manages todo state with localStorage persistence
 * @see specs/001-todo-app/data-model.md
 */

import { useReducer, useEffect, useCallback, useRef } from 'react';
import {
  type Todo,
  type TodoList,
  MAX_TODO_TEXT_LENGTH,
  VALIDATION_MESSAGES,
} from '../types/todo';
import { generateId } from '../utils/id';
import { readTodos, writeTodos } from '../utils/storage';

// Action types
type TodoAction =
  | { type: 'LOAD'; todos: Todo[] }
  | { type: 'ADD'; text: string }
  | { type: 'TOGGLE'; id: string }
  | { type: 'EDIT'; id: string; text: string }
  | { type: 'DELETE'; id: string };

// State type
interface TodoState {
  todos: TodoList;
  initialized: boolean;
}

// Validation result
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates todo text
 */
export function validateTodoText(text: string): ValidationResult {
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: VALIDATION_MESSAGES.EMPTY_TEXT };
  }

  if (trimmed.length > MAX_TODO_TEXT_LENGTH) {
    return { valid: false, error: VALIDATION_MESSAGES.TEXT_TOO_LONG };
  }

  return { valid: true };
}

/**
 * Todo reducer - handles all state mutations
 */
function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'LOAD':
      return { todos: action.todos, initialized: true };

    case 'ADD': {
      const trimmed = action.text.trim();
      if (!validateTodoText(trimmed).valid) {
        return state;
      }

      const now = new Date().toISOString();
      const newTodo: Todo = {
        id: generateId(),
        text: trimmed,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };

      return {
        ...state,
        todos: [...state.todos, newTodo],
      };
    }

    case 'TOGGLE':
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.id
            ? { ...todo, completed: !todo.completed, updatedAt: new Date().toISOString() }
            : todo
        ),
      };

    case 'EDIT': {
      const trimmed = action.text.trim();
      if (!validateTodoText(trimmed).valid) {
        return state;
      }

      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.id
            ? { ...todo, text: trimmed, updatedAt: new Date().toISOString() }
            : todo
        ),
      };
    }

    case 'DELETE':
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.id),
      };

    default:
      return state;
  }
}

// Initial state
const initialState: TodoState = {
  todos: [],
  initialized: false,
};

/**
 * Hook return type
 */
export interface UseTodosReturn {
  todos: TodoList;
  initialized: boolean;
  addTodo: (text: string) => ValidationResult;
  toggleTodo: (id: string) => void;
  editTodo: (id: string, text: string) => ValidationResult;
  deleteTodo: (id: string) => void;
}

/**
 * useTodos hook - provides todo state management with persistence
 */
export function useTodos(): UseTodosReturn {
  const [state, dispatch] = useReducer(todoReducer, initialState);
  const isInitialMount = useRef(true);

  // Load todos from localStorage on mount
  useEffect(() => {
    const { todos } = readTodos();
    dispatch({ type: 'LOAD', todos });
  }, []);

  // Persist todos to localStorage on changes (after initial load)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (state.initialized) {
      writeTodos(state.todos);
    }
  }, [state.todos, state.initialized]);

  const addTodo = useCallback((text: string): ValidationResult => {
    const validation = validateTodoText(text);
    if (validation.valid) {
      dispatch({ type: 'ADD', text });
    }
    return validation;
  }, []);

  const toggleTodo = useCallback((id: string): void => {
    dispatch({ type: 'TOGGLE', id });
  }, []);

  const editTodo = useCallback((id: string, text: string): ValidationResult => {
    const validation = validateTodoText(text);
    if (validation.valid) {
      dispatch({ type: 'EDIT', id, text });
    }
    return validation;
  }, []);

  const deleteTodo = useCallback((id: string): void => {
    dispatch({ type: 'DELETE', id });
  }, []);

  return {
    todos: state.todos,
    initialized: state.initialized,
    addTodo,
    toggleTodo,
    editTodo,
    deleteTodo,
  };
}
