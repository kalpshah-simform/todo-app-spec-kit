import { useState, useRef, useEffect, type KeyboardEvent, type ChangeEvent } from 'react';
import type { Todo } from '../../types/todo';
import type { ValidationResult } from '../../hooks/useTodos';
import './TodoItem.css';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (id: string, text: string) => ValidationResult;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const editInputRef = useRef<HTMLInputElement>(null);

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  const handleToggle = () => {
    onToggle(todo.id);
  };

  const handleEdit = () => {
    setEditText(todo.text);
    setIsEditing(true);
  };

  const handleSave = () => {
    const result = onEdit(todo.id, editText);
    if (result.valid) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditText(todo.text);
    setIsEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEditText(e.target.value);
  };

  const handleDelete = () => {
    onDelete(todo.id);
  };

  if (isEditing) {
    return (
      <div className="todo-item todo-item--editing" data-testid="todo-item">
        <input
          ref={editInputRef}
          type="text"
          className="todo-item__edit-input"
          value={editText}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label={`Edit todo: ${todo.text}`}
        />
        <div className="todo-item__edit-actions">
          <button
            type="button"
            className="todo-item__button todo-item__button--save"
            onClick={handleSave}
          >
            Save
          </button>
          <button
            type="button"
            className="todo-item__button todo-item__button--cancel"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="todo-item" data-testid="todo-item">
      <label className="todo-item__checkbox-wrapper">
        <input
          type="checkbox"
          className="todo-item__checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          aria-label={`Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        />
        <span className="todo-item__checkbox-custom" aria-hidden="true" />
      </label>
      <span
        className={`todo-item__text ${todo.completed ? 'todo-item__text--completed' : ''}`}
      >
        {todo.text}
      </span>
      <div className="todo-item__actions">
        <button
          type="button"
          className="todo-item__button todo-item__button--edit"
          onClick={handleEdit}
          aria-label={`Edit "${todo.text}"`}
        >
          Edit
        </button>
        <button
          type="button"
          className="todo-item__button todo-item__button--delete"
          onClick={handleDelete}
          aria-label={`Delete "${todo.text}"`}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
