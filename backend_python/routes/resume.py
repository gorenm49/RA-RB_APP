from flask import Blueprint, request, jsonify
from models.User import User
from middleware.auth import verify_token
from datetime import datetime

resume_bp = Blueprint('resume', __name__)

# Save Resume Data
@resume_bp.route('/save', methods=['POST'])
@verify_token
def save_resume():
    try:
        data = request.get_json()
        resume_data = data.get('resumeData')
        
        if not resume_data:
            return jsonify({'error': 'Resume data is required'}), 400
        
        # Update user with resume data
        result = User.update(
            {'_id': request.user['_id']},
            {
                '$set': {
                    'resumeData': resume_data,
                    'resumeUpdatedAt': datetime.now().isoformat()
                }
            }
        )
        
        if not result:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({
            'message': 'Resume saved successfully',
            'savedAt': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# Get Resume Data
@resume_bp.route('/get', methods=['GET'])
@verify_token
def get_resume():
    try:
        user = User.find_one({'_id': request.user['_id']})
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({
            'resumeData': user.get('resumeData', None),
            'resumeUpdatedAt': user.get('resumeUpdatedAt', None)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400
