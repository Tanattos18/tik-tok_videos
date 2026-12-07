"""Efeitos da plataforma-petroleo (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 2.2, 3.8, 5.86, 7.9, 10.02, 12.2, 14.87, 16.1, 17.63, 19.0, 20.68, 23.28, 25.65, 27.3, 29.3, 31.51, 33.0, 35.14, 36.7, 38.59, 40.3, 42.67, 44.58, 46.4, 48.2, 50.7, 52.5, 54.7, 55.9, 56.97, 58.5]
HELI, TANQUE, POCOS = 44.6, 40.3, 54.7
D = 61.0
m = Mix(D, 17)
for c in CENAS[1:]:
    m.sopro(c - 0.12, 0.16, 0.30)  # chicote leve de cada corte
# Mar: ondas suaves por todo o vídeo (mais fundo no convés e nas piscinas: só ambiente)
m.ruido(120, 900, [(0, 0.03), (23.0, 0.03), (27.0, 0.012), (31.0, 0.03), (35.0, 0.012), (38.4, 0.0), (42.4, 0.03), (44.4, 0.03), (46.2, 0.0), (50.5, 0.03), (54.5, 0.0), (D, 0)])
# 1947: ferro batendo na torre de perfuração (3,8 a 14), o plim do poço pronto e o sino
for s in np.arange(10.3, 12.1, 0.45):
    m.bate(float(s), m.tiro(0.12, 900 + 200 * np.random.RandomState(int(s * 10)).rand(), 40, 0.6, 400), 0.16)
for s in np.arange(16.3, 17.5, 0.3):
    m.bate(float(s), m.tiro(0.1, 520, 30, 0.5, 250), 0.18)  # caixotes na plataforma
m.bate(17.7, m.tiro(0.9, 1568, 4, 0.0), 0.22); m.bate(17.85, m.tiro(0.9, 2093, 4, 0.0), 0.16)
m.bate(20.7, m.tiro(0.9, 1175, 4, 0.0), 0.16)
# Hoje: motor do FPSO (zumbido grave) e o tubo (27 a 38,5: o óleo sobe)
m.ruido(50, 220, [(0, 0), (23.2, 0), (23.8, 0.05), (38.4, 0.05), (38.6, 0), (D, 0)])
m.ruido(300, 1500, [(0, 0), (35.0, 0), (36.0, 0.03), (38.3, 0.05), (38.6, 0), (D, 0)])
m.bate(27.3, m.tiro(0.4, 90, 8, 0.6, 50), 0.4)  # entra o corte da terra
# Convés: máquinas separando (38,6 a 42,6) e tanque enchendo
m.ruido(200, 1200, [(0, 0), (38.5, 0), (39.0, 0.06), (42.4, 0.06), (42.6, 0), (D, 0)])
for s in np.arange(TANQUE, TANQUE + 2.3, 0.2):
    m.bate(float(s), m.tiro(0.12, 300 + 120 * np.random.RandomState(int(s * 7)).rand(), 25, 0.5, 200), 0.12)
m.bate(42.65, m.tiro(0.5, 80, 8, 0.7, 45), 0.4)  # navio-tanque se aproxima
# Helicóptero: pás batendo (43,0 a 50,2)
t = 43.0
while t < 50.2:
    m.bate(float(t), m.tiro(0.07, 110, 18, 0.7, 60), 0.22 if t < HELI + 3 else 0.14); t += 0.09
# Cozinha: panelas (46,4 a 48,2)
for s in (46.6, 47.0, 47.5, 47.8):
    m.bate(s, m.tiro(0.3, 1900, 14, 0.2), 0.14)
m.ruido(2000, 6000, [(0, 0), (46.4, 0), (46.6, 0.03), (48.1, 0.03), (48.3, 0), (D, 0)])
# Número grande: 270 mil (50,7) e piscinas enchendo (52,7 a 55)
m.bate(50.75, m.tiro(0.3, 150, 12, 0.8, 80), 0.4)
for i in range(14):
    m.bate(POCOS + 0.12 * i, m.tiro(0.18, 700 + 60 * i, 30, 0.2), 0.14)
m.bate(56.2, m.tiro(0.9, 1568, 4, 0.0), 0.2); m.bate(56.35, m.tiro(0.9, 2093, 4, 0.0), 0.16)
m.ruido(80, 500, [(0, 0.035), (D, 0.035)])  # base contínua: sem buracos de som entre as frases
m.bate(5.7, m.tiro(0.4, 140, 10, 0.5, 70), 0.3); m.bate(50.55, m.tiro(0.4, 140, 10, 0.5, 70), 0.3)
m.salvar(Path(__file__).parent.parent)
