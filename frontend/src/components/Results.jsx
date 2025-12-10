import React from 'react';

const Results = ({ data, onReset }) => {
    if (!data) return null;

    // Calculate score percentage for the gauge
    const scoreStyle = {
        '--score-percent': `${data.score}%`
    };

    return (
        <div className="results-container glass-card">
            <div className="results-header">
                <h2>Analysis Report</h2>
                <p>Here's how your resume stacks up</p>
            </div>

            <div className="dashboard-grid">
                {/* Left Column: Score & Stats */}
                <div className="score-card">
                    <h3>Resume Score</h3>
                    <div className="score-circle" style={scoreStyle}>
                        <span className="score-value">{data.score}</span>
                    </div>

                    <div className="stats-grid">
                        <div className="stat-item">
                            <span className="stat-label">Words</span>
                            <span className="stat-value">{data.word_count}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Skills</span>
                            <span className="stat-value">{data.total_skills}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Sections</span>
                            <span className="stat-value">{data.found_sections.length}</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Skills */}
                <div className="skills-section">
                    <h3>Identified Skills</h3>
                    {Object.keys(data.skills).length > 0 ? (
                        Object.entries(data.skills).map(([category, skills]) => (
                            <div key={category} className="skill-category">
                                <h4>{category}</h4>
                                <div className="skills-list">
                                    {skills.map((skill, index) => (
                                        <span key={index} className="skill-tag">{skill}</span>
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500">No specific skills detected. Try adding a Skills section.</p>
                    )}
                </div>
            </div>

            {/* Recommendations */}
            <div className="recommendations-section">
                <h3>Recommendations</h3>
                <div className="rec-list">
                    {data.recommendations && data.recommendations.map((rec, index) => (
                        <div key={index} className="rec-item">
                            <span className="rec-icon">
                                {rec.includes("CRITICAL") ? "🔴" : rec.includes("Excellent") ? "🟢" : "💡"}
                            </span>
                            <span className="rec-text">{rec}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button onClick={onReset} className="reset-btn">Analyze Another Resume</button>
            </div>
        </div>
    );
};

export default Results;
