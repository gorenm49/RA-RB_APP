@echo off
echo Starting Python Backend Server...
echo.

REM Check if virtual environment exists
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

REM Activate virtual environment
call venv\Scripts\activate

REM Install/Update dependencies
echo Installing dependencies...
pip install -r requirements.txt
echo.

REM Load environment variables
if exist ".env" (
    echo Loading environment variables...
) else (
    echo Warning: .env file not found!
)

REM Start the server
echo Starting Flask server on http://localhost:5000
echo.
python app.py
