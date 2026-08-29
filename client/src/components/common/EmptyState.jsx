export default function EmptyState({ icon = '🌱', title = 'No Data Available', message, actionText, onAction }) {
  return (
    <div className="reusable-empty-state">
      <span className="empty-state-icon">{icon}</span>
      <h4>{title}</h4>
      {message && <p className="empty-state-message">{message}</p>}
      {actionText && onAction && (
        <button type="button" className="btn-primary btn-small" onClick={onAction} style={{ marginTop: '0.6rem' }}>
          {actionText}
        </button>
      )}
    </div>
  );
}
