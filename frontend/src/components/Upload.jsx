import React, { useState } from 'react';
import axios from 'axios';

const Upload = ({ onAnalysisComplete }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setError(null);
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
            const response = await axios.post('http://localhost:5000/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            onAnalysisComplete(response.data);
        } catch (err) {
            console.error("Upload error:", err);
            setError(err.response?.data?.error || "An error occurred during upload.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-container">
            <h2>Upload Resume</h2>
            <div className="file-input-wrapper">
                <input type="file" accept=".pdf,.docx" onChange={handleFileChange} />
            </div>
            {error && <p className="error-message">{error}</p>}
            <button onClick={handleUpload} disabled={loading || !file}>
                {loading ? "Analyzing..." : "Analyze Resume"}
            </button>
        </div>
    );
};

export default Upload;
