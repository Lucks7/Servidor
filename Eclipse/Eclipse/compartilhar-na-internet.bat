@echo off
chcp 65001 >nul
title Eclipse - Compartilhar na internet
cd /d "%~dp0"
echo.
echo  ================================================================
echo    ECLIPSE - Compartilhar o jogo com amigos pela internet
echo  ================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  O Node.js nao esta instalado. Instale em https://nodejs.org e tente de novo.
  start https://nodejs.org
  pause
  exit /b
)

rem --- procura o cloudflared ---
set "CF="
where cloudflared >nul 2>nul && set "CF=cloudflared"
if not defined CF if exist "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" set "CF=%ProgramFiles(x86)%\cloudflared\cloudflared.exe"
if not defined CF if exist "%ProgramFiles%\cloudflared\cloudflared.exe" set "CF=%ProgramFiles%\cloudflared\cloudflared.exe"
if not defined CF if exist "%~dp0cloudflared.exe" set "CF=%~dp0cloudflared.exe"

if not defined CF (
  echo  Instalando o Cloudflare Tunnel (cloudflared^)... isso so acontece na primeira vez.
  echo  Se o Windows pedir permissao, clique em SIM.
  echo.
  winget install --id Cloudflare.cloudflared -e --accept-source-agreements --accept-package-agreements
  if exist "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" set "CF=%ProgramFiles(x86)%\cloudflared\cloudflared.exe"
  if exist "%ProgramFiles%\cloudflared\cloudflared.exe" set "CF=%ProgramFiles%\cloudflared\cloudflared.exe"
)
if not defined CF (
  echo.
  echo  Nao consegui instalar automaticamente.
  echo  Baixe o arquivo "cloudflared-windows-amd64.exe" na pagina que vai abrir,
  echo  renomeie para cloudflared.exe e coloque nesta pasta do jogo. Depois rode este arquivo de novo.
  start https://github.com/cloudflare/cloudflared/releases/latest
  pause
  exit /b
)

rem --- inicia o servidor do jogo numa janela separada (se ainda nao estiver rodando) ---
netstat -ano | findstr ":8080" | findstr "LISTENING" >nul
if errorlevel 1 (
  echo  Iniciando o servidor do jogo...
  start "Eclipse - Servidor" cmd /k node server.js
  timeout /t 3 >nul
)

echo.
echo  ----------------------------------------------------------------
echo   Aguarde alguns segundos. Vai aparecer um link parecido com:
echo.
echo        https://palavras-aleatorias.trycloudflare.com
echo.
echo   O link sera COPIADO AUTOMATICAMENTE (e salvo em link-do-jogo.txt).
echo   Mande para seus amigos (WhatsApp, Discord...).
echo   Cada amigo cria a propria conta na tela inicial do jogo.
echo.
echo   IMPORTANTE: deixe esta janela e a do servidor ABERTAS.
echo   Fechou = o link para de funcionar. Ao abrir de novo, o link muda.
echo  ----------------------------------------------------------------
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$cf=$env:CF; $achou=$false; & $cf tunnel --url http://localhost:8080 2>&1 | ForEach-Object { $l=\"$_\"; if (-not $achou -and $l -match 'https://[a-z0-9-]+\.trycloudflare\.com') { $achou=$true; $u=$Matches[0]; try { Set-Clipboard -Value $u } catch {}; Set-Content -Path 'link-do-jogo.txt' -Value $u; Write-Host ''; Write-Host '  ==============================================================' -ForegroundColor Yellow; Write-Host '   LINK DO JOGO (ja copiado - e so colar com Ctrl+V):' -ForegroundColor Yellow; Write-Host ''; Write-Host ('      ' + $u) -ForegroundColor Green; Write-Host ''; Write-Host '   Mande para seus amigos. Nao feche esta janela!' -ForegroundColor Yellow; Write-Host '  ==============================================================' -ForegroundColor Yellow; Write-Host '' } elseif ($l -match 'ERR|error') { Write-Host $l -ForegroundColor DarkGray } }"
pause
