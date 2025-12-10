from flask import Flask, request, jsonify, send_from_directory
import sys
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import subprocess
import json
from datetime import datetime
import shutil
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routes
from routes.auth import auth_bp
from routes.resume import resume_bp

app = Flask(__name__)
CORS(app)

# Configuration
app.config['SECRET_KEY'] = os.getenv('TOKEN_SECRET', 'secretkey')
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api/user')
app.register_blueprint(resume_bp, url_prefix='/api/resume')

# Serve uploaded files
@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# File Upload and Analysis Route
@app.route('/api/upload', methods=['POST'])
def upload_file():
    if 'resume' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['resume']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file:
        # Secure the filename and save
        filename = secure_filename(f"{datetime.now().timestamp()}-{file.filename}")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        absolute_filepath = os.path.abspath(filepath)
        print(f"File uploaded: {absolute_filepath}")
        
        try:
            # Call Python analyzer script
            result = subprocess.run(
                [sys.executable, '../python_service/analyzer.py', absolute_filepath],
                capture_output=True,
                text=True,
                timeout=30
            )
            
            # Clean up uploaded file after processing
            try:
                os.remove(filepath)
            except Exception as e:
                print(f"Error deleting file: {e}")
            
            if result.returncode != 0:
                error_message = result.stderr if result.stderr else 'Analysis failed'
                return jsonify({'error': 'Analysis failed', 'details': error_message}), 500
            
            # Parse and return results
            try:
                analysis_results = json.loads(result.stdout)
                return jsonify(analysis_results), 200
            except json.JSONDecodeError as e:
                print(f"Error parsing JSON: {e}")
                return jsonify({'error': 'Invalid response from analyzer', 'raw': result.stdout}), 500
                
        except subprocess.TimeoutExpired:
            # Clean up file on timeout
            try:
                os.remove(filepath)
            except:
                pass
            return jsonify({'error': 'Analysis timeout'}), 500
        except Exception as e:
            # Clean up file on error
            try:
                os.remove(filepath)
            except:
                pass
            return jsonify({'error': str(e)}), 500

# Job Description Analysis Route
@app.route('/api/analyze-jd', methods=['POST'])
def analyze_job_description():
    try:
        data = request.get_json()
        jd_text = data.get('jobDescription', '')
        
        if not jd_text or not jd_text.strip():
            return jsonify({'error': 'Job description text is required'}), 400
        
        # Call Python analyzer script
        result = subprocess.run(
            [sys.executable, '../python_service/jd_analyzer.py', jd_text],
            capture_output=True,
            text=True,
            timeout=30
        )
        
        if result.returncode != 0:
            error_message = result.stderr if result.stderr else 'Analysis failed'
            return jsonify({'error': 'Analysis failed', 'details': error_message}), 500
        
        # Parse and return results
        try:
            analysis_results = json.loads(result.stdout)
            return jsonify(analysis_results), 200
        except json.JSONDecodeError as e:
            print(f"Error parsing JSON: {e}")
            return jsonify({'error': 'Invalid response from analyzer', 'raw': result.stdout}), 500
            
    except subprocess.TimeoutExpired:
        return jsonify({'error': 'Analysis timeout'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
