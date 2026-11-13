@echo off
chcp 65001 >nul
rem Funciona na pasta do estudio (Vide_Macker) ou dentro de canal\atalhos (copia guardada no git).
set "PS1=%~dp0canal\fazer-video.ps1"
if not exist "%PS1%" set "PS1=%~dp0..\fazer-video.ps1"
title Fazer video Akylla
echo ============================================================
echo   FAZER VIDEO AKYLLA  (um por vez, sem publicar)
echo   Os videos e o .txt de postagem ficam em: canal\renders\  (TEMA.mp4 e TEMA.txt)
echo   Se o limite do plano acabar, ele espera e continua sozinho.
echo   Pode fechar a janela: na proxima vez ele retoma de onde parou.
echo ============================================================
set QTD=
set /p QTD=Quantos videos fazer agora? (Enter = 1): 
if "%QTD%"=="" set QTD=1
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" akylla -Quantidade %QTD%
echo.
pause