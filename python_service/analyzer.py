import sys
import json
import os
import re
import spacy
from pdfminer.high_level import extract_text
import docx

# Load SpaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    # Fallback if model is not found (should be installed via requirements)
    print(json.dumps({"error": "Model not found. Please run 'python -m spacy download en_core_web_sm'"}))
    sys.exit(1)

def extract_text_from_pdf(pdf_path):
    try:
        return extract_text(pdf_path)
    except Exception as e:
        raise Exception(f"Error reading PDF: {str(e)}")

def extract_text_from_docx(docx_path):
    try:
        doc = docx.Document(docx_path)
        return "\n".join([para.text for para in doc.paragraphs])
    except Exception as e:
        raise Exception(f"Error reading DOCX: {str(e)}")

def analyze_resume(text):
    doc = nlp(text)
    text_lower = text.lower()
    
    # --- 1. Expanded Skill Database ---
    skill_categories = {
        "Languages": {"python", "java", "javascript", "typescript", "c++", "c#", "ruby", "php", "swift", "kotlin", "go", "rust", "sql", "html", "css", "bash", "shell"},
        "Frontend": {"react", "angular", "vue", "next.js", "redux", "tailwind", "bootstrap", "jquery", "webpack", "babel"},
        "Backend": {"node.js", "express", "django", "flask", "fastapi", "spring boot", "laravel", "rails", "graphql", "rest api"},
        "Database": {"postgresql", "mysql", "mongodb", "redis", "oracle", "sqlite", "cassandra", "dynamodb"},
        "DevOps & Cloud": {"aws", "azure", "gcp", "docker", "kubernetes", "jenkins", "gitlab ci", "github actions", "terraform", "ansible", "linux"},
        "Tools & Methods": {"git", "jira", "agile", "scrum", "kanban", "figma", "postman", "swagger"},
        "Soft Skills": {"leadership", "communication", "teamwork", "problem solving", "time management", "critical thinking", "adaptability"}
    }
    
    found_skills = {}
    total_skills_count = 0
    
    for category, skills in skill_categories.items():
        found_in_category = []
        for skill in skills:
            # Simple word boundary check to avoid partial matches (e.g., "go" in "good")
            if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
                found_in_category.append(skill.title())
        if found_in_category:
            found_skills[category] = found_in_category
            total_skills_count += len(found_in_category)

    # --- 2. Section Detection ---
    # Common section headers
    sections_to_check = {
        "Summary/Objective": ["summary", "objective", "profile", "about me"],
        "Experience": ["experience", "employment", "work history", "professional background"],
        "Education": ["education", "academic", "qualifications", "degrees"],
        "Skills": ["skills", "technologies", "competencies", "technical stack"],
        "Projects": ["projects", "portfolio", "key projects"]
    }
    
    found_sections = []
    missing_sections = []
    
    for section_name, keywords in sections_to_check.items():
        found = False
        for keyword in keywords:
            if re.search(r'\b' + re.escape(keyword) + r'\b', text_lower):
                found = True
                break
        if found:
            found_sections.append(section_name)
        else:
            missing_sections.append(section_name)

    # --- 3. Contact Info Detection ---
    contact_info = {
        "email": re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text),
        "phone": re.search(r'(\+\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}', text),
        "linkedin": re.search(r'linkedin\.com/in/[\w-]+', text_lower),
        "github": re.search(r'github\.com/[\w-]+', text_lower)
    }
    
    # --- 4. Scoring Algorithm ---
    score = 0
    max_score = 100
    
    # Content Length (15 pts)
    word_count = len(doc)
    if 400 <= word_count <= 1200:
        score += 15
    elif 200 <= word_count < 400:
        score += 8
    
    # Skills (25 pts)
    if total_skills_count >= 10:
        score += 25
    elif total_skills_count >= 5:
        score += 15
    elif total_skills_count > 0:
        score += 5
        
    # Sections (30 pts)
    # 5 sections * 6 pts each
    score += len(found_sections) * 6
    
    # Contact Info (10 pts)
    if contact_info["email"]: score += 4
    if contact_info["phone"]: score += 3
    if contact_info["linkedin"]: score += 3
    
    # Formatting/Keywords (20 pts)
    # Simple proxy: use of action verbs
    action_verbs = ["developed", "created", "managed", "led", "designed", "implemented", "optimized", "achieved", "improved", "collaborated"]
    verb_count = sum(1 for verb in action_verbs if verb in text_lower)
    if verb_count >= 5:
        score += 20
    elif verb_count >= 2:
        score += 10

    # Cap score
    score = min(100, score)
    score = max(10, score) # Minimum score
    
    # --- 5. Recommendations ---
    recommendations = []
    
    # Critical Issues
    if not contact_info["email"]:
        recommendations.append("CRITICAL: Your resume is missing an email address.")
    if not contact_info["phone"]:
        recommendations.append("CRITICAL: Your resume is missing a phone number.")
        
    # Section Issues
    for missing in missing_sections:
        recommendations.append(f"Add a '{missing}' section to structure your resume better.")
        
    # Content Issues
    if word_count < 400:
        recommendations.append(f"Your resume is too short ({word_count} words). Aim for 400-1000 words to fully describe your experience.")
    elif word_count > 1500:
        recommendations.append(f"Your resume is quite long ({word_count} words). Try to condense it to keep it concise.")
        
    # Skill Issues
    if total_skills_count < 5:
        recommendations.append("Your skills section seems sparse. Add more relevant technical and soft skills.")
    if "Soft Skills" not in found_skills:
        recommendations.append("Don't forget to include soft skills like 'Communication' or 'Leadership'.")
        
    # Formatting Issues
    if verb_count < 3:
        recommendations.append("Use more strong action verbs (e.g., 'Developed', 'Managed') to describe your achievements.")

    if not recommendations:
        recommendations.append("Excellent work! Your resume is well-optimized.")

    return {
        "score": score,
        "skills": found_skills, # Now a dictionary of categories
        "total_skills": total_skills_count,
        "word_count": word_count,
        "found_sections": found_sections,
        "missing_sections": missing_sections,
        "contact_info_present": {k: bool(v) for k, v in contact_info.items()},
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
