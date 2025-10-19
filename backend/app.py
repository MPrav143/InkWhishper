import os
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from utils.file_processor import process_file
from utils.summarizer import generate_summary
from utils.flashcards import generate_flashcards
from utils.questions import generate_questions

app = Flask(__name__)

# Enhanced CORS configuration
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization", "Accept"]
    }
})

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['UPLOAD_FOLDER'] = 'temp/'
app.config['ALLOWED_EXTENSIONS'] = {'pdf', 'docx', 'txt'}

# Create upload directory if it doesn't exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Backend is running'})

@app.route('/api/upload', methods=['POST', 'OPTIONS'])
def upload_file():
    """Handle file upload and text extraction"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
        return response
        
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if file and allowed_file(file.filename):
            # Generate unique filename
            file_id = str(uuid.uuid4())
            filename = secure_filename(file.filename)
            file_extension = filename.rsplit('.', 1)[1].lower()
            unique_filename = f"{file_id}.{file_extension}"
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
            
            file.save(file_path)
            
            # Extract text from file
            text_content = process_file(file_path)
            
            if not text_content or len(text_content.strip()) < 50:
                return jsonify({'error': 'File content too short or could not be extracted'}), 400
            
            # Clean up uploaded file
            if os.path.exists(file_path):
                os.remove(file_path)
            
            return jsonify({
                'file_id': file_id,
                'filename': filename,
                'content': text_content,
                'message': 'File processed successfully'
            })
        
        return jsonify({'error': 'Invalid file type. Please upload PDF, DOCX, or TXT files.'}), 400
    
    except Exception as e:
        return jsonify({'error': f'Error processing file: {str(e)}'}), 500

@app.route('/api/summarize', methods=['POST', 'OPTIONS'])
def summarize_text():
    """Generate summary from text content"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
            
        text = data.get('text', '')
        
        if not text or len(text.strip()) < 50:
            return jsonify({'error': 'Text content too short for summarization'}), 400
        
        summary_result = generate_summary(text)
        return jsonify(summary_result)
    
    except Exception as e:
        return jsonify({'error': f'Error generating summary: {str(e)}'}), 500

@app.route('/api/flashcards', methods=['POST', 'OPTIONS'])
def create_flashcards():
    """Generate flashcards from text content"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
            
        text = data.get('text', '')
        
        if not text or len(text.strip()) < 50:
            return jsonify({'error': 'Text content too short for flashcard generation'}), 400
        
        flashcards = generate_flashcards(text)
        return jsonify({'flashcards': flashcards})
    
    except Exception as e:
        return jsonify({'error': f'Error generating flashcards: {str(e)}'}), 500

@app.route('/api/questions', methods=['POST', 'OPTIONS'])
def create_questions():
    """Generate practice questions from text content"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
            
        text = data.get('text', '')
        
        if not text or len(text.strip()) < 50:
            return jsonify({'error': 'Text content too short for question generation'}), 400
        
        questions = generate_questions(text)
        return jsonify({'questions': questions})
    
    except Exception as e:
        return jsonify({'error': f'Error generating questions: {str(e)}'}), 500

@app.route('/api/tts', methods=['POST', 'OPTIONS'])
def text_to_speech():
    """Convert text to speech (placeholder - implement with gTTS if needed)"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
            
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        # This would return a URL to the generated audio file
        # For now, returning a placeholder response
        return jsonify({
            'message': 'TTS functionality would be implemented here',
            'audio_url': None
        })
    
    except Exception as e:
        return jsonify({'error': f'Error generating speech: {str(e)}'}), 500

# Add a catch-all route for undefined endpoints
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    print("Starting AI Document Summarizer Backend...")
    print("Backend running on: http://localhost:5000")
    print("Health check: http://localhost:5000/api/health")
    app.run(debug=True, host='0.0.0.0', port=5000)