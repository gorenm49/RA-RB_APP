import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ activeTab, onTabChange }) => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <h3>Resume Analyzer</h3>
            </div>

            <nav className="sidebar-nav">
                <button
                    className={`sidebar-tab ${activeTab === 'analyze' ? 'active' : ''}`}
                    onClick={() => onTabChange('analyze')}
                >
                    <span className="tab-icon">📄</span>
                    <span className="tab-label">Analyze Resume</span>
                </button>

                <button
                    className={`sidebar-tab ${activeTab === 'builder' ? 'active' : ''}`}
                    onClick={() => onTabChange('builder')}
                >
                    <span className="tab-icon">✏️</span>
                    <span className="tab-label">Resume Builder</span>
                </button>

                <button
                    className={`sidebar-tab ${activeTab === 'history' ? 'active' : ''}`}
                    onClick={() => onTabChange('history')}
                >
                    <span className="tab-icon">📊</span>
                    <span className="tab-label">History</span>
                </button>

                <button
                    className={`sidebar-tab ${activeTab === 'my-resume' ? 'active' : ''}`}
                    onClick={() => onTabChange('my-resume')}
                >
                    <span className="tab-icon">👤</span>
                    <span className="tab-label">My Resume</span>
                </button>

                <button
                    className={`sidebar-tab ${activeTab === 'job-description' ? 'active' : ''}`}
                    onClick={() => onTabChange('job-description')}
                >
                    <span className="tab-icon">💼</span>
                    <span className="tab-label">Job Description Keywords Finder</span>
                </button>
            </nav>

            <div className="sidebar-footer">
                <button className="logout-btn" onClick={handleLogout}>
                    <span className="tab-icon">🚪</span>
                    <span className="tab-label">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
