import './EmptyState.css';

export function EmptyState() {
  return (
    <div className="empty-state" data-testid="empty-state">
      <p className="empty-state__message">
        No todos yet. Create one to get started!
      </p>
    </div>
  );
}
