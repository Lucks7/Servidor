@echo off
chcp 65001 >nul
title Eclipse - Servidor
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  O Node.js nao esta instalado.
  echo  Baixe a versao LTS em https://nodejs.org e instale, depois rode este arquivo de novo.
  echo.
  start https://nodejs.org
  pause
  exit /b
)
start "" http://localhost:8080
node server.js
pause
