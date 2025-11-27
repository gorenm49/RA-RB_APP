from flask import Blueprint, request, jsonify
from models.User import User
import bcrypt
import jwt
import os
from datetime import datetime, timedelta
from middleware.auth import verify_token
from middleware.upload import save_uploaded_file

auth_bp = Blueprint('auth', __name__)

# REGISTER
@auth_bp.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        
        # Check if user already exists
        existing_user = User.find_one({'email': data.get('email')})
        if existing_user:
            return jsonify({'error': 'Email already exists'}), 400
        
        # Hash password
        password = data.get('password').encode('utf-8')
        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(password, salt).decode('utf-8')
        
        # Create new user
        user_data = {
            'username': data.get('username'),
            'email': data.get('email'),
            'password': hashed_password,
            'createdAt': datetime.now().isoformat()
        }
        
        saved_user = User.insert(user_data)
        
        return jsonify({'user': saved_user['_id']}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# LOGIN
@auth_bp.route('/signin', methods=['POST'])
def signin():
    try:
        data = request.get_json()
        
        # Check if email exists
        user = User.find_one({'email': data.get('email')})
        if not user:
            return jsonify({'error': 'Email is not found'}), 400
        
        # Verify password
        password = data.get('password').encode('utf-8')
        stored_password = user['password'].encode('utf-8')
        
        if not bcrypt.checkpw(password, stored_password):
            return jsonify({'error': 'Invalid password'}), 400
        
        # Create JWT token
        secret_key = os.getenv('TOKEN_SECRET', 'secretkey')
        token = jwt.encode(
            {
                '_id': user['_id'],
                'exp': datetime.utcnow() + timedelta(days=30)
            },
            secret_key,
            algorithm='HS256'
        )
        
        response = jsonify({
            'token': token,
            'username': user['username']
        })
        response.headers['auth-token'] = token
        
        return response, 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# GET USER PROFILE
@auth_bp.route('/profile', methods=['GET'])
@verify_token
def get_profile():
    try:
        user = User.find_one({'_id': request.user['_id']})
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Exclude password from response
        user_info = {k: v for k, v in user.items() if k != 'password'}
        
        return jsonify(user_info), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# UPDATE USER PROFILE
@auth_bp.route('/profile', methods=['PUT'])
@verify_token
def update_profile():
    try:
        updates = {}
        
        # Handle profile picture upload
        if 'profilePicture' in request.files:
            file = request.files['profilePicture']
            filepath = save_uploaded_file(file)
            if filepath:
                updates['profilePicture'] = filepath
        
        # Handle form data
        if request.form.get('fullName'):
            updates['fullName'] = request.form.get('fullName')
        if request.form.get('phone'):
            updates['phone'] = request.form.get('phone')
        if request.form.get('location'):
            updates['location'] = request.form.get('location')
        if request.form.get('bio'):
            updates['bio'] = request.form.get('bio')
        
        # Handle password update
        password = request.form.get('password')
        if password and password.strip():
            salt = bcrypt.gensalt()
            hashed_password = bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')
            updates['password'] = hashed_password
        
        if not updates:
            return jsonify({'error': 'No updates provided'}), 400
        
        # Update user
        User.update({'_id': request.user['_id']}, {'$set': updates})
        
        # Get updated user info
        updated_user = User.find_one({'_id': request.user['_id']})
        user_info = {k: v for k, v in updated_user.items() if k != 'password'}
        
        return jsonify(user_info), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400
