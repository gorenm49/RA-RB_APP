import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './ResumeBuilder.css';
import './ResumeBuilderFix.css';

const MyResume = () => {
    const { user } = useContext(AuthContext);
    const [resumeData, setResumeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const fetchResume = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/resume/get', {
                    headers: {
                        'auth-token': user.token
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.resumeData) {
                        setResumeData(data.resumeData);
                    } else {
                        setError('No resume found. Please create one in the Resume Builder.');
                    }
                } else {
                    setError('Failed to fetch resume.');
                }
            } catch (err) {
                console.error('Error fetching resume:', err);
                setError('Error fetching resume.');
            } finally {
                setLoading(false);
            }
        };

        if (user && user.token) {
            fetchResume();
        }
    }, [user]);

    const downloadResume = async () => {
        setDownloading(true);

        try {
            const resumeElement = document.getElementById('resume-preview');

            // Capture the resume as canvas
            const canvas = await html2canvas(resumeElement, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            // Calculate PDF dimensions
            const imgWidth = 210; // A4 width in mm
            const pageHeight = 297; // A4 height in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            // Create PDF
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgData = canvas.toDataURL('image/png');

            // Add first page
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            heightLeft -= pageHeight;
            let heightUsed = pageHeight;
            const marginTop = 20; // 20mm top margin for subsequent pages

            // Add subsequent pages if content overflows
            while (heightLeft > 0) {
                position = -heightUsed + marginTop;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);

                // Mask the top margin area with a white rectangle to hide repeated content
                pdf.setFillColor(255, 255, 255);
                pdf.rect(0, 0, imgWidth, marginTop, 'F');

                const contentHeightOnPage = pageHeight - marginTop;
                heightUsed += contentHeightOnPage;
                heightLeft -= contentHeightOnPage;
            }
            let baseName = resumeData.personalInfo.fullName || 'Resume';
            baseName = baseName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
            const fileName = `${baseName}_Resume.pdf`;

            // Save as Blob with proper MIME type
            const pdfBlob = pdf.output('blob');
            const url = window.URL.createObjectURL(new Blob([pdfBlob], { type: 'application/pdf' }));

            // Create download link
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.setAttribute('type', 'application/pdf');

            // Trigger download
            document.body.appendChild(link);
            link.click();

            // Cleanup
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Error downloading resume:', err);
            alert('Failed to download resume. Please try again.');
        } finally {
            setDownloading(false);
        }
    };

    if (loading) return <div className="loading">Loading resume...</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (!resumeData) return <div className="no-resume">No resume data found.</div>;

    return (
        <div className="resume-builder">
            <div className="preview-section" style={{ width: '100%', borderLeft: 'none', padding: '2rem' }}>
                <div className="preview-header">
                    <h3>My Resume</h3>
                    <div className="preview-actions">
                        <button
                            onClick={downloadResume}
                            className="download-btn"
                            disabled={downloading}
                        >
                            {downloading ? '⏳ Generating...' : '📥 Download PDF'}
                        </button>
                    </div>
                </div>

                <div className="resume-preview" id="resume-preview" style={{
                    width: '100%',
                    background: 'white',
                    padding: '2rem',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                    borderRadius: '8px'
                }}>
                    {/* Personal Info */}
                    <div className="preview-header-section">
                        <h1 className="preview-name">{resumeData.personalInfo.fullName || 'Your Name'}</h1>
                        <div className="preview-contact">
                            {resumeData.personalInfo.email && <span>{resumeData.personalInfo.email}</span>}
                            {resumeData.personalInfo.phone && <span>•</span>}
                            {resumeData.personalInfo.phone && <span>{resumeData.personalInfo.phone}</span>}
                            {resumeData.personalInfo.location && <span>•</span>}
                            {resumeData.personalInfo.location && <span>{resumeData.personalInfo.location}</span>}
                        </div>
                        <div className="preview-links">
                            {resumeData.personalInfo.linkedin && (
                                <a href={resumeData.personalInfo.linkedin} target="_blank" rel="noopener noreferrer">
                                    LinkedIn
                                </a>
                            )}
                            {resumeData.personalInfo.portfolio && (
                                <a href={resumeData.personalInfo.portfolio} target="_blank" rel="noopener noreferrer">
                                    Portfolio
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Summary */}
                    {resumeData.summary && (
                        <div className="preview-section-block">
                            <h2 className="preview-section-title">PROFESSIONAL SUMMARY</h2>
                            <p>{resumeData.summary}</p>
                        </div>
                    )}

                    {/* Experience */}
                    {resumeData.experience && resumeData.experience.some(exp => exp.jobTitle || exp.company) && (
                        <div className="preview-section-block">
                            <h2 className="preview-section-title">WORK EXPERIENCE</h2>
                            {resumeData.experience.map(exp => (
                                (exp.jobTitle || exp.company) && (
                                    <div key={exp.id} className="preview-item">
                                        <div className="preview-item-header">
                                            <div>
                                                <strong>{exp.jobTitle}</strong>
                                                {exp.company && <span> - {exp.company}</span>}
                                            </div>
                                            <div className="preview-date">
                                                {exp.startDate && new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                                {exp.startDate && ' - '}
                                                {exp.current ? 'Present' : exp.endDate && new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                            </div>
                                        </div>
                                        {exp.location && <div className="preview-location">{exp.location}</div>}
                                        {exp.description && (
                                            <div className="preview-description">
                                                {exp.description.split('\n').map((line, i) => (
                                                    <p key={i}>{line}</p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )
                            ))}
                        </div>
                    )}

                    {/* Education */}
                    {resumeData.education && resumeData.education.some(edu => edu.degree || edu.institution) && (
                        <div className="preview-section-block">
                            <h2 className="preview-section-title">EDUCATION</h2>
                            {resumeData.education.map(edu => (
                                (edu.degree || edu.institution) && (
                                    <div key={edu.id} className="preview-item">
                                        <div className="preview-item-header">
                                            <div>
                                                <strong>{edu.degree}</strong>
                                                {edu.institution && <span> - {edu.institution}</span>}
                                            </div>
                                            <div className="preview-date">
                                                {edu.graduationDate && new Date(edu.graduationDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                            </div>
                                        </div>
                                        {edu.location && <div className="preview-location">{edu.location}</div>}
                                        {edu.gpa && <div>GPA: {edu.gpa}</div>}
                                    </div>
                                )
                            ))}
                        </div>
                    )}

                    {/* Skills */}
                    {resumeData.skills && resumeData.skills.length > 0 && (
                        <div className="preview-section-block">
                            <h2 className="preview-section-title">SKILLS</h2>
                            <div className="preview-skills">
                                {resumeData.skills.join(' • ')}
                            </div>
                        </div>
                    )}

                    {/* Projects */}
                    {resumeData.projects && resumeData.projects.some(proj => proj.name) && (
                        <div className="preview-section-block">
                            <h2 className="preview-section-title">PROJECTS</h2>
                            {resumeData.projects.map(proj => (
                                proj.name && (
                                    <div key={proj.id} className="preview-item">
                                        <div className="preview-item-header">
                                            <strong>{proj.name}</strong>
                                            {proj.link && (
                                                <a href={proj.link} target="_blank" rel="noopener noreferrer" className="preview-link">
                                                    View Project
                                                </a>
                                            )}
                                        </div>
                                        {proj.technologies && <div className="preview-tech">{proj.technologies}</div>}
                                        {proj.description && <p>{proj.description}</p>}
                                    </div>
                                )
                            ))}
                        </div>
                    )}

                    {/* Certifications */}
                    {resumeData.certifications && resumeData.certifications.length > 0 && (
                        <div className="preview-section-block">
                            <h2 className="preview-section-title">CERTIFICATIONS</h2>
                            <ul className="preview-list">
                                {resumeData.certifications.map((cert, index) => (
                                    <li key={index}>{cert}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyResume;
