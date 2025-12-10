import subprocess
import sys

# Test job description
sample_jd = """
We are looking for a Senior Software Engineer to join our team.

Responsibilities:
- Develop and maintain web applications using React and Node.js
- Design and implement RESTful APIs
- Collaborate with cross-functional teams
- Lead code reviews and mentor junior developers
- Optimize application performance
- Manage deployment pipelines using Docker and Kubernetes

Requirements:
- Strong proficiency in Python, JavaScript, and TypeScript
- Experience with AWS cloud services
- Knowledge of PostgreSQL and MongoDB
- Excellent communication and leadership skills
- Problem-solving abilities
- Experience with Agile methodologies
"""

# Call the analyzer
result = subprocess.run(
    [sys.executable, '../python_service/jd_analyzer.py', sample_jd],
    capture_output=True,
    text=True
)

print("Status Code:", result.returncode)
print("\nOutput:")
print(result.stdout)

if result.stderr:
    print("\nErrors:")
    print(result.stderr)
