@echo off
setlocal
cd /d "%~dp0" || exit /b 1
"%SystemRoot%\System32\cscript.exe" //nologo "testes\atalho.js"
set "resultado=%errorlevel%"
if /i "%~1"=="--atalho" exit /b %resultado%
python -B testes\previas.py
if errorlevel 1 set "resultado=%errorlevel%"
if not "%~1"=="--auto" pause
exit /b %resultado%
