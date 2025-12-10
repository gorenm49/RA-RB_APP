import React, { useState } from 'react';
import axios from 'axios';

const JobDescriptionAnalyzer = () => {
    const [jobDescription, setJobDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [results, setResults] = useState(null);

    const handleAnalyze = async () => {
        if (!jobDescription.trim()) {
            setError("Please enter a job description first.");
            return;
        }

        setLoading(true);
        setError(null);
        setResults(null);

        try {
            const response = await axios.post('http://localhost:5000/api/analyze-jd', {
                jobDescription: jobDescription
            });

            setResults(response.data);
        } catch (err) {
            console.error("Analysis error:", err);
            setError(err.response?.data?.error || "An error occurred during analysis.");
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setJobDescription('');
        setResults(null);
        setError(null);
    };

    return (
        <div className="jd-analyzer-container">
            {!results ? (
                <div className="upload-container glass-card">
                    <h2>🔍 Job Description Keywords Finder</h2>
                    <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>
                        Paste a job description to extract key action verbs, technical skills, and soft skills.
                    </p>

                    <div style={{ marginBottom: '2rem' }}>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder="Paste the job description here..."
                            style={{
                                width: '100%',
                                minHeight: '300px',
                                padding: '1rem',
                                borderRadius: '0.5rem',
                                border: '2px solid var(--border-color)',
                                fontSize: '1rem',
                                fontFamily: 'inherit',
                                resize: 'vertical',
                                background: 'var(--card-bg)',
                                color: 'var(--text-color)'
                            }}
                        />
                    </div>

                    {error && (
                        <div className="error-message" style={{
                            background: '#fee2e2',
                            color: '#ef4444',
                            padding: '1rem',
                            borderRadius: '0.5rem',
                            marginBottom: '1.5rem'
                        }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <button
                        onClick={handleAnalyze}
                        disabled={loading || !jobDescription.trim()}
                        style={{ width: '100%' }}
                    >
                        {loading ? (
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                <span className="spinner"></span> Analyzing...
                            </span>
                        ) : "Analyze Job Description"}
                    </button>
                </div>
            ) : (
                <div className="results-container glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2>📊 Keywords Analysis Results</h2>
                        <button onClick={handleReset} className="secondary-btn">
                            Analyze Another
                        </button>
                    </div>

                    <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '1rem', color: 'white', textAlign: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Total Keywords Found</h3>
                        <div style={{ fontSize: '3rem', fontWeight: 'bold', marginTop: '0.5rem' }}>
                            {results.total_keywords}
                        </div>
                    </div>

                    {/* Action Verbs Section */}
                    <div className="results-section" style={{ marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                ⚡ Action Verbs
                            </h3>
                            <span style={{
                                background: 'var(--primary-color)',
                                color: 'white',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '1rem',
                                fontSize: '0.9rem',
                                fontWeight: 'bold'
                            }}>
                                {results.action_verbs.count}
                            </span>
                        </div>
                        {results.action_verbs.count > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {results.action_verbs.items.map((verb, index) => (
                                    <span key={index} style={{
                                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                        color: 'white',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '0.5rem',
                                        fontSize: '0.9rem',
                                        fontWeight: '500'
                                    }}>
                                        {verb}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-light)', fontStyle: 'italic' }}>No action verbs found</p>
                        )}
                    </div>

                    {/* Technical Skills Section */}
                    <div className="results-section" style={{ marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                💻 Hard/Technical Skills
                            </h3>
                            <span style={{
                                background: 'var(--primary-color)',
                                color: 'white',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '1rem',
                                fontSize: '0.9rem',
                                fontWeight: 'bold'
                            }}>
                                {results.tech_skills.count}
                            </span>
                        </div>
                        {results.tech_skills.count > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {results.tech_skills.items.map((skill, index) => (
                                    <span key={index} style={{
                                        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                                        color: 'white',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '0.5rem',
                                        fontSize: '0.9rem',
                                        fontWeight: '500'
                                    }}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-light)', fontStyle: 'italic' }}>No technical skills found</p>
                        )}
                    </div>

                    {/* Soft Skills Section */}
                    <div className="results-section">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                🤝 Soft Skills
                            </h3>
                            <span style={{
                                background: 'var(--primary-color)',
                                color: 'white',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '1rem',
                                fontSize: '0.9rem',
                                fontWeight: 'bold'
                            }}>
                                {results.soft_skills.count}
                            </span>
                        </div>
                        {results.soft_skills.count > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {results.soft_skills.items.map((skill, index) => (
                                    <span key={index} style={{
                                        background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                                        color: 'white',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '0.5rem',
                                        fontSize: '0.9rem',
                                        fontWeight: '500'
                                    }}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-light)', fontStyle: 'italic' }}>No soft skills found</p>
                        )}
                    </div>

                    <div style={{
                        marginTop: '2rem',
                        padding: '1rem',
                        background: 'rgba(99, 102, 241, 0.1)',
                        borderRadius: '0.5rem',
                        borderLeft: '4px solid var(--primary-color)'
                    }}>
                        <p style={{ margin: 0, color: 'var(--text-light)', fontSize: '0.9rem' }}>
                            💡 <strong>Tip:</strong> Use these keywords to optimize your resume and match the job requirements better.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobDescriptionAnalyzer;
