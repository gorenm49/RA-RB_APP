@echo off
echo ========================================
echo Backend Migration - Final Steps
echo ========================================
echo.
echo Step 1: Removing old JavaScript backend...
echo Please close any files from the 'backend' folder in your editor.
echo.
pause
echo.

rmdir /s /q "backend"
if %errorlevel% equ 0 (
    echo [SUCCESS] Old JavaScript backend removed!
) else (
    echo [WARNING] Could not remove backend folder. Please close all files and try manually.
    echo.
    pause
    exit /b 1
)

echo.
echo Step 2: Renaming Python backend folder...
move "backend_python" "backend"
if %errorlevel% equ 0 (
    echo [SUCCESS] Python backend is now the main backend!
) else (
    echo [ERROR] Failed to rename folder.
)

echo.
echo ========================================
echo Migration Complete!
echo ========================================
echo.
echo Your Python backend is now located at: backend/
echo The server is running on: http://localhost:5000
echo.
echo Next steps:
echo 1. Update any scripts that reference 'backend_python' to 'backend'
echo 2. Test your frontend with the new backend
echo.
pause
