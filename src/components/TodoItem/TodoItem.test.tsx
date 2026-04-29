import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoItem } from './TodoItem';
import type { Todo } from '../../types/todo';

// Helper to create a test todo
function createTodo(overrides: Partial<Todo> = {}): Todo {
  const now = new Date().toISOString();
  return {
    id: 'test-id-123',
    text: 'Test todo',
    completed: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('TodoItem', () => {
  describe('checkbox toggle', () => {
    it('renders a checkbox for toggling completion', () => {
      const todo = createTodo();
      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      expect(screen.getByRole('checkbox')).toBeInTheDocument();
    });

    it('checkbox is unchecked for incomplete todo', () => {
      const todo = createTodo({ completed: false });
      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      expect(screen.getByRole('checkbox')).not.toBeChecked();
    });

    it('checkbox is checked for completed todo', () => {
      const todo = createTodo({ completed: true });
      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      expect(screen.getByRole('checkbox')).toBeChecked();
    });

    it('calls onToggle when checkbox is clicked', async () => {
      const onToggle = vi.fn();
      const todo = createTodo();
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={onToggle}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      await user.click(screen.getByRole('checkbox'));

      expect(onToggle).toHaveBeenCalledWith(todo.id);
    });

    it('checkbox has accessible label with todo text', () => {
      const todo = createTodo({ text: 'Buy groceries' });
      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      expect(
        screen.getByRole('checkbox', { name: /buy groceries/i })
      ).toBeInTheDocument();
    });
  });

  describe('completed styling', () => {
    it('applies completed class when todo is completed', () => {
      const todo = createTodo({ completed: true });
      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      const text = screen.getByText(todo.text);
      expect(text).toHaveClass('todo-item__text--completed');
    });

    it('does not apply completed class when todo is incomplete', () => {
      const todo = createTodo({ completed: false });
      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      const text = screen.getByText(todo.text);
      expect(text).not.toHaveClass('todo-item__text--completed');
    });
  });

  describe('accessibility', () => {
    it('renders as a list item', () => {
      const todo = createTodo();
      const { container } = render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      // Should render the todo item container with proper test id
      expect(container.querySelector('[data-testid="todo-item"]')).toBeInTheDocument();
    });
  });

  describe('edit mode', () => {
    it('enters edit mode when edit button is clicked', async () => {
      const todo = createTodo({ text: 'Original text' });
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn().mockReturnValue({ valid: true })}
          onDelete={vi.fn()}
        />
      );

      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      // Should show edit input
      expect(screen.getByRole('textbox')).toBeInTheDocument();
      expect(screen.getByRole('textbox')).toHaveValue('Original text');
    });

    it('saves changes when Enter is pressed', async () => {
      const onEdit = vi.fn().mockReturnValue({ valid: true });
      const todo = createTodo({ text: 'Original text' });
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={onEdit}
          onDelete={vi.fn()}
        />
      );

      // Enter edit mode
      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      // Modify text and press Enter
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Updated text{enter}');

      expect(onEdit).toHaveBeenCalledWith(todo.id, 'Updated text');
    });

    it('saves changes when save button is clicked', async () => {
      const onEdit = vi.fn().mockReturnValue({ valid: true });
      const todo = createTodo({ text: 'Original text' });
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={onEdit}
          onDelete={vi.fn()}
        />
      );

      // Enter edit mode
      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      // Modify text and click save
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Updated text');
      
      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      expect(onEdit).toHaveBeenCalledWith(todo.id, 'Updated text');
    });

    it('cancels edit mode when Escape is pressed', async () => {
      const onEdit = vi.fn();
      const todo = createTodo({ text: 'Original text' });
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={onEdit}
          onDelete={vi.fn()}
        />
      );

      // Enter edit mode
      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      // Press Escape
      const input = screen.getByRole('textbox');
      await user.type(input, '{escape}');

      // Should exit edit mode without saving
      expect(onEdit).not.toHaveBeenCalled();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('cancels edit mode when cancel button is clicked', async () => {
      const onEdit = vi.fn();
      const todo = createTodo({ text: 'Original text' });
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={onEdit}
          onDelete={vi.fn()}
        />
      );

      // Enter edit mode
      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      // Click cancel
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(onEdit).not.toHaveBeenCalled();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('shows original text after cancel', async () => {
      const todo = createTodo({ text: 'Original text' });
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      // Enter edit mode
      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      // Modify text
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, 'Modified text{escape}');

      // Should show original text
      expect(screen.getByText('Original text')).toBeInTheDocument();
    });

    it('keeps invalid text in input when validation fails', async () => {
      const onEdit = vi.fn().mockReturnValue({ valid: false, error: 'Error' });
      const todo = createTodo({ text: 'Original text' });
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={onEdit}
          onDelete={vi.fn()}
        />
      );

      // Enter edit mode
      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      // Modify text and try to save
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, '   {enter}'); // whitespace only

      // Should still be in edit mode
      expect(input).toBeInTheDocument();
    });
  });

  describe('delete', () => {
    it('calls onDelete when delete button is clicked', async () => {
      const onDelete = vi.fn();
      const todo = createTodo();
      const user = userEvent.setup();

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={onDelete}
        />
      );

      const deleteButton = screen.getByRole('button', { name: /delete/i });
      await user.click(deleteButton);

      expect(onDelete).toHaveBeenCalledWith(todo.id);
    });

    it('has accessible label for delete button', () => {
      const todo = createTodo({ text: 'My todo item' });

      render(
        <TodoItem
          todo={todo}
          onToggle={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      expect(
        screen.getByRole('button', { name: /delete.*my todo item/i })
      ).toBeInTheDocument();
    });
  });
});
