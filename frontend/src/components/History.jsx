import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './History.css';

const History = () => {
    const [historyData, setHistoryData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { token } = useContext(AuthContext);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/resume/history', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                setHistoryData(response.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching history:", err);
                setError("Failed to load history.");
                setLoading(false);
            }
        };

        if (token) {
            fetchHistory();
        } else {
            setLoading(false);
        }
    }, [token]);

    const getScoreColor = (score) => {
        if (score >= 80) return '#10b981'; // Green
        if (score >= 60) return '#f59e0b'; // Orange
        return '#ef4444'; // Red
    };

    if (loading) return <div className="loading-state">Loading history...</div>;

    return (
        <div className="history-container glass-card">
            <div className="history-header">
                <h2>Analysis History</h2>
                <p className="history-subtitle">View your past resume analyses</p>
            </div>

            {error && <div className="error-message">{error}</div>}

            {historyData.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📭</span>
                    <h3>No History Yet</h3>
                    <p>Upload a resume to see your analysis history here</p>
                </div>
            ) : (
                <div className="history-list">
                    {historyData.map((item) => (
                        <div key={item.id} className="history-item">
                            <div className="history-item-icon">📄</div>
                            <div className="history-item-details">
                                <h4 className="history-item-title">{item.fileName}</h4>
                                <p className="history-item-date">{new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString()}</p>
                            </div>
                            <div className="history-item-score" style={{ color: getScoreColor(item.score) }}>
                                <span className="score-value">{item.score}</span>
                                <span className="score-label">Score</span>
                            </div>
                            {/* Future: Add View Details functionality */}
                            {/* <button className="view-btn">View Details</button> */}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default History;
