@echo off
echo ============================================
echo  POC-MKC - Full Clean Install All Apps
echo ============================================

echo.
echo [1/3] Clean installing login-app...
cd /d "%~dp0login-app"
rmdir /s /q node_modules 2>nul
del /f /q package-lock.json 2>nul
call npm cache clean --force
call npm install --legacy-peer-deps
if %errorlevel% neq 0 ( echo ERROR: login-app install failed & pause & exit /b 1 )

echo.
echo [2/3] Clean installing admin-app...
cd /d "%~dp0admin-app"
rmdir /s /q node_modules 2>nul
del /f /q package-lock.json 2>nul
call npm cache clean --force
call npm install --legacy-peer-deps
if %errorlevel% neq 0 ( echo ERROR: admin-app install failed & pause & exit /b 1 )

echo.
echo [3/3] Clean installing backend...
cd /d "%~dp0backend"
rmdir /s /q node_modules 2>nul
del /f /q package-lock.json 2>nul
call npm cache clean --force
call npm install
if %errorlevel% neq 0 ( echo ERROR: backend install failed & pause & exit /b 1 )

echo.
echo ============================================
echo  ALL DEPENDENCIES INSTALLED SUCCESSFULLY!
echo ============================================
pause
