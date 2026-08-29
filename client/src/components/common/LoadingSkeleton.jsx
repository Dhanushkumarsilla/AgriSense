export default function LoadingSkeleton({ text = 'Loading...', rows = 3 }) {
  return (
    <div className="reusable-loading-skeleton" role="status">
      <div className="spinner"></div>
      {text && <p className="skeleton-text">{text}</p>}
      <div className="skeleton-placeholder-rows">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="skeleton-line" style={{ width: `${85 - idx * 15}%` }}></div>
        ))}
      </div>
    </div>
  );
}
