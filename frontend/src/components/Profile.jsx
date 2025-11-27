import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

const Profile = ({ onClose }) => {
    const { user, logout, updateUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        fullName: '',
        phone: '',
        location: '',
        bio: '',
        profilePicture: null
    });
    const [profilePicPreview, setProfilePicPreview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/user/profile', {
                    headers: {
                        'auth-token': user.token
                    }
                });

                if (!response.ok) throw new Error('Failed to fetch profile');

                const data = await response.json();
                setFormData(prev => ({
                    ...prev,
                    username: data.username,
                    email: data.email,
                    fullName: data.fullName || '',
                    phone: data.phone || '',
                    location: data.location || '',
                    bio: data.bio || ''
                }));
                if (data.profilePicture) {
                    setProfilePicPreview(`http://localhost:5000/${data.profilePicture.replace(/\\/g, '/')}`);
                }
            } catch (err) {
                setError('Could not load profile data');
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [user.token]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
        setSuccess('');
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, profilePicture: file });
            setProfilePicPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const data = new FormData();
        data.append('password', formData.password);
        data.append('fullName', formData.fullName);
        data.append('phone', formData.phone);
        data.append('location', formData.location);
        data.append('bio', formData.bio);
        if (formData.profilePicture) {
            data.append('profilePicture', formData.profilePicture);
        }

        try {
            const response = await fetch('http://localhost:5000/api/user/profile', {
                method: 'PUT',
                headers: {
                    'auth-token': user.token
                },
                body: data
            });

            const resData = await response.json();

            if (!response.ok) {
                throw new Error(typeof resData === 'string' ? resData : 'Update failed');
            }

            updateUser(resData.username);
            setSuccess('Profile updated successfully');
            setFormData(prev => ({ ...prev, password: '' })); // Clear password field
        } catch (err) {
            setError(err.message);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading) return null;

    return (
        <div className="profile-overlay" onClick={onClose}>
            <div className="profile-modal" onClick={e => e.stopPropagation()}>
                <div className="profile-header">
                    <h2>User Profile</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="profile-form">
                    <div className="profile-pic-section">
                        <div className="profile-pic-preview">
                            {profilePicPreview ? (
                                <img src={profilePicPreview} alt="Profile" />
                            ) : (
                                <div className="profile-pic-placeholder">
                                    {formData.username.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <label className="upload-btn">
                            Change Photo
                            <input type="file" accept="image/*" onChange={handleFileChange} hidden />
                        </label>
                    </div>

                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            readOnly
                            className="readonly-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            readOnly
                            className="readonly-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="John Doe"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Phone</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+1 234 567 8900"
                            />
                        </div>
                        <div className="form-group">
                            <label>Location</label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="City, Country"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Professional Bio</label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            placeholder="Brief summary about yourself..."
                            rows="3"
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label>New Password (leave blank to keep current)</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="********"
                        />
                    </div>

                    {error && <div className="error-msg">{error}</div>}
                    {success && <div className="success-msg">{success}</div>}

                    <button type="submit" className="save-btn">Save Changes</button>
                </form>

                <button onClick={handleLogout} className="logout-btn-profile">
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Profile;
