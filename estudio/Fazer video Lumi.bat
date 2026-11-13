@echo off
chcp 65001 >nul
rem Funciona na pasta do estudio (Vide_Macker) ou dentro de canal\atalhos (copia guardada no git).
set "PS1=%~dp0canal\fazer-video.ps1"
if not exist "%PS1%" set "PS1=%~dp0..\fazer-video.ps1"
title Fazer video Lumi
echo ============================================================
echo   FAZER VIDEO LUMI  (um por vez, sem publicar)
echo   Os videos e o .txt de postagem ficam em: renders\  (lumi-epNN-....mp4 e .txt)
echo   Se o limite do plano acabar, ele espera e continua sozinho.
echo   Pode fechar a janela: na proxima vez ele retoma de onde parou.
echo ============================================================
set QTD=
set /p QTD=Quantos videos fazer agora? (Enter = 1): 
if "%QTD%"=="" set QTD=1
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" lumi -Quantidade %QTD%
echo.
pause