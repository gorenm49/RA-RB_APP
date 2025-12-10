import sys
import json
import re
import spacy

# Load SpaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print(json.dumps({"error": "Model not found. Please run 'python -m spacy download en_core_web_sm'"}))
    sys.exit(1)

def analyze_job_description(text):
    """Analyze job description and extract action verbs, hard/tech skills, and soft skills"""
    
    doc = nlp(text)
    text_lower = text.lower()
    
    # --- 1. Action Verbs Database ---
    action_verbs_db = {
        "develop", "create", "build", "design", "implement", "manage", "lead", "coordinate",
        "oversee", "execute", "deliver", "optimize", "analyze", "evaluate", "assess",
        "maintain", "support", "collaborate", "communicate", "present", "train", "mentor",
        "drive", "improve", "enhance", "establish", "define", "plan", "organize", "monitor",
        "review", "test", "debug", "deploy", "configure", "administer", "troubleshoot",
        "resolve", "integrate", "architect", "engineer", "program", "code", "script",
        "automate", "streamline", "facilitate", "conduct", "direct", "supervise", "delegate",
        "negotiate", "influence", "strategize", "innovate", "research", "investigate"
    }
    
    # --- 2. Hard/Technical Skills Database ---
    tech_skills_db = {
        # Programming Languages
        "python", "java", "javascript", "typescript", "c++", "c#", "ruby", "php", "swift",
        "kotlin", "go", "rust", "scala", "perl", "r", "matlab", "sql", "html", "css",
        "bash", "shell", "powershell",
        
        # Frameworks & Libraries
        "react", "angular", "vue", "node.js", "express", "django", "flask", "fastapi",
        "spring boot", "laravel", "rails", "asp.net", ".net", "jquery", "bootstrap",
        "tailwind", "next.js", "nuxt.js", "gatsby", "redux", "graphql", "rest api",
        
        # Databases
        "postgresql", "mysql", "mongodb", "redis", "oracle", "sqlite", "cassandra",
        "dynamodb", "elasticsearch", "mariadb", "neo4j", "couchdb",
        
        # DevOps & Cloud
        "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "jenkins",
        "gitlab ci", "github actions", "terraform", "ansible", "chef", "puppet",
        "circleci", "travis ci", "linux", "unix", "nginx", "apache",
        
        # Data Science & AI
        "machine learning", "deep learning", "tensorflow", "pytorch", "keras", "scikit-learn",
        "pandas", "numpy", "matplotlib", "seaborn", "jupyter", "nlp", "computer vision",
        "data analysis", "data visualization", "tableau", "power bi", "spark", "hadoop",
        
        # Tools & Methodologies
        "git", "github", "gitlab", "bitbucket", "jira", "confluence", "slack", "agile",
        "scrum", "kanban", "ci/cd", "tdd", "microservices", "api", "restful", "soap",
        "figma", "sketch", "adobe xd", "postman", "swagger", "oauth", "jwt",
        
        # Mobile & Other
        "ios", "android", "react native", "flutter", "xamarin", "unity", "unreal engine",
        "blockchain", "ethereum", "solidity", "web3"
    }
    
    # --- 3. Soft Skills Database ---
    soft_skills_db = {
        "leadership", "communication", "teamwork", "collaboration", "problem solving",
        "critical thinking", "analytical", "creativity", "innovation", "adaptability",
        "flexibility", "time management", "organization", "attention to detail", "detail-oriented",
        "multitasking", "decision making", "conflict resolution", "negotiation", "interpersonal",
        "verbal communication", "written communication", "presentation", "public speaking",
        "emotional intelligence", "empathy", "customer service", "client relations",
        "project management", "stakeholder management", "self-motivated", "proactive",
        "initiative", "work ethic", "reliability", "accountability", "integrity",
        "strategic thinking", "business acumen", "mentoring", "coaching", "training"
    }
    
    # --- 4. Extract Action Verbs ---
    found_action_verbs = set()
    for token in doc:
        if token.pos_ == "VERB":
            lemma = token.lemma_.lower()
            if lemma in action_verbs_db:
                found_action_verbs.add(lemma.title())
    
    # Also check for action verbs in text directly
    for verb in action_verbs_db:
        if re.search(r'\b' + re.escape(verb) + r'\b', text_lower):
            found_action_verbs.add(verb.title())
    
    # --- 5. Extract Technical Skills ---
    found_tech_skills = set()
    for skill in tech_skills_db:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            found_tech_skills.add(skill.title())
    
    # --- 6. Extract Soft Skills ---
    found_soft_skills = set()
    for skill in soft_skills_db:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            found_soft_skills.add(skill.title())
    
    # --- 7. Build Result ---
    result = {
        "action_verbs": {
            "items": sorted(list(found_action_verbs)),
            "count": len(found_action_verbs)
        },
        "tech_skills": {
            "items": sorted(list(found_tech_skills)),
            "count": len(found_tech_skills)
        },
        "soft_skills": {
            "items": sorted(list(found_soft_skills)),
            "count": len(found_soft_skills)
        },
        "total_keywords": len(found_action_verbs) + len(found_tech_skills) + len(found_soft_skills)
    }
    
    return result

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No job description text provided"}))
        sys.exit(1)
    
    jd_text = sys.argv[1]
    
    if not jd_text or not jd_text.strip():
        print(json.dumps({"error": "Empty job description"}))
        sys.exit(1)
    
    try:
        analysis_result = analyze_job_description(jd_text)
        print(json.dumps(analysis_result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
