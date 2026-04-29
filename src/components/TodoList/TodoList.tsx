import type { Todo } from '../../types/todo';
import type { ValidationResult } from '../../hooks/useTodos';
import { TodoItem } from '../TodoItem';
import { EmptyState } from '../EmptyState';
import './TodoList.css';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onEdit: (id: string, text: string) => ValidationResult;
  onDelete: (id: string) => void;
}

export function TodoList({ todos, onToggle, onEdit, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return <EmptyState />;
  }

  return (
    <ul className="todo-list" role="list" aria-label="Todo list">
      {todos.map((todo) => (
        <li key={todo.id} className="todo-list__item">
          <TodoItem
            todo={todo}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </li>
      ))}
    </ul>
  );
}
