import React, { useContext, useState } from 'react';

import { AuthContext } from '../context/AuthContext';
import Profile from './Profile';
import './Header.css';

const Header = () => {
    const { user } = useContext(AuthContext);
    const [showProfile, setShowProfile] = useState(false);

    return (
        <header className="app-header">
            <div className="header-content">
                <h1>AI-Powered Resume Analyzer</h1>
                {user && (
                    <div className="user-nav">
                        <button
                            className="profile-trigger"
                            onClick={() => setShowProfile(true)}
                        >
                            <span className="user-icon">👤</span>
                            <span className="username">{user.username}</span>
                        </button>
                    </div>
                )}
            </div>
            {showProfile && <Profile onClose={() => setShowProfile(false)} />}
        </header>
    );
};

export default Header;
