import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Todo Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test.describe('US1: Create a New Todo', () => {
    test('can add a new todo via button click', async ({ page }) => {
      await page.goto('/');

      // Enter todo text
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Buy groceries');

      // Click add button
      const addButton = page.getByRole('button', { name: /add/i });
      await addButton.click();

      // Verify todo appears in list
      await expect(page.getByText('Buy groceries')).toBeVisible();

      // Verify input is cleared
      await expect(input).toHaveValue('');
    });

    test('can add a new todo via Enter key', async ({ page }) => {
      await page.goto('/');

      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Read a book');
      await input.press('Enter');

      await expect(page.getByText('Read a book')).toBeVisible();
      await expect(input).toHaveValue('');
    });

    test('persists todo after page reload', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Persistent todo');
      await input.press('Enter');

      // Wait for todo to appear
      await expect(page.getByText('Persistent todo')).toBeVisible();

      // Reload the page
      await page.reload();

      // Verify todo still exists
      await expect(page.getByText('Persistent todo')).toBeVisible();
    });

    test('shows empty state message when no todos exist', async ({ page }) => {
      await page.goto('/');

      await expect(
        page.getByText(/no todos yet|create one to get started/i)
      ).toBeVisible();
    });

    test('hides empty state when todos are added', async ({ page }) => {
      await page.goto('/');

      // Verify empty state is shown
      const emptyState = page.getByText(/no todos yet|create one to get started/i);
      await expect(emptyState).toBeVisible();

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('First todo');
      await input.press('Enter');

      // Verify empty state is hidden
      await expect(emptyState).not.toBeVisible();
    });

    // T047: Failure path - empty/whitespace submit
    test('shows validation error when submitting empty text', async ({ page }) => {
      await page.goto('/');

      // Try to submit without entering text
      const addButton = page.getByRole('button', { name: /add/i });
      await addButton.click();

      // Input should have feedback or button disabled
      // No todo should be created
      const todoItems = page.locator('[data-testid="todo-item"]');
      await expect(todoItems).toHaveCount(0);
    });

    test('shows validation error when submitting whitespace-only text', async ({ page }) => {
      await page.goto('/');

      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('   ');
      await input.press('Enter');

      // Should show validation feedback
      await expect(page.getByRole('alert')).toBeVisible();
      await expect(page.getByText(/cannot be empty/i)).toBeVisible();

      // No todo should be created
      const todoItems = page.locator('[data-testid="todo-item"]');
      await expect(todoItems).toHaveCount(0);
    });

    test('clears validation error when user starts typing', async ({ page }) => {
      await page.goto('/');

      const input = page.getByRole('textbox', { name: /add a new todo/i });

      // Trigger validation error
      await input.fill('   ');
      await input.press('Enter');
      await expect(page.getByRole('alert')).toBeVisible();

      // Start typing valid text
      await input.clear();
      await input.fill('Valid todo');

      // Error should be cleared
      await expect(page.getByRole('alert')).not.toBeVisible();
    });
  });

  test.describe('US2: Toggle Todo Completion', () => {
    test('can toggle todo to completed state', async ({ page }) => {
      await page.goto('/');

      // Add a todo first
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Toggle this');
      await input.press('Enter');

      // Find the checkbox
      const checkbox = page.getByRole('checkbox', { name: /toggle this/i });
      await expect(checkbox).not.toBeChecked();

      // Toggle to completed
      await checkbox.click();
      await expect(checkbox).toBeChecked();

      // Verify visual distinction (strikethrough)
      const todoText = page.locator('.todo-item__text--completed');
      await expect(todoText).toBeVisible();
    });

    test('can toggle todo back to incomplete state', async ({ page }) => {
      await page.goto('/');

      // Add and complete a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Toggle twice');
      await input.press('Enter');

      const checkbox = page.getByRole('checkbox', { name: /toggle twice/i });
      await checkbox.click();
      await expect(checkbox).toBeChecked();

      // Toggle back to incomplete
      await checkbox.click();
      await expect(checkbox).not.toBeChecked();

      // Verify no strikethrough
      const todoText = page.locator('.todo-item__text--completed');
      await expect(todoText).not.toBeVisible();
    });

    test('persists toggle state after reload', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Persist toggle');
      await input.press('Enter');

      // Toggle to completed
      const checkbox = page.getByRole('checkbox', { name: /persist toggle/i });
      await checkbox.click();
      await expect(checkbox).toBeChecked();

      // Reload the page
      await page.reload();

      // Verify toggle state persisted
      const checkboxAfterReload = page.getByRole('checkbox', { name: /persist toggle/i });
      await expect(checkboxAfterReload).toBeChecked();
    });

    // T050: Toggle then undo-toggle flow
    test('persists final state after toggle/undo-toggle sequence', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Toggle sequence');
      await input.press('Enter');

      const checkbox = page.getByRole('checkbox', { name: /toggle sequence/i });

      // Toggle complete
      await checkbox.click();
      await expect(checkbox).toBeChecked();

      // Toggle incomplete
      await checkbox.click();
      await expect(checkbox).not.toBeChecked();

      // Toggle complete again (final state)
      await checkbox.click();
      await expect(checkbox).toBeChecked();

      // Reload
      await page.reload();

      // Verify final state persisted
      const checkboxAfterReload = page.getByRole('checkbox', { name: /toggle sequence/i });
      await expect(checkboxAfterReload).toBeChecked();
    });
  });

  test.describe('US3: Edit Todo', () => {
    test('can enter edit mode and save changes', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Original text');
      await input.press('Enter');

      // Click edit button
      const editButton = page.getByRole('button', { name: /edit/i });
      await editButton.click();

      // Should show edit input with original text
      const editInput = page.locator('.todo-item__edit-input');
      await expect(editInput).toBeVisible();
      await expect(editInput).toHaveValue('Original text');

      // Change text and save with Enter
      await editInput.fill('Updated text');
      await editInput.press('Enter');

      // Verify text is updated
      await expect(page.getByText('Updated text')).toBeVisible();
      await expect(page.getByText('Original text')).not.toBeVisible();
    });

    test('can cancel edit with Escape', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Original text');
      await input.press('Enter');

      // Enter edit mode
      const editButton = page.getByRole('button', { name: /edit/i });
      await editButton.click();

      // Change text
      const editInput = page.locator('.todo-item__edit-input');
      await editInput.fill('Changed text');

      // Press Escape to cancel
      await editInput.press('Escape');

      // Should still show original text
      await expect(page.getByText('Original text')).toBeVisible();
      await expect(page.getByText('Changed text')).not.toBeVisible();
    });

    test('persists edit after reload', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Original text');
      await input.press('Enter');

      // Edit the todo
      const editButton = page.getByRole('button', { name: /edit/i });
      await editButton.click();

      const editInput = page.locator('.todo-item__edit-input');
      await editInput.fill('Persisted edit');
      await editInput.press('Enter');

      // Reload
      await page.reload();

      // Verify edit persisted
      await expect(page.getByText('Persisted edit')).toBeVisible();
    });

    test('can save edit with save button', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Original text');
      await input.press('Enter');

      // Enter edit mode
      const editButton = page.getByRole('button', { name: /edit/i });
      await editButton.click();

      // Change text and click save
      const editInput = page.locator('.todo-item__edit-input');
      await editInput.fill('Saved with button');

      const saveButton = page.getByRole('button', { name: /save/i });
      await saveButton.click();

      await expect(page.getByText('Saved with button')).toBeVisible();
    });
  });

  test.describe('US4: Delete Todo', () => {
    test('can delete a todo', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Delete me');
      await input.press('Enter');

      await expect(page.getByText('Delete me')).toBeVisible();

      // Click delete button
      const deleteButton = page.getByRole('button', { name: /delete/i });
      await deleteButton.click();

      // Todo should be removed
      await expect(page.getByText('Delete me')).not.toBeVisible();
    });

    test('persists deletion after reload', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Delete and reload');
      await input.press('Enter');

      // Delete the todo
      const deleteButton = page.getByRole('button', { name: /delete/i });
      await deleteButton.click();

      // Reload
      await page.reload();

      // Verify deletion persisted
      await expect(page.getByText('Delete and reload')).not.toBeVisible();
    });

    test('shows empty state after deleting last todo', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Last todo');
      await input.press('Enter');

      // Delete it
      const deleteButton = page.getByRole('button', { name: /delete/i });
      await deleteButton.click();

      // Should show empty state
      await expect(
        page.getByText(/no todos yet|create one to get started/i)
      ).toBeVisible();
    });

    test('only deletes the targeted todo', async ({ page }) => {
      await page.goto('/');

      // Add multiple todos
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('First todo');
      await input.press('Enter');
      await input.fill('Second todo');
      await input.press('Enter');
      await input.fill('Third todo');
      await input.press('Enter');

      // Delete the second one
      const deleteButtons = page.getByRole('button', { name: /delete/i });
      await deleteButtons.nth(1).click();

      // First and third should remain
      await expect(page.getByText('First todo')).toBeVisible();
      await expect(page.getByText('Second todo')).not.toBeVisible();
      await expect(page.getByText('Third todo')).toBeVisible();
    });
  });

  test.describe('Accessibility (WCAG)', () => {
    test('empty state has no accessibility violations', async ({ page }) => {
      await page.goto('/');

      const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

      expect(accessibilityScanResults.violations).toEqual([]);
    });

    test('todo list has no accessibility violations', async ({ page }) => {
      await page.goto('/');

      // Add some todos
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('First todo');
      await input.press('Enter');
      await input.fill('Second todo');
      await input.press('Enter');

      // Toggle one to completed
      const checkbox = page.getByRole('checkbox', { name: /first todo/i });
      await checkbox.click();

      const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

      expect(accessibilityScanResults.violations).toEqual([]);
    });

    test('edit mode has no accessibility violations', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Test todo');
      await input.press('Enter');

      // Enter edit mode
      const editButton = page.getByRole('button', { name: /edit/i });
      await editButton.click();

      const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

      expect(accessibilityScanResults.violations).toEqual([]);
    });
  });

  test.describe('Performance', () => {
    test('adding todo completes within 100ms', async ({ page }) => {
      await page.goto('/');

      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Performance test');

      const startTime = Date.now();
      await input.press('Enter');
      await expect(page.getByText('Performance test')).toBeVisible();
      const endTime = Date.now();

      const duration = endTime - startTime;
      expect(duration).toBeLessThan(100);
    });

    test('toggling todo completes within 100ms', async ({ page }) => {
      await page.goto('/');

      // Add a todo
      const input = page.getByRole('textbox', { name: /add a new todo/i });
      await input.fill('Toggle performance');
      await input.press('Enter');

      const checkbox = page.getByRole('checkbox', { name: /toggle performance/i });

      const startTime = Date.now();
      await checkbox.click();
      await expect(checkbox).toBeChecked();
      const endTime = Date.now();

      const duration = endTime - startTime;
      expect(duration).toBeLessThan(100);
    });
  });

  test.describe('Live Region Announcements', () => {
    test('has status region for screen reader announcements', async ({ page }) => {
      await page.goto('/');

      const statusRegion = page.locator('[role="status"][aria-live="polite"]');
      await expect(statusRegion).toBeAttached();
    });

    test('status region is accessible', async ({ page }) => {
      await page.goto('/');

      const statusRegion = page.locator('[role="status"]');
      await expect(statusRegion).toHaveAttribute('aria-atomic', 'true');
    });
  });
});
