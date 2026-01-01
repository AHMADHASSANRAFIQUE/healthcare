import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'patient',
        phone: '',
        dateOfBirth: '',
        gender: 'male',
        specialization: '',
        experience: '',
        feesPerConsultation: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { setUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            const dataToSend = {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                phone: formData.phone
            };

            if (formData.role === 'doctor') {
                dataToSend.specialization = formData.specialization;
                dataToSend.experience = parseInt(formData.experience);
                dataToSend.feesPerConsultation = parseInt(formData.feesPerConsultation);
            } else if (formData.role === 'patient') {
                dataToSend.dateOfBirth = formData.dateOfBirth;
                dataToSend.gender = formData.gender;
            }

            const { data } = await register(dataToSend);

            // Auto-login: Save token and user data
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            setUser(data.user); // Update AuthContext state

            alert('Registration successful! Welcome to the platform.');
            navigate('/');
        } catch (err) {
            console.error('Registration error:', err);
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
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
            padding: '40px 20px'
        }}>
            <div style={{
                background: 'white',
                padding: '50px 40px',
                borderRadius: '16px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                width: '100%',
                maxWidth: '650px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '35px' }}>
                    <h2 style={{
                        fontSize: '28px',
                        fontWeight: '700',
                        color: '#1a202c',
                        marginBottom: '10px'
                    }}>
                        Create Your Account
                    </h2>
                    <p style={{ color: '#718096', fontSize: '15px' }}>Join our healthcare platform today</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Role Selection */}
                    <div style={{ marginBottom: '28px' }}>
                        <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                            I am a *
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                            {['patient', 'doctor', 'admin'].map(role => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role })}
                                    style={{
                                        padding: '14px 10px',
                                        border: formData.role === role ? '2px solid #3182ce' : '2px solid #e2e8f0',
                                        borderRadius: '8px',
                                        background: formData.role === role ? '#ebf8ff' : 'white',
                                        color: formData.role === role ? '#2c5282' : '#4a5568',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        fontSize: '14px',
                                        transition: 'all 0.2s',
                                        textTransform: 'capitalize'
                                    }}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Basic Information */}
                    <div style={{ marginBottom: '22px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                            Full Name *
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            placeholder="John Doe"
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

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '22px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                Email *
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                                placeholder="john@example.com"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: '1px solid #cbd5e0',
                                    borderRadius: '8px',
                                    fontSize: '15px',
                                    outline: 'none',
                                    color: '#1a202c'
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                Phone *
                            </label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                required
                                placeholder="+1 234 567 8900"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: '1px solid #cbd5e0',
                                    borderRadius: '8px',
                                    fontSize: '15px',
                                    outline: 'none',
                                    color: '#1a202c'
                                }}
                            />
                        </div>
                    </div>

                    {formData.role === 'patient' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '22px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                    Date of Birth *
                                </label>
                                <input
                                    type="date"
                                    value={formData.dateOfBirth}
                                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '12px 14px',
                                        border: '1px solid #cbd5e0',
                                        borderRadius: '8px',
                                        fontSize: '15px',
                                        outline: 'none',
                                        color: '#1a202c'
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                    Gender *
                                </label>
                                <select
                                    value={formData.gender}
                                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '12px 14px',
                                        border: '1px solid #cbd5e0',
                                        borderRadius: '8px',
                                        fontSize: '15px',
                                        outline: 'none',
                                        color: '#1a202c',
                                        background: 'white'
                                    }}
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Doctor-specific fields */}
                    {formData.role === 'doctor' && (
                        <>
                            <div style={{ marginBottom: '22px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                    Specialization *
                                </label>
                                <input
                                    type="text"
                                    value={formData.specialization}
                                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                                    required
                                    placeholder="e.g., Cardiologist, Pediatrician"
                                    style={{
                                        width: '100%',
                                        padding: '12px 14px',
                                        border: '1px solid #cbd5e0',
                                        borderRadius: '8px',
                                        fontSize: '15px',
                                        outline: 'none'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#3182ce'}
                                    onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '22px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                        Experience (years) *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.experience}
                                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                        required
                                        min="0"
                                        placeholder="5"
                                        style={{
                                            width: '100%',
                                            padding: '12px 14px',
                                            border: '1px solid #cbd5e0',
                                            borderRadius: '8px',
                                            fontSize: '15px',
                                            outline: 'none'
                                        }}
                                        onFocus={(e) => e.target.style.borderColor = '#3182ce'}
                                        onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                        Consultation Fee ($) *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.feesPerConsultation}
                                        onChange={(e) => setFormData({ ...formData, feesPerConsultation: e.target.value })}
                                        required
                                        min="0"
                                        placeholder="100"
                                        style={{
                                            width: '100%',
                                            padding: '12px 14px',
                                            border: '1px solid #cbd5e0',
                                            borderRadius: '8px',
                                            fontSize: '15px',
                                            outline: 'none'
                                        }}
                                        onFocus={(e) => e.target.style.borderColor = '#3182ce'}
                                        onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Password fields */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '22px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                Password *
                            </label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                minLength="6"
                                placeholder="Min. 6 characters"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: '1px solid #cbd5e0',
                                    borderRadius: '8px',
                                    fontSize: '15px',
                                    outline: 'none'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#3182ce'}
                                onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748', fontSize: '14px' }}>
                                Confirm Password *
                            </label>
                            <input
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                required
                                placeholder="Re-enter password"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: '1px solid #cbd5e0',
                                    borderRadius: '8px',
                                    fontSize: '15px',
                                    outline: 'none'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#3182ce'}
                                onBlur={(e) => e.target.style.borderColor = '#cbd5e0'}
                            />
                        </div>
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
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '28px', color: '#718096', fontSize: '14px' }}>
                    Already have an account?{' '}
                    <Link to="/login" style={{
                        color: '#3182ce',
                        textDecoration: 'none',
                        fontWeight: '600'
                    }}>
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
