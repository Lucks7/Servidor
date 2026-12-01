@echo off
chcp 65001 >nul
title Eclipse - Link fixo (ngrok)
cd /d "%~dp0"
echo.
echo  ================================================================
echo    ECLIPSE - Compartilhar com LINK FIXO (sempre o mesmo endereco)
echo  ================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  O Node.js nao esta instalado. Instale em https://nodejs.org e tente de novo.
  start https://nodejs.org
  pause
  exit /b
)

rem --- procura o ngrok ---
set "NG="
where ngrok >nul 2>nul && set "NG=ngrok"
if not defined NG if exist "%LOCALAPPDATA%\Microsoft\WinGet\Links\ngrok.exe" set "NG=%LOCALAPPDATA%\Microsoft\WinGet\Links\ngrok.exe"
if not defined NG if exist "%~dp0ngrok.exe" set "NG=%~dp0ngrok.exe"
if not defined NG (
  echo  Instalando o ngrok... isso so acontece na primeira vez.
  echo  Se o Windows pedir permissao, clique em SIM.
  echo.
  winget install --id Ngrok.Ngrok -e --accept-source-agreements --accept-package-agreements
  where ngrok >nul 2>nul && set "NG=ngrok"
  if not defined NG if exist "%LOCALAPPDATA%\Microsoft\WinGet\Links\ngrok.exe" set "NG=%LOCALAPPDATA%\Microsoft\WinGet\Links\ngrok.exe"
)
if not defined NG (
  echo.
  echo  Nao consegui instalar automaticamente.
  echo  Baixe o ngrok para Windows na pagina que vai abrir, extraia o ngrok.exe
  echo  e coloque nesta pasta do jogo. Depois rode este arquivo de novo.
  start https://ngrok.com/download
  pause
  exit /b
)

rem --- primeira vez: liga o ngrok na sua conta (o link fixo fica na sua conta) ---
if exist "ngrok-configurado.txt" goto :servidor
echo  ----------------------------------------------------------------
echo   PRIMEIRA VEZ: precisamos ligar o ngrok na sua conta gratuita.
echo.
echo   1. Vai abrir o site do ngrok. Crie a conta gratis ou entre.
echo   2. Copie o "Authtoken" que aparece na pagina.
echo   3. Cole aqui embaixo com o botao direito do mouse e aperte ENTER.
echo  ----------------------------------------------------------------
start https://dashboard.ngrok.com/get-started/your-authtoken
echo.
:pedirtoken
set "TOKEN="
set /p "TOKEN=  Cole o Authtoken aqui: "
if not defined TOKEN goto :pedirtoken
"%NG%" config add-authtoken %TOKEN%
if errorlevel 1 (
  echo.
  echo  O token nao foi aceito. Confira se copiou o token inteiro e tente de novo.
  goto :pedirtoken
)
echo ok> "ngrok-configurado.txt"
echo.
echo  Pronto! Nao vai precisar fazer isso de novo.
echo.

:servidor
rem --- inicia o servidor do jogo (se ainda nao estiver rodando) ---
netstat -ano | findstr ":8080" | findstr "LISTENING" >nul
if errorlevel 1 (
  echo  Iniciando o servidor do jogo...
  start "Eclipse - Servidor" cmd /k node server.js
  timeout /t 3 >nul
)

rem --- abre o tunel do ngrok no seu endereco fixo ---
echo  Abrindo o link fixo...
start "Eclipse - ngrok (NAO FECHE)" "%NG%" http 8080
powershell -NoProfile -ExecutionPolicy Bypass -Command "$u=$null; for($i=0;$i -lt 40 -and -not $u;$i++){ Start-Sleep -Milliseconds 500; try { $t=(Invoke-RestMethod http://127.0.0.1:4040/api/tunnels).tunnels; $u=($t | Where-Object { $_.public_url -like 'https*' } | Select-Object -First 1).public_url } catch {} }; if($u){ try { Set-Clipboard -Value $u } catch {}; Set-Content -Path 'link-do-jogo.txt' -Value $u; Write-Host ''; Write-Host '  ==============================================================' -ForegroundColor Yellow; Write-Host '   SEU LINK FIXO (ja copiado - e so colar com Ctrl+V):' -ForegroundColor Yellow; Write-Host ''; Write-Host ('      ' + $u) -ForegroundColor Green; Write-Host ''; Write-Host '   Esse link NAO muda. Mande uma vez para os amigos e pronto.' -ForegroundColor Yellow; Write-Host '   Deixe abertas as janelas do Servidor e do ngrok.' -ForegroundColor Yellow; Write-Host '  ==============================================================' -ForegroundColor Yellow } else { Write-Host '  Nao consegui ler o link. Olhe a janela do ngrok: o link aparece na linha Forwarding.' -ForegroundColor Red }"
echo.
pause
