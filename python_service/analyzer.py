import sys
import json
import os
import spacy
from pdfminer.high_level import extract_text
import docx

# Load SpaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print(json.dumps({"error": "Model not found. Please run 'python -m spacy download en_core_web_sm'"}))
    sys.exit(1)

def extract_text_from_pdf(pdf_path):
    return extract_text(pdf_path)

def extract_text_from_docx(docx_path):
    doc = docx.Document(docx_path)
    return "\n".join([para.text for para in doc.paragraphs])

def analyze_resume(text):
    doc = nlp(text)
    
    # Predefined list of common skills (expand as needed)
    common_skills = {
        "python", "java", "javascript", "react", "node.js", "html", "css", "sql", "nosql",
        "aws", "azure", "docker", "kubernetes", "git", "agile", "scrum", "communication",
        "leadership", "problem solving", "teamwork", "project management", "data analysis",
        "machine learning", "deep learning", "nlp", "flask", "django", "fastapi", "c++", "c#",
        "ruby", "php", "swift", "kotlin", "flutter", "typescript", "angular", "vue.js"
    }
    
    found_skills = []
    text_lower = text.lower()
    
    # Check for skills in text
    for skill in common_skills:
        if skill in text_lower:
            found_skills.append(skill.title())
            
    # Calculate Score based on various factors
    score = 0
    
    # 1. Word Count (Target: 400-1000 words)
    word_count = len(doc)
    if 400 <= word_count <= 1000:
        score += 30
    elif word_count > 200:
        score += 15
        
    # 2. Skills Detected
    if len(found_skills) >= 5:
        score += 30
    elif len(found_skills) >= 3:
        score += 15
        
    # 3. Key Sections Detected
    sections = ["experience", "education", "skills", "projects", "summary", "objective"]
    found_sections = [sec for sec in sections if sec in text_lower]
    score += (len(found_sections) * 5) # Up to 30 points
    
    # Cap score at 100
    score = min(100, score)
    # Ensure minimum score of 20
    score = max(20, score)
    
    # Generate Recommendations
    recommendations = []
    if word_count < 400:
        recommendations.append("Your resume is a bit short. Consider adding more details about your experience.")
    if len(found_skills) < 5:
        recommendations.append("Try to include more relevant technical and soft skills.")
    if "experience" not in found_sections:
        recommendations.append("We couldn't find a clear 'Experience' section. Make sure to label it clearly.")
    if "education" not in found_sections:
        recommendations.append("We couldn't find a clear 'Education' section.")
    if not recommendations:
        recommendations.append("Great job! Your resume looks well-structured.")
        
    return {
        "score": score,
        "skills": found_skills,
        "word_count": word_count,
        "recommendations": recommendations
    }

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No file path provided"}))
        sys.exit(1)
        
    file_path = sys.argv[1]
    
    if not os.path.exists(file_path):
        print(json.dumps({"error": "File not found"}))
        sys.exit(1)
        
    try:
        if file_path.endswith('.pdf'):
            text = extract_text_from_pdf(file_path)
        elif file_path.endswith('.docx'):
            text = extract_text_from_docx(file_path)
        else:
            print(json.dumps({"error": "Unsupported file format"}))
            sys.exit(1)
            
        analysis_result = analyze_resume(text)
        print(json.dumps(analysis_result))
        
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
