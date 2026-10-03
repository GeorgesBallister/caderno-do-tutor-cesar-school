@echo off
cd /d "%~dp0"
echo ===================================================
echo   LOGIN GOOGLE CLASSROOM - CESAR AUTOMATIZADO
echo ===================================================
echo Abrindo o navegador Chrome para autenticacao...
node scripts/login_runner.js
echo.
echo Processo finalizado!
pause
