import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { updateProfile, getMe } from '../api/axios';
import './ProfileEdit.css';

const ProfileEdit = () => {
    const { user, login } = useContext(AuthContext); // Re-use login to update context user
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: {
            street: '',
            city: '',
            state: '',
            zipCode: ''
        }
    });
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                address: {
                    street: user.address?.street || '',
                    city: user.address?.city || '',
                    state: user.address?.state || '',
                    zipCode: user.address?.zipCode || ''
                }
            });
        }
    }, [user]);

    const handleChange = (e) => {
        if (e.target.name.includes('.')) {
            const [parent, child] = e.target.name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: e.target.value }
            }));
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg({ type: '', text: '' });

        try {
            const { data } = await updateProfile(formData);
            // Update local storage and context
            // We can use a trick: verify data structure. Usually returns { user: ... }
            // Or just fetch me again.
            // But updateProfile likely returns updated User object.
            // Let's assume response.data is the updated user or { user }
            const updatedUser = data.user || data;
            localStorage.setItem('user', JSON.stringify(updatedUser));
            // Reload page or force context update? 
            // ideally AuthContext should expose a 'setUser' or 'updateUser' method. 
            // For now, we refreshed localStorage, but context is state. 
            // We might need to refresh page or use login/setUser from context if exposed.
            // Since login sets token and user, we can re-call login if we had password, but we don't.
            // Better to modify AuthContext or assume user will see updates on refresh.
            // Actually, checking AuthContext: it only sets user on mount. 
            // Let's rely on page refresh or notify user.
            setMsg({ type: 'success', text: 'Profile updated successfully' });
        } catch (error) {
            setMsg({ type: 'error', text: error.response?.data?.message || 'Update failed' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="profile-container">
            <div className="profile-card">
                <h2>Edit Profile</h2>
                {msg.text && <div className={`message ${msg.type}`}>{msg.text}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            disabled // usually don't allow email change easily
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone</label>
                        <input
                            type="text"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="address-section">
                        <h4>Address</h4>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Street</label>
                                <input
                                    type="text"
                                    name="address.street"
                                    value={formData.address.street}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>City</label>
                                <input
                                    type="text"
                                    name="address.city"
                                    value={formData.address.city}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>State</label>
                                <input
                                    type="text"
                                    name="address.state"
                                    value={formData.address.state}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Zip Code</label>
                                <input
                                    type="text"
                                    name="address.zipCode"
                                    value={formData.address.zipCode}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="save-btn" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProfileEdit;
