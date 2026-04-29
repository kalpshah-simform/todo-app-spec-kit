import { useState, type FormEvent, type ChangeEvent } from 'react';
import type { ValidationResult } from '../../hooks/useTodos';
import './TodoInput.css';

interface TodoInputProps {
  onAdd: (text: string) => ValidationResult;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Don't submit if only whitespace
    if (text.trim() === '') {
      if (text.length > 0) {
        // User typed whitespace only
        setError('Todo text cannot be empty.');
      }
      return;
    }

    const result = onAdd(text);

    if (result.valid) {
      setText('');
      setError(null);
    } else {
      setError(result.error ?? 'Invalid input');
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    // Clear error when user starts typing
    if (error) {
      setError(null);
    }
  };

  return (
    <form className="todo-input" onSubmit={handleSubmit}>
      <div className="todo-input__field-wrapper">
        <label htmlFor="todo-input" className="sr-only">
          Add a new todo
        </label>
        <input
          id="todo-input"
          type="text"
          className="todo-input__field"
          value={text}
          onChange={handleChange}
          placeholder="What needs to be done?"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? 'todo-input-error' : undefined}
        />
        <button type="submit" className="todo-input__button">
          Add
        </button>
      </div>
      {error && (
        <div
          id="todo-input-error"
          role="alert"
          className="todo-input__error"
        >
          {error}
        </div>
      )}
    </form>
  );
}
