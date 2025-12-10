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

# Save Analysis to History
@resume_bp.route('/history', methods=['POST'])
@verify_token
def save_history():
    try:
        data = request.get_json()
        analysis_result = data.get('analysisResult')
        file_name = data.get('fileName')
        
        if not analysis_result or not file_name:
            return jsonify({'error': 'Analysis result and file name are required'}), 400
            
        # Create history item
        history_item = {
            'id': str(int(datetime.now().timestamp() * 1000)),
            'fileName': file_name,
            'date': datetime.now().isoformat(),
            'score': analysis_result.get('score', 0),
            'analysis': analysis_result # Store full result for "View Details"
        }
        
        # Get current user to append to history
        user = User.find_one({'_id': request.user['_id']})
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        current_history = user.get('history', [])
        current_history.insert(0, history_item) # Add to beginning
        
        # Update user
        User.update(
            {'_id': request.user['_id']},
            {'$set': {'history': current_history}}
        )
        
        return jsonify({'message': 'History saved', 'item': history_item}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# Get Analysis History
@resume_bp.route('/history', methods=['GET'])
@verify_token
def get_history():
    try:
        user = User.find_one({'_id': request.user['_id']})
        if not user:
            return jsonify({'error': 'User not found'}), 404
            
        return jsonify(user.get('history', [])), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400
