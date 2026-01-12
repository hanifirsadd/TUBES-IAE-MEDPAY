@echo off
setlocal enabledelayedexpansion

echo ================================================
echo   Billing & Pharmacy System - Startup
echo   System B: MedPay Integration
echo ================================================
echo.

echo [1/5] Checking MongoDB container...
docker start medical_db >nul 2>&1
if !ERRORLEVEL! NEQ 0 (
    echo Warning: MongoDB container not found. Creating...
    docker run --name medical_db --platform linux/amd64 -e MONGO_INITDB_ROOT_USERNAME=mongo -e MONGO_INITDB_ROOT_PASSWORD=mongo123 -p 27017:27017 -d mongo:7.0 >nul 2>&1
)
echo ✅ MongoDB ready
echo.

echo [2/5] Starting Login Service (Port 4005)...
start "Login Service [4005]" cmd /k "cd /d %~dp0login-service && set PORT=4005 && node src/index.js"

echo [3/5] Starting Billing Service (Port 4001)...
start "Billing Service [4001]" cmd /k "cd /d %~dp0billing-service && node src/index.js"

echo [4/5] Starting Pharmacy Service (Port 4002)...
start "Pharmacy Service [4002]" cmd /k "cd /d %~dp0pharmacy-service && node src/index.js"

echo [5/5] Starting Prescription Service (Port 4004)...
start "Prescription Service [4004]" cmd /k "cd /d %~dp0prescription-service && node src/server.js"

echo.
echo Menunggu services siap (5 detik)...
timeout /t 5 /nobreak >nul

echo.
echo Starting Web Client (Port 3030)...
start "Web Client [3030]" cmd /k "cd /d %~dp0web-client && set PORT=3030 && node server.js"

echo.
echo ================================================
echo   Billing & Pharmacy System Running!
echo   Web Dashboard: http://localhost:3030
echo ================================================
echo.
echo Services:
echo   - Login:        http://localhost:4005/graphql
echo   - Billing:      http://localhost:4001/graphql
echo   - Pharmacy:     http://localhost:4002/graphql
echo   - Prescription: http://localhost:4004/graphql
echo.
pause
