# Migration Guide: JavaScript Backend to Python Backend

## Overview
This guide helps you migrate from the Node.js/Express backend to the Python/Flask backend.

## Feature Comparison

| Feature | JavaScript (Node.js) | Python (Flask) | Status |
|---------|---------------------|----------------|--------|
| Web Framework | Express.js | Flask | ✅ Migrated |
| Database | NeDB (file-based) | TinyDB (file-based) | ✅ Migrated |
| Authentication | JWT + bcryptjs | JWT + bcrypt | ✅ Migrated |
| Password Hashing | bcryptjs | bcrypt | ✅ Migrated |
| CORS | cors package | flask-cors | ✅ Migrated |
| File Upload | multer | Werkzeug | ✅ Migrated |
| Environment Variables | dotenv | python-dotenv | ✅ Migrated |
| Port | 5000 | 5000 | ✅ Same |

## API Endpoints - Unchanged

All API endpoints remain exactly the same:

### Authentication Endpoints
- `POST /api/user/signup` - Register new user
- `POST /api/user/signin` - Login user
- `GET /api/user/profile` - Get user profile (auth required)
- `PUT /api/user/profile` - Update user profile (auth required)

### Resume Endpoints
- `POST /api/resume/save` - Save resume data (auth required)
- `GET /api/resume/get` - Get resume data (auth required)

### Upload Endpoint
- `POST /api/upload` - Upload and analyze resume file

## Request/Response Format - Unchanged

All request and response formats remain identical to the JavaScript version.

### Example: Signup
**Request:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "user": "1234567890"
}
```

### Example: Signin
**Request:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "john_doe"
}
```

## Migration Steps

### 1. Stop the JavaScript Backend
```bash
# Stop the Node.js server if running
# Press Ctrl+C in the terminal where it's running
```

### 2. Install Python Backend Dependencies
```bash
cd backend_python
python -m venv venv
venv\Scripts\activate  # On Windows
pip install -r requirements.txt
```

### 3. Copy Environment Variables
The `.env` file has already been created with the same `TOKEN_SECRET` as the JavaScript backend.

### 4. Migrate Database (Optional)
If you have existing user data in the JavaScript backend:

The JavaScript backend uses NeDB which stores data in `backend/data/users.db`.
The Python backend uses TinyDB which stores data in `backend_python/data/users.json`.

**Note:** The data formats are different. If you need to migrate existing users, you'll need to:
1. Export users from NeDB
2. Transform the data format
3. Import into TinyDB

For a fresh start, the Python backend will create a new database automatically.

### 5. Start the Python Backend
```bash
cd backend_python
python app.py
```

Or use the convenience script:
```bash
cd backend_python
start.bat  # On Windows
```

### 6. Update Frontend Configuration (if needed)
The frontend should work without changes since:
- The API endpoints are the same
- The request/response formats are identical
- The server runs on the same port (5000)

## Key Differences (Internal Implementation)

### Database
- **JavaScript:** NeDB stores data in a binary format (`.db` file)
- **Python:** TinyDB stores data in JSON format (`.json` file)

### File Structure
```
JavaScript Backend:          Python Backend:
backend/                     backend_python/
├── server.js               ├── app.py
├── models/                 ├── models/
│   └── User.js            │   ├── __init__.py
├── routes/                │   └── User.py
│   ├── auth.js           ├── routes/
│   ├── resume.js         │   ├── __init__.py
│   └── verifyToken.js    │   ├── auth.py
├── middleware/            │   └── resume.py
│   ├── auth.js           ├── middleware/
│   └── upload.js         │   ├── __init__.py
├── package.json          │   ├── auth.py
└── .env                  │   └── upload.py
                          ├── requirements.txt
                          ├── .env
                          └── start.bat
```

### Middleware Pattern
- **JavaScript:** Uses `module.exports` and `require()`
- **Python:** Uses Flask Blueprints and decorators

### Token Verification
- **JavaScript:** Middleware function in routes
- **Python:** Decorator function (`@verify_token`)

## Testing the Migration

### 1. Test Authentication
```bash
# Signup
curl -X POST http://localhost:5000/api/user/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"test123"}'

# Signin
curl -X POST http://localhost:5000/api/user/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

### 2. Test Protected Routes
```bash
# Get Profile (replace TOKEN with actual token from signin)
curl -X GET http://localhost:5000/api/user/profile \
  -H "auth-token: YOUR_TOKEN_HERE"
```

### 3. Test Resume Operations
```bash
# Save Resume
curl -X POST http://localhost:5000/api/resume/save \
  -H "Content-Type: application/json" \
  -H "auth-token: YOUR_TOKEN_HERE" \
  -d '{"resumeData":{"name":"John Doe"}}'

# Get Resume
curl -X GET http://localhost:5000/api/resume/get \
  -H "auth-token: YOUR_TOKEN_HERE"
```

## Troubleshooting

### Port Already in Use
If port 5000 is already in use:
1. Stop the JavaScript backend
2. Or change the port in `app.py`: `app.run(host='0.0.0.0', port=5001, debug=True)`

### Module Import Errors
Make sure you're in the `backend_python` directory and the virtual environment is activated:
```bash
cd backend_python
venv\Scripts\activate
```

### Database Errors
The database file will be created automatically in `backend_python/data/users.json`. Make sure the application has write permissions.

## Rollback Plan

If you need to rollback to the JavaScript backend:
1. Stop the Python backend
2. Navigate to the JavaScript backend: `cd backend`
3. Start the Node.js server: `npm start`

## Benefits of Python Backend

1. **Consistency:** Backend and analyzer are both in Python
2. **Easier Maintenance:** Single language for backend services
3. **Better Integration:** Direct integration with Python ML/NLP libraries
4. **Type Safety:** Can add type hints for better code quality
5. **Ecosystem:** Access to Python's rich data science ecosystem

## Next Steps

After successful migration:
1. Test all features thoroughly
2. Update documentation
3. Consider removing the old JavaScript backend
4. Set up proper logging
5. Configure production settings (disable debug mode)
6. Set up proper error handling
7. Add rate limiting if needed
