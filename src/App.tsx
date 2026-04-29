import { useTodos } from './hooks/useTodos';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import './App.css';

function App() {
  const { todos, initialized, addTodo, toggleTodo, editTodo, deleteTodo } = useTodos();

  if (!initialized) {
    return (
      <main className="app">
        <div className="app-loading">Loading...</div>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1 className="app-title">Todo App</h1>
      </header>

      <div className="app-content">
        <TodoInput onAdd={addTodo} />
        <TodoList
          todos={todos}
          onToggle={toggleTodo}
          onEdit={editTodo}
          onDelete={deleteTodo}
        />
      </div>

      {/* Status region for screen reader announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
    </main>
  );
}

export default App;
