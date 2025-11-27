from functools import wraps
from flask import request, jsonify
import jwt
import os

def verify_token(f):
    """Middleware to verify JWT token"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = request.headers.get('auth-token')
        
        if not token:
            return jsonify({'error': 'Access Denied'}), 401
        
        try:
            # Verify token
            secret_key = os.getenv('TOKEN_SECRET', 'secretkey')
            verified = jwt.decode(token, secret_key, algorithms=['HS256'])
            
            # Attach user info to request
            request.user = verified
            
            return f(*args, **kwargs)
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 400
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid Token'}), 400
    
    return decorated_function
