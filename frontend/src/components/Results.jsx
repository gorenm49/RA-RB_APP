import React from 'react';

const Results = ({ data, onReset }) => {
    if (!data) return null;

    return (
        <div className="results-container">
            <h2>Analysis Results</h2>

            <div className="score-card">
                <h3>Resume Score</h3>
                <div className="score-circle">
                    <span>{data.score}/100</span>
                </div>
            </div>

            <div className="skills-section">
                <h3>Identified Skills</h3>
                <div className="skills-list">
                    {data.skills && data.skills.length > 0 ? (
                        data.skills.map((skill, index) => (
                            <span key={index} className="skill-tag">{skill}</span>
                        ))
                    ) : (
                        <p>No specific skills detected.</p>
                    )}
                </div>
            </div>

            <div className="stats-section">
                <h3>Statistics</h3>
                <p>Word Count: {data.word_count}</p>
            </div>

            <div className="recommendations-section">
                <h3>Recommendations</h3>
                <ul>
                    {data.recommendations && data.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                    ))}
                </ul>
            </div>

            <button onClick={onReset} className="reset-btn">Upload Another</button>
        </div>
    );
};

export default Results;
