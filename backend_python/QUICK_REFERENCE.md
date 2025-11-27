# Quick Reference Guide - Python Backend

## 🚀 Quick Start Commands

### First Time Setup
```bash
cd backend_python
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Using Startup Script
```bash
cd backend_python
start.bat          # Windows
./start.sh         # Unix/Linux
```

### Manual Start
```bash
cd backend_python
venv\Scripts\activate
python app.py
```

## 📡 API Endpoints Quick Reference

### Base URL
```
http://localhost:5000
```

### Authentication Endpoints

#### 1. Signup
```bash
POST /api/user/signup
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepass123"
}

Response: {"user": "1234567890"}
```

#### 2. Signin
```bash
POST /api/user/signin
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}

Response: {
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "john_doe"
}
```

#### 3. Get Profile
```bash
GET /api/user/profile
Headers: auth-token: YOUR_JWT_TOKEN

Response: {
  "_id": "1234567890",
  "username": "john_doe",
  "email": "john@example.com",
  "createdAt": "2024-01-01T00:00:00",
  ...
}
```

#### 4. Update Profile
```bash
PUT /api/user/profile
Headers: auth-token: YOUR_JWT_TOKEN
Content-Type: multipart/form-data

Form Data:
- fullName: "John Doe"
- phone: "+1234567890"
- location: "New York"
- bio: "Software Developer"
- password: "newpassword" (optional)
- profilePicture: [file] (optional)

Response: {updated user object}
```

### Resume Endpoints

#### 5. Save Resume
```bash
POST /api/resume/save
Headers: 
  auth-token: YOUR_JWT_TOKEN
  Content-Type: application/json

{
  "resumeData": {
    "name": "John Doe",
    "email": "john@example.com",
    "experience": [...],
    "education": [...]
  }
}

Response: {
  "message": "Resume saved successfully",
  "savedAt": "2024-01-01T00:00:00"
}
```

#### 6. Get Resume
```bash
GET /api/resume/get
Headers: auth-token: YOUR_JWT_TOKEN

Response: {
  "resumeData": {...},
  "resumeUpdatedAt": "2024-01-01T00:00:00"
}
```

### File Upload Endpoint

#### 7. Upload Resume for Analysis
```bash
POST /api/upload
Content-Type: multipart/form-data

Form Data:
- resume: [PDF or DOCX file]

Response: {
  "score": 75,
  "skills": ["Python", "JavaScript", ...],
  "word_count": 500,
  "recommendations": [...]
}
```

## 🔑 Authentication Flow

```
1. User signs up → Receives user ID
2. User signs in → Receives JWT token
3. Include token in header for protected routes:
   Header: auth-token: YOUR_JWT_TOKEN
```

## 📁 Project Structure

```
backend_python/
├── app.py                    # Main Flask app
├── .env                      # Environment variables
├── requirements.txt          # Dependencies
│
├── models/
│   └── User.py              # Database model
│
├── routes/
│   ├── auth.py              # Auth endpoints
│   └── resume.py            # Resume endpoints
│
├── middleware/
│   ├── auth.py              # JWT verification
│   └── upload.py            # File upload utils
│
├── data/                    # Database (auto-created)
│   └── users.json
│
└── uploads/                 # Uploaded files (auto-created)
```

## 🛠️ Common Commands

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Activate Virtual Environment
```bash
# Windows
venv\Scripts\activate

# Unix/Linux
source venv/bin/activate
```

### Deactivate Virtual Environment
```bash
deactivate
```

### Run Server
```bash
python app.py
```

### Check Python Version
```bash
python --version
```

### Install Single Package
```bash
pip install flask
```

### Update Requirements
```bash
pip freeze > requirements.txt
```

## 🧪 Testing with cURL

### Test Signup
```bash
curl -X POST http://localhost:5000/api/user/signup \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"test\",\"email\":\"test@test.com\",\"password\":\"test123\"}"
```

### Test Signin
```bash
curl -X POST http://localhost:5000/api/user/signin \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@test.com\",\"password\":\"test123\"}"
```

### Test Get Profile
```bash
curl -X GET http://localhost:5000/api/user/profile \
  -H "auth-token: YOUR_TOKEN_HERE"
```

### Test Save Resume
```bash
curl -X POST http://localhost:5000/api/resume/save \
  -H "Content-Type: application/json" \
  -H "auth-token: YOUR_TOKEN_HERE" \
  -d "{\"resumeData\":{\"name\":\"John Doe\"}}"
```

### Test File Upload
```bash
curl -X POST http://localhost:5000/api/upload \
  -F "resume=@/path/to/resume.pdf"
```

## 🐛 Troubleshooting

### Port Already in Use
```python
# In app.py, change:
app.run(host='0.0.0.0', port=5001, debug=True)
```

### Module Not Found
```bash
# Activate venv and reinstall
venv\Scripts\activate
pip install -r requirements.txt
```

### Database Errors
```bash
# Delete and recreate database
rm -rf data/
# Restart server (will auto-create)
```

### CORS Errors
```python
# In app.py, specify origins:
CORS(app, origins=["http://localhost:3000"])
```

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| Flask | 3.0.0 | Web framework |
| flask-cors | 4.0.0 | CORS support |
| PyJWT | 2.8.0 | JWT tokens |
| bcrypt | 4.1.2 | Password hashing |
| tinydb | 4.8.0 | Database |
| python-dotenv | 1.0.0 | Environment vars |
| Werkzeug | 3.0.1 | WSGI utilities |

## 🔐 Environment Variables

```env
TOKEN_SECRET=supersecretkey
```

## 📊 Response Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Server Error |

## 💡 Tips

1. **Always activate virtual environment** before running commands
2. **Use the startup scripts** for convenience
3. **Check logs** in terminal for debugging
4. **Test endpoints** with Postman or cURL
5. **Keep .env file secure** and never commit it
6. **Use debug=False** in production

## 🔗 Useful Links

- Flask Documentation: https://flask.palletsprojects.com/
- TinyDB Documentation: https://tinydb.readthedocs.io/
- PyJWT Documentation: https://pyjwt.readthedocs.io/
- Bcrypt Documentation: https://github.com/pyca/bcrypt/

## 📞 Quick Help

### Server won't start?
1. Check if Python is installed: `python --version`
2. Check if in correct directory: `dir` (should see app.py)
3. Activate virtual environment: `venv\Scripts\activate`
4. Install dependencies: `pip install -r requirements.txt`

### Authentication not working?
1. Check if token is included in header: `auth-token: YOUR_TOKEN`
2. Verify token is valid (not expired)
3. Check TOKEN_SECRET in .env matches

### Database errors?
1. Check if data directory exists
2. Verify write permissions
3. Try deleting data folder and restarting

---

**Need more help?** Check the full documentation in README.md or MIGRATION_GUIDE.md
