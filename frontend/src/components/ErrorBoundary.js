import React, { Component } from 'react';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
        this.state = { hasError: true, error, errorInfo };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={styles.container}>
                    <div style={styles.card}>
                        <h1 style={styles.title}>⚠️ Oops! Something went wrong</h1>
                        <p style={styles.message}>
                            We're sorry for the inconvenience. The application encountered an unexpected error.
                        </p>
                        <button
                            style={styles.button}
                            onClick={() => window.location.reload()}
                        >
                            Reload Page
                        </button>
                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details style={styles.details}>
                                <summary style={styles.summary}>Error Details (Development Only)</summary>
                                <pre style={styles.pre}>
                                    {this.state.error.toString()}
                                    {this.state.errorInfo?.componentStack}
                                </pre>
                            </details>
                        )}
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

const styles = {
    container: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#f8f9fa',
        padding: '20px'
    },
    card: {
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '40px',
        maxWidth: '600px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        textAlign: 'center'
    },
    title: {
        color: '#dc3545',
        fontSize: '1.75rem',
        marginBottom: '16px'
    },
    message: {
        color: '#6c757d',
        fontSize: '1rem',
        marginBottom: '24px',
        lineHeight: '1.6'
    },
    button: {
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        padding: '12px 24px',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.3s'
    },
    details: {
        marginTop: '24px',
        textAlign: 'left',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        padding: '16px'
    },
    summary: {
        cursor: 'pointer',
        fontWeight: '600',
        color: '#495057',
        marginBottom: '12px'
    },
    pre: {
        fontSize: '0.875rem',
        color: '#dc3545',
        overflow: 'auto',
        whiteSpace: 'pre-wrap',
        wordWrap: 'break-word'
    }
};

export default ErrorBoundary;
