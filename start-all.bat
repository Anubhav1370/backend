@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul || (echo Node.js 22.13 or newer is required. & pause & exit /b 1)
where npm >nul 2>nul || (echo npm is required. & pause & exit /b 1)

echo [1/4] Installing backend dependencies...
call npm --prefix backend install || (pause & exit /b 1)

echo [2/4] Installing frontend dependencies...
call npm --prefix frontend install || (pause & exit /b 1)

echo [3/4] Preparing sample data...
call npm --prefix backend run seed || (pause & exit /b 1)

echo [4/4] Starting the API and web app...
start "Complaint Portal API" cmd /k "cd /d %~dp0backend && npm start"
timeout /t 3 /nobreak >nul
start "Complaint Portal Web" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo Frontend: http://localhost:3000
echo API:      http://localhost:5000/api/health
echo Admin:    admin@egrievance.test / Demo@123
echo User:     user1@egrievance.test / Demo@123
echo Close the two server windows to stop the project.
pause
