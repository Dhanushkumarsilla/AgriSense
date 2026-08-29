import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('AgriSense ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-layout" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div className="reusable-error-state" style={{ maxWidth: '480px', margin: '2rem' }}>
            <span className="error-state-icon">🌱</span>
            <h2>Something went wrong</h2>
            <p className="error-state-message">
              {this.state.error?.message || 'An unexpected application error occurred. AgriSense recovered safely.'}
            </p>
            <button
              type="button"
              className="btn-primary btn-small"
              onClick={this.handleReload}
              style={{ marginTop: '1rem' }}
            >
              🔄 Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
