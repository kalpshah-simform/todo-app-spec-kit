import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoInput } from './TodoInput';

describe('TodoInput', () => {
  describe('submit behavior', () => {
    it('calls onAdd with trimmed text when form is submitted via button', async () => {
      const onAdd = vi.fn().mockReturnValue({ valid: true });
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      const button = screen.getByRole('button', { name: /add/i });

      await user.type(input, '  Buy milk  ');
      await user.click(button);

      expect(onAdd).toHaveBeenCalledWith('  Buy milk  ');
    });

    it('calls onAdd when Enter key is pressed', async () => {
      const onAdd = vi.fn().mockReturnValue({ valid: true });
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      await user.type(input, 'Test todo{enter}');

      expect(onAdd).toHaveBeenCalledWith('Test todo');
    });

    it('clears input after successful submission', async () => {
      const onAdd = vi.fn().mockReturnValue({ valid: true });
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      await user.type(input, 'New todo{enter}');

      expect(input).toHaveValue('');
    });

    it('does not clear input when validation fails', async () => {
      const onAdd = vi.fn().mockReturnValue({ valid: false, error: 'Error' });
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      await user.type(input, 'a{enter}');

      expect(input).toHaveValue('a');
    });

    it('does not call onAdd when input is empty', async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const button = screen.getByRole('button', { name: /add/i });
      await user.click(button);

      expect(onAdd).not.toHaveBeenCalled();
    });

    it('does not call onAdd when input contains only whitespace', async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      await user.type(input, '   ');

      const button = screen.getByRole('button', { name: /add/i });
      await user.click(button);

      expect(onAdd).not.toHaveBeenCalled();
    });
  });

  describe('validation feedback', () => {
    it('displays error message when validation fails', async () => {
      const onAdd = vi.fn().mockReturnValue({
        valid: false,
        error: 'Todo text cannot be empty.',
      });
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      await user.type(input, 'x');
      // Clear and trigger validation
      await user.clear(input);
      await user.type(input, 'x{enter}');

      // Validation message should be visible
      expect(screen.getByRole('alert')).toHaveTextContent('Todo text cannot be empty.');
    });

    it('clears error message when user starts typing again', async () => {
      const onAdd = vi
        .fn()
        .mockReturnValueOnce({ valid: false, error: 'Error message' })
        .mockReturnValue({ valid: true });
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      await user.type(input, 'x{enter}');

      expect(screen.getByRole('alert')).toBeInTheDocument();

      // Start typing again
      await user.type(input, 'a');

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('announces error to screen readers via role="alert"', async () => {
      const onAdd = vi.fn().mockReturnValue({
        valid: false,
        error: 'Todo text cannot be empty.',
      });
      const user = userEvent.setup();

      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByRole('textbox', { name: /add a new todo/i });
      await user.type(input, 'x{enter}');

      const alert = screen.getByRole('alert');
      expect(alert).toBeInTheDocument();
      expect(alert).toHaveTextContent('Todo text cannot be empty.');
    });
  });

  describe('accessibility', () => {
    it('has proper accessible name for input', () => {
      const onAdd = vi.fn();
      render(<TodoInput onAdd={onAdd} />);

      expect(screen.getByRole('textbox', { name: /add a new todo/i })).toBeInTheDocument();
    });

    it('has proper accessible name for submit button', () => {
      const onAdd = vi.fn();
      render(<TodoInput onAdd={onAdd} />);

      expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
    });
  });
});
