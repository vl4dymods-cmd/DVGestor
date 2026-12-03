@echo off
setlocal

title D y V Gestor
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo No se encontro Node.js instalado.
  echo Instala Node.js y vuelve a ejecutar este archivo.
  echo.
  pause
  exit /b 1
)

echo Iniciando D y V Gestor...
start "" "http://localhost:8000"
node serve-local.js

if errorlevel 1 (
  echo.
  echo La aplicacion no pudo iniciarse.
  pause
)
