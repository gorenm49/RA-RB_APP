#!/bin/bash
echo "Starting Python Backend Server..."
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python -m venv venv
    echo ""
fi

# Activate virtual environment
source venv/bin/activate

# Install/Update dependencies
echo "Installing dependencies..."
pip install -r requirements.txt
echo ""

# Load environment variables
if [ -f ".env" ]; then
    echo "Loading environment variables..."
else
    echo "Warning: .env file not found!"
fi

# Start the server
echo "Starting Flask server on http://localhost:5000"
echo ""
python app.py
