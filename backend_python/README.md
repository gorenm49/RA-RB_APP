# Backend Python - AI Resume Analyzer

This is the Python backend for the AI-Powered Resume Analyzer application.

## Features

- **User Authentication**: Signup and Signin with JWT tokens
- **User Profile Management**: View and update user profiles with profile picture upload
- **Resume Management**: Save and retrieve resume data
- **File Upload**: Resume file upload and analysis integration
- **Database**: TinyDB (file-based JSON database, Python equivalent of NeDB)

## Tech Stack

- **Flask**: Web framework
- **TinyDB**: Lightweight document-oriented database
- **JWT**: JSON Web Tokens for authentication
- **bcrypt**: Password hashing
- **Flask-CORS**: Cross-Origin Resource Sharing

## Installation

1. Create a virtual environment (recommended):
```bash
python -m venv venv
```

2. Activate the virtual environment:
- Windows:
```bash
venv\Scripts\activate
```
- macOS/Linux:
```bash
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

## Configuration

Create a `.env` file in the root directory with the following:
```
TOKEN_SECRET=your_secret_key_here
```

## Running the Server

```bash
python app.py
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/user/signup` - Register a new user
- `POST /api/user/signin` - Login user
- `GET /api/user/profile` - Get user profile (requires auth token)
- `PUT /api/user/profile` - Update user profile (requires auth token)

### Resume
- `POST /api/resume/save` - Save resume data (requires auth token)
- `GET /api/resume/get` - Get resume data (requires auth token)

### File Upload
- `POST /api/upload` - Upload and analyze resume file

## Project Structure

```
backend_python/
├── app.py                 # Main application file
├── models/
│   └── User.py           # User model
├── routes/
│   ├── auth.py           # Authentication routes
│   └── resume.py         # Resume routes
├── middleware/
│   ├── auth.py           # JWT verification middleware
│   └── upload.py         # File upload utilities
├── data/                 # Database files (auto-created)
├── uploads/              # Uploaded files (auto-created)
├── .env                  # Environment variables
└── requirements.txt      # Python dependencies
```

## Migration from JavaScript Backend

This Python backend is a complete replacement for the Node.js/Express backend with all features preserved:
- ✅ User authentication with JWT
- ✅ Password hashing with bcrypt
- ✅ Profile management with image upload
- ✅ Resume data storage and retrieval
- ✅ File upload and analysis
- ✅ File-based database (TinyDB instead of NeDB)
- ✅ CORS support
- ✅ Same API endpoints and response formats
