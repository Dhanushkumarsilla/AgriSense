export default function ErrorState({ title = 'Something went wrong', message, onRetry, retryLabel = 'Retry' }) {
  return (
    <div className="reusable-error-state" role="alert">
      <span className="error-state-icon">⚠️</span>
      <h4>{title}</h4>
      {message && <p className="error-state-message">{message}</p>}
      {onRetry && (
        <button type="button" className="btn-secondary btn-small" onClick={onRetry}>
          🔄 {retryLabel}
        </button>
      )}
    </div>
  );
}
