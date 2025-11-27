import React from 'react';
import './History.css';

const History = () => {
    // Placeholder for history data - this can be connected to backend later
    const historyData = [
        {
            id: 1,
            fileName: 'john_doe_resume.pdf',
            date: '2025-11-20',
            score: 85,
            status: 'Completed'
        },
        {
            id: 2,
            fileName: 'jane_smith_cv.docx',
            date: '2025-11-18',
            score: 92,
            status: 'Completed'
        },
        {
            id: 3,
            fileName: 'resume_v2.pdf',
            date: '2025-11-15',
            score: 78,
            status: 'Completed'
        }
    ];

    const getScoreColor = (score) => {
        if (score >= 80) return '#2ed573';
        if (score >= 60) return '#ffa502';
        return '#ff4757';
    };

    return (
        <div className="history-container">
            <div className="history-header">
                <h2>Analysis History</h2>
                <p className="history-subtitle">View your past resume analyses</p>
            </div>

            {historyData.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">📭</span>
                    <h3>No History Yet</h3>
                    <p>Your resume analysis history will appear here</p>
                </div>
            ) : (
                <div className="history-list">
                    {historyData.map((item) => (
                        <div key={item.id} className="history-item">
                            <div className="history-item-icon">📄</div>
                            <div className="history-item-details">
                                <h4 className="history-item-title">{item.fileName}</h4>
                                <p className="history-item-date">{new Date(item.date).toLocaleDateString()}</p>
                            </div>
                            <div className="history-item-score" style={{ color: getScoreColor(item.score) }}>
                                <span className="score-value">{item.score}</span>
                                <span className="score-label">Score</span>
                            </div>
                            <button className="view-btn">View Details</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default History;
