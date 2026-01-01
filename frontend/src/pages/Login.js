import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#f8fafc',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px'
        }}>
            <div style={{
                background: 'white',
                padding: '50px 40px',
                borderRadius: '16px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                width: '100%',
                maxWidth: '450px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '35px' }}>
                    <div style={{ fontSize: '56px', marginBottom: '16px' }}>🏥</div>
                    <h2 style={{
                        fontSize: '28px',
                        fontWeight: '700',
                        color: '#1a202c',
                        marginBottom: '10px'
                    }}>
                        Welcome Back
                    </h2>
                    <p style={{ color: '#718096', fontSize: '15px' }}>Sign in to your healthcare account</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '22px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontWeight: '600',
                            color: '#2d3748',
                            fontSize: '14px'
                        }}>
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="Enter your email"
                            style={{
                                width: '100%',
                                padding: '12px 14px',
                                border: '1px solid #cbd5e0',
                                borderRadius: '8px',
                                fontSize: '15px',
                                transition: 'border 0.2s',
                                outline: 'none'
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#3182ce'}
                            onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
                        />
                    </div>

                    <div style={{ marginBottom: '22px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontWeight: '600',
                            color: '#2d3748',
                            fontSize: '14px'
                        }}>
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Enter your password"
                            style={{
                                width: '100%',
                                padding: '12px 14px',
                                border: '1px solid #cbd5e0',
                                borderRadius: '8px',
                                fontSize: '15px',
                                transition: 'border 0.2s',
                                outline: 'none'
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#3182ce'}
                            onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
                        />
                    </div>

                    {error && (
                        <div style={{
                            padding: '14px',
                            background: '#fed7d7',
                            color: '#c53030',
                            borderRadius: '8px',
                            marginBottom: '22px',
                            textAlign: 'center',
                            fontSize: '14px',
                            fontWeight: '500'
                        }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '14px',
                            background: loading ? '#90cdf4' : '#3182ce',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            fontSize: '16px',
                            fontWeight: '600',
                            transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => !loading && (e.target.style.background = '#2c5282')}
                        onMouseLeave={(e) => !loading && (e.target.style.background = '#3182ce')}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '28px', color: '#718096', fontSize: '14px' }}>
                    Don't have an account?{' '}
                    <Link to="/register" style={{
                        color: '#3182ce',
                        textDecoration: 'none',
                        fontWeight: '600'
                    }}>
                        Create account
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
