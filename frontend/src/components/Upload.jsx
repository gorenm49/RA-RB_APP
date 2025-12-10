import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Upload = ({ onAnalysisComplete }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const { user, token } = useContext(AuthContext);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
            setError(null);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a file first.");
            return;
        }

        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('resume', file);

        try {
            // 1. Upload and Analyze
            const response = await axios.post('http://localhost:5000/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const analysisResult = response.data;
            onAnalysisComplete(analysisResult);

            // 2. Save to History (if logged in)
            if (user && token) {
                try {
                    await axios.post('http://localhost:5000/api/resume/history', {
                        analysisResult: analysisResult,
                        fileName: file.name
                    }, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    console.log("History saved successfully");
                } catch (historyErr) {
                    console.error("Failed to save history:", historyErr);
                    // Don't block the user if history save fails, just log it
                }
            }

        } catch (err) {
            console.error("Upload error:", err);
            setError(err.response?.data?.error || "An error occurred during upload.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-container glass-card">
            <h2>Upload Your Resume</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>
                Get a detailed analysis and actionable feedback in seconds.
            </p>

            <div
                className={`file-input-wrapper ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload').click()}
            >
                <input
                    id="file-upload"
                    type="file"
                    accept=".pdf,.docx"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />
                <div style={{ pointerEvents: 'none' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                    {file ? (
                        <div>
                            <p style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{file.name}</p>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>Click to change file</p>
                        </div>
                    ) : (
                        <div>
                            <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Click or Drag & Drop to Upload</p>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>Supports PDF and DOCX</p>
                        </div>
                    )}
                </div>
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
                onClick={handleUpload}
                disabled={loading || !file}
                style={{ width: '100%' }}
            >
                {loading ? (
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <span className="spinner"></span> Analyzing...
                    </span>
                ) : "Analyze Resume"}
            </button>
        </div>
    );
};

export default Upload;
