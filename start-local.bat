@echo off
echo ====================================
echo Starting Billing-Pharmacy Services Locally
echo ====================================
echo.

echo [1/5] Setting up MongoDB in Docker...
docker network create integration-network 2>nul
docker-compose -f docker-compose.db-only.yml up -d

echo.
echo [2/5] Waiting for MongoDB to be ready (10 seconds)...
timeout /t 10 /nobreak >nul

echo.
echo [3/5] Installing dependencies...
cd billing-service
call npm install
cd ..\pharmacy-service
call npm install
cd ..\login-service
call npm install
cd ..\prescription-service
call npm install
cd ..

echo.
echo [4/5] Starting services in separate terminals...
echo.

REM Billing Service
start "Billing Service" cmd /k "cd billing-service && set PORT=4001 && set DATABASE_URL=mongodb://admin:admin123@localhost:27018/billing_db?authSource=admin && set HIS_GRAPHQL_URL=http://localhost:4000/graphql && npm run dev"

REM Pharmacy Service
start "Pharmacy Service" cmd /k "cd pharmacy-service && set PORT=4002 && set DATABASE_URL=mongodb://admin:admin123@localhost:27018/pharmacy_db?authSource=admin && npm run dev"

REM Login Service
start "Login Service" cmd /k "cd login-service && set PORT=4003 && set DATABASE_URL=mongodb://admin:admin123@localhost:27018/auth_db?authSource=admin && set JWT_SECRET=hospital-management-system-jwt-secret-key-2026 && set JWT_EXPIRES_IN=24h && npm run dev"

REM Prescription Service
start "Prescription Service" cmd /k "cd prescription-service && set PORT=4004 && set DATABASE_URL=mongodb://admin:admin123@localhost:27018/prescription_db?authSource=admin && set PHARMACY_SERVICE_URL=http://localhost:4002/graphql && npm run dev"

echo.
echo [5/5] All services starting...
echo.
echo ====================================
echo Services are starting in separate windows:
echo   - Billing Service:      http://localhost:4001/graphql
echo   - Pharmacy Service:     http://localhost:4002/graphql
echo   - Login Service:        http://localhost:4003/graphql
echo   - Prescription Service: http://localhost:4004/graphql
echo   - MongoDB:              mongodb://localhost:27018
echo ====================================
echo.
echo Wait 30-60 seconds for all services to be ready.
echo Press any key to close this window...
pause >nul
