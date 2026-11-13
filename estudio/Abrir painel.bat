@echo off
rem Abre o Painel de Videos. Deixe esta janela aberta enquanto usa o painel.
title Painel de Videos
start "" "http://127.0.0.1:4173"
node "%~dp0painel\servidor.mjs"
pause
