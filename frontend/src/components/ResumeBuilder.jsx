import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './ResumeBuilder.css';
import './ResumeBuilderFix.css';

const ResumeBuilder = () => {
    const { user } = useContext(AuthContext);
    const [resumeData, setResumeData] = useState({
        personalInfo: {
            fullName: '',
            email: '',
            phone: '',
            location: '',
            linkedin: '',
            portfolio: ''
        },
        summary: '',
        experience: [
            {
                id: 1,
                jobTitle: '',
                company: '',
                location: '',
                startDate: '',
                endDate: '',
                current: false,
                description: ''
            }
        ],
        education: [
            {
                id: 1,
                degree: '',
                institution: '',
                location: '',
                graduationDate: '',
                gpa: ''
            }
        ],
        skills: [],
        certifications: [],
        projects: [
            {
                id: 1,
                name: '',
                description: '',
                technologies: '',
                link: ''
            }
        ]
    });

    const [currentSkill, setCurrentSkill] = useState('');
    const [currentCertification, setCurrentCertification] = useState('');
    const [saving, setSaving] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');

    // Load saved resume data on component mount
    useEffect(() => {
        const loadResumeData = async () => {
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
                    }
                }
            } catch (err) {
                console.error('Error loading resume data:', err);
            }
        };

        if (user && user.token) {
            loadResumeData();
        }
    }, [user]);

    // Handle personal info changes
    const handlePersonalInfoChange = (field, value) => {
        setResumeData({
            ...resumeData,
            personalInfo: {
                ...resumeData.personalInfo,
                [field]: value
            }
        });
    };

    // Handle summary change
    const handleSummaryChange = (value) => {
        setResumeData({ ...resumeData, summary: value });
    };

    // Handle experience changes
    const handleExperienceChange = (id, field, value) => {
        setResumeData({
            ...resumeData,
            experience: resumeData.experience.map(exp =>
                exp.id === id ? { ...exp, [field]: value } : exp
            )
        });
    };

    const addExperience = () => {
        setResumeData({
            ...resumeData,
            experience: [
                ...resumeData.experience,
                {
                    id: Date.now(),
                    jobTitle: '',
                    company: '',
                    location: '',
                    startDate: '',
                    endDate: '',
                    current: false,
                    description: ''
                }
            ]
        });
    };

    const removeExperience = (id) => {
        setResumeData({
            ...resumeData,
            experience: resumeData.experience.filter(exp => exp.id !== id)
        });
    };

    // Handle education changes
    const handleEducationChange = (id, field, value) => {
        setResumeData({
            ...resumeData,
            education: resumeData.education.map(edu =>
                edu.id === id ? { ...edu, [field]: value } : edu
            )
        });
    };

    const addEducation = () => {
        setResumeData({
            ...resumeData,
            education: [
                ...resumeData.education,
                {
                    id: Date.now(),
                    degree: '',
                    institution: '',
                    location: '',
                    graduationDate: '',
                    gpa: ''
                }
            ]
        });
    };

    const removeEducation = (id) => {
        setResumeData({
            ...resumeData,
            education: resumeData.education.filter(edu => edu.id !== id)
        });
    };

    // Handle skills
    const addSkill = () => {
        if (currentSkill.trim()) {
            setResumeData({
                ...resumeData,
                skills: [...resumeData.skills, currentSkill.trim()]
            });
            setCurrentSkill('');
        }
    };

    const removeSkill = (index) => {
        setResumeData({
            ...resumeData,
            skills: resumeData.skills.filter((_, i) => i !== index)
        });
    };

    // Handle certifications
    const addCertification = () => {
        if (currentCertification.trim()) {
            setResumeData({
                ...resumeData,
                certifications: [...resumeData.certifications, currentCertification.trim()]
            });
            setCurrentCertification('');
        }
    };

    const removeCertification = (index) => {
        setResumeData({
            ...resumeData,
            certifications: resumeData.certifications.filter((_, i) => i !== index)
        });
    };

    // Handle projects
    const handleProjectChange = (id, field, value) => {
        setResumeData({
            ...resumeData,
            projects: resumeData.projects.map(proj =>
                proj.id === id ? { ...proj, [field]: value } : proj
            )
        });
    };

    const addProject = () => {
        setResumeData({
            ...resumeData,
            projects: [
                ...resumeData.projects,
                {
                    id: Date.now(),
                    name: '',
                    description: '',
                    technologies: '',
                    link: ''
                }
            ]
        });
    };

    const removeProject = (id) => {
        setResumeData({
            ...resumeData,
            projects: resumeData.projects.filter(proj => proj.id !== id)
        });
    };

    // Save resume data to backend
    const saveResume = async () => {
        setSaving(true);
        setSaveMessage('');

        try {
            const response = await fetch('http://localhost:5000/api/resume/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': user.token
                },
                body: JSON.stringify({ resumeData })
            });

            if (response.ok) {
                setSaveMessage('✓ Resume saved successfully!');
                setTimeout(() => setSaveMessage(''), 3000);
            } else {
                if (response.status === 401 || response.status === 404) {
                    setSaveMessage('✗ Session expired. Please login again.');
                } else {
                    setSaveMessage('✗ Failed to save resume');
                }
            }
        } catch (err) {
            console.error('Error saving resume:', err);
            setSaveMessage('✗ Error saving resume');
        } finally {
            setSaving(false);
        }
    };

    // Download resume as PDF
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

            // Generate sanitized filename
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

    return (
        <div className="resume-builder">
            {/* Editor Section */}
            <div className="editor-section">
                <div className="editor-header">
                    <h2>Resume Builder</h2>
                    <p className="ats-badge">✓ ATS-Friendly Format</p>
                </div>

                <div className="editor-content">
                    {/* Personal Information */}
                    <section className="editor-section-block">
                        <h3>Personal Information</h3>
                        <div className="form-grid">
                            <input
                                type="text"
                                placeholder="Full Name *"
                                value={resumeData.personalInfo.fullName}
                                onChange={(e) => handlePersonalInfoChange('fullName', e.target.value)}
                            />
                            <input
                                type="email"
                                placeholder="Email *"
                                value={resumeData.personalInfo.email}
                                onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                            />
                            <input
                                type="tel"
                                placeholder="Phone Number *"
                                value={resumeData.personalInfo.phone}
                                onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                            />
                            <input
                                type="text"
                                placeholder="Location (City, State)"
                                value={resumeData.personalInfo.location}
                                onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
                            />
                            <input
                                type="url"
                                placeholder="LinkedIn URL"
                                value={resumeData.personalInfo.linkedin}
                                onChange={(e) => handlePersonalInfoChange('linkedin', e.target.value)}
                            />
                            <input
                                type="url"
                                placeholder="Portfolio/Website"
                                value={resumeData.personalInfo.portfolio}
                                onChange={(e) => handlePersonalInfoChange('portfolio', e.target.value)}
                            />
                        </div>
                    </section>

                    {/* Professional Summary */}
                    <section className="editor-section-block">
                        <h3>Professional Summary</h3>
                        <textarea
                            placeholder="Write a brief professional summary (2-3 sentences)"
                            value={resumeData.summary}
                            onChange={(e) => handleSummaryChange(e.target.value)}
                            rows="4"
                        />
                    </section>

                    {/* Experience */}
                    <section className="editor-section-block">
                        <div className="section-header">
                            <h3>Work Experience</h3>
                            <button onClick={addExperience} className="add-btn">+ Add Experience</button>
                        </div>
                        {resumeData.experience.map((exp, index) => (
                            <div key={exp.id} className="experience-item">
                                <div className="item-header">
                                    <span className="item-number">Experience {index + 1}</span>
                                    {resumeData.experience.length > 1 && (
                                        <button onClick={() => removeExperience(exp.id)} className="remove-btn">Remove</button>
                                    )}
                                </div>
                                <div className="form-grid">
                                    <input
                                        type="text"
                                        placeholder="Job Title *"
                                        value={exp.jobTitle}
                                        onChange={(e) => handleExperienceChange(exp.id, 'jobTitle', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Company Name *"
                                        value={exp.company}
                                        onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Location"
                                        value={exp.location}
                                        onChange={(e) => handleExperienceChange(exp.id, 'location', e.target.value)}
                                    />
                                    <div className="date-group">
                                        <input
                                            type="month"
                                            placeholder="Start Date"
                                            value={exp.startDate}
                                            onChange={(e) => handleExperienceChange(exp.id, 'startDate', e.target.value)}
                                        />
                                        <input
                                            type="month"
                                            placeholder="End Date"
                                            value={exp.endDate}
                                            onChange={(e) => handleExperienceChange(exp.id, 'endDate', e.target.value)}
                                            disabled={exp.current}
                                        />
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={exp.current}
                                                onChange={(e) => handleExperienceChange(exp.id, 'current', e.target.checked)}
                                            />
                                            Current
                                        </label>
                                    </div>
                                </div>
                                <textarea
                                    placeholder="Describe your responsibilities and achievements (use bullet points)"
                                    value={exp.description}
                                    onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                                    rows="4"
                                />
                            </div>
                        ))}
                    </section>

                    {/* Education */}
                    <section className="editor-section-block">
                        <div className="section-header">
                            <h3>Education</h3>
                            <button onClick={addEducation} className="add-btn">+ Add Education</button>
                        </div>
                        {resumeData.education.map((edu, index) => (
                            <div key={edu.id} className="education-item">
                                <div className="item-header">
                                    <span className="item-number">Education {index + 1}</span>
                                    {resumeData.education.length > 1 && (
                                        <button onClick={() => removeEducation(edu.id)} className="remove-btn">Remove</button>
                                    )}
                                </div>
                                <div className="form-grid">
                                    <input
                                        type="text"
                                        placeholder="Degree *"
                                        value={edu.degree}
                                        onChange={(e) => handleEducationChange(edu.id, 'degree', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Institution *"
                                        value={edu.institution}
                                        onChange={(e) => handleEducationChange(edu.id, 'institution', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Location"
                                        value={edu.location}
                                        onChange={(e) => handleEducationChange(edu.id, 'location', e.target.value)}
                                    />
                                    <input
                                        type="month"
                                        placeholder="Graduation Date"
                                        value={edu.graduationDate}
                                        onChange={(e) => handleEducationChange(edu.id, 'graduationDate', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        placeholder="GPA (Optional)"
                                        value={edu.gpa}
                                        onChange={(e) => handleEducationChange(edu.id, 'gpa', e.target.value)}
                                    />
                                </div>
                            </div>
                        ))}
                    </section>

                    {/* Skills */}
                    <section className="editor-section-block">
                        <h3>Skills</h3>
                        <div className="skills-input-group">
                            <input
                                type="text"
                                placeholder="Add a skill (e.g., JavaScript, Project Management)"
                                value={currentSkill}
                                onChange={(e) => setCurrentSkill(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                            />
                            <button onClick={addSkill} className="add-btn">Add</button>
                        </div>
                        <div className="tags-container">
                            {resumeData.skills.map((skill, index) => (
                                <span key={index} className="tag">
                                    {skill}
                                    <button onClick={() => removeSkill(index)}>×</button>
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Projects */}
                    <section className="editor-section-block">
                        <div className="section-header">
                            <h3>Projects</h3>
                            <button onClick={addProject} className="add-btn">+ Add Project</button>
                        </div>
                        {resumeData.projects.map((proj, index) => (
                            <div key={proj.id} className="project-item">
                                <div className="item-header">
                                    <span className="item-number">Project {index + 1}</span>
                                    {resumeData.projects.length > 1 && (
                                        <button onClick={() => removeProject(proj.id)} className="remove-btn">Remove</button>
                                    )}
                                </div>
                                <div className="form-grid">
                                    <input
                                        type="text"
                                        placeholder="Project Name"
                                        value={proj.name}
                                        onChange={(e) => handleProjectChange(proj.id, 'name', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Technologies Used"
                                        value={proj.technologies}
                                        onChange={(e) => handleProjectChange(proj.id, 'technologies', e.target.value)}
                                    />
                                    <input
                                        type="url"
                                        placeholder="Project Link (Optional)"
                                        value={proj.link}
                                        onChange={(e) => handleProjectChange(proj.id, 'link', e.target.value)}
                                        className="full-width"
                                    />
                                </div>
                                <textarea
                                    placeholder="Project Description"
                                    value={proj.description}
                                    onChange={(e) => handleProjectChange(proj.id, 'description', e.target.value)}
                                    rows="3"
                                />
                            </div>
                        ))}
                    </section>

                    {/* Certifications */}
                    <section className="editor-section-block">
                        <h3>Certifications</h3>
                        <div className="skills-input-group">
                            <input
                                type="text"
                                placeholder="Add a certification"
                                value={currentCertification}
                                onChange={(e) => setCurrentCertification(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addCertification()}
                            />
                            <button onClick={addCertification} className="add-btn">Add</button>
                        </div>
                        <div className="tags-container">
                            {resumeData.certifications.map((cert, index) => (
                                <span key={index} className="tag">
                                    {cert}
                                    <button onClick={() => removeCertification(index)}>×</button>
                                </span>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* Preview Section */}
            <div className="preview-section">
                <div className="preview-header">
                    <h3>Live Preview</h3>
                    <div className="preview-actions">
                        <button
                            onClick={saveResume}
                            className="save-btn-header"
                            disabled={saving}
                        >
                            {saving ? '💾 Saving...' : '💾 Save Resume'}
                        </button>
                        <button
                            onClick={downloadResume}
                            className="download-btn"
                            disabled={downloading}
                        >
                            {downloading ? '⏳ Generating...' : '📥 Download PDF'}
                        </button>
                    </div>
                </div>
                {saveMessage && (
                    <div className={`save-message ${saveMessage.includes('✓') ? 'success' : 'error'}`}>
                        {saveMessage}
                    </div>
                )}
                <div className="resume-preview" id="resume-preview">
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
                    {resumeData.experience.some(exp => exp.jobTitle || exp.company) && (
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
                    {resumeData.education.some(edu => edu.degree || edu.institution) && (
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
                    {resumeData.skills.length > 0 && (
                        <div className="preview-section-block">
                            <h2 className="preview-section-title">SKILLS</h2>
                            <div className="preview-skills">
                                {resumeData.skills.join(' • ')}
                            </div>
                        </div>
                    )}

                    {/* Projects */}
                    {resumeData.projects.some(proj => proj.name) && (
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
                    {resumeData.certifications.length > 0 && (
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

export default ResumeBuilder;
