import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@designcodeio/threeui/style.css';
import './index.css';
import App from './App';

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#050508',
            color: '#F5F5F7',
            padding: '24px',
            textAlign: 'center'
          }}
        >
          <div style={{ color: '#00E5FF', letterSpacing: '0.2em', fontSize: '12px' }}>
            SAI — THE DIGITAL UNIVERSE
          </div>
          <h1 style={{ marginTop: '12px', fontSize: '20px', fontWeight: 700 }}>
            Application Error Detected
          </h1>
          <p style={{ marginTop: '8px', maxWidth: '540px', fontSize: '13px', color: '#fb7185' }}>
            {this.state.error.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: '16px',
              padding: '10px 20px',
              borderRadius: '999px',
              background: '#00E5FF',
              color: '#050508',
              fontWeight: 700,
              cursor: 'pointer',
              border: 'none'
            }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>
);
