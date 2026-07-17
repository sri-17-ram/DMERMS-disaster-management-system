import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: 60, textAlign: 'center',
          background: 'var(--bg-base)', minHeight: '60vh',
        }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
            Something went wrong
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24, maxWidth: 400 }}>
            An unexpected error occurred in this section. Please reload the page or contact support.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
          >
            🔄 Reload Page
          </button>
          {process.env.NODE_ENV === 'development' && (
            <pre style={{
              marginTop: 24, padding: 16, background: 'var(--bg-panel)',
              borderRadius: 'var(--radius-sm)', fontSize: 11, color: 'var(--severity-critical)',
              textAlign: 'left', maxWidth: 600, overflow: 'auto',
            }}>
              {typeof this.state.error === 'object' ? (this.state.error?.message || JSON.stringify(this.state.error)) : this.state.error?.toString()}
            </pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
