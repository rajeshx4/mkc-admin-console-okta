@echo off
echo ============================================
echo  POC-MKC - Starting All Apps
echo ============================================
echo.
echo Starting Backend on http://localhost:3000 ...
start "Backend" cmd /k "cd /d %~dp0backend && npm start"

echo Starting Login App on http://localhost:4200 ...
start "Login App" cmd /k "cd /d %~dp0login-app && npm start"

echo Starting Admin App on http://localhost:4300 ...
start "Admin App" cmd /k "cd /d %~dp0admin-app && npm start"

echo.
echo All apps started in separate terminal windows!
echo.
echo  Login App  : http://localhost:4200
echo  Admin App  : http://localhost:4300
echo  Backend    : http://localhost:3000
echo  Health     : http://localhost:3000/health
echo.
