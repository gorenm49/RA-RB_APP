@echo off
echo ========================================
echo Python Backend Installation Verification
echo ========================================
echo.

REM Check Python installation
echo [1/5] Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH
    echo Please install Python 3.8 or higher
    exit /b 1
) else (
    python --version
    echo [OK] Python is installed
)
echo.

REM Check if in correct directory
echo [2/5] Checking directory structure...
if not exist "app.py" (
    echo [ERROR] app.py not found. Please run this script from backend_python directory
    exit /b 1
) else (
    echo [OK] In correct directory
)
echo.

REM Create virtual environment if not exists
echo [3/5] Setting up virtual environment...
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to create virtual environment
        exit /b 1
    )
    echo [OK] Virtual environment created
) else (
    echo [OK] Virtual environment already exists
)
echo.

REM Activate virtual environment and install dependencies
echo [4/5] Installing dependencies...
call venv\Scripts\activate
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies
    exit /b 1
) else (
    echo [OK] Dependencies installed
)
echo.

REM Check environment file
echo [5/5] Checking configuration...
if not exist ".env" (
    echo [WARNING] .env file not found
    echo Creating default .env file...
    echo TOKEN_SECRET=supersecretkey > .env
    echo [OK] Created .env file
) else (
    echo [OK] .env file exists
)
echo.

echo ========================================
echo Installation Verification Complete!
echo ========================================
echo.
echo All checks passed! You can now start the server with:
echo   python app.py
echo.
echo Or use the start script:
echo   start.bat
echo.

pause
