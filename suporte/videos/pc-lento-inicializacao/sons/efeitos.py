"""Efeitos do pc-lento-inicializacao (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 5.23, 18.15, 20.51, 26.02, 31.77, 36.0, 40.39, 47.46, 50.74, 56.25]
D = 60.4
m = Mix(D, 7)
# Som de sala o tempo todo: sem buracos de silêncio entre as frases
m.ruido(120, 1400, [(0, 0.1), (D, 0.1)])
# Sopro suave nas trocas de plano
cortes = [0, 3.0, 5.23, 8.0, 10.78, 13.93, 16.1, 18.15, 20.51, 23.2, 26.02, 28.76, 31.77, 34.0, 36.0, 38.2, 40.39, 43.0, 47.46, 50.74, 53.14, 56.25, 58.0]
for c in cortes:
    if c > 0.1:
        m.sopro(c - 0.12, 0.14, 0.28)
# PC arrastando no começo (dois toques graves)
m.bate(0.6, m.tiro(0.3, 196, 6, 0.0), 0.3); m.bate(0.78, m.tiro(0.3, 165, 6, 0.0), 0.3)
# Por dentro: um tique a cada programa que chega (10 por ciclo de 6,8 s), mais agudo conforme enche
for ciclo in (0, 1):
    for i in range(10):
        s = CENAS[1] + ciclo * 6.8 + i * 0.42 + 1.9
        if s < CENAS[2] - 0.3:
            m.bate(s, m.tiro(0.18, 440 + i * 70, 14, 0.0), 0.16)
# Alerta de memória cheia
for s in (CENAS[1] + 6.2, CENAS[1] + 13.0 - 0.4):
    if s < CENAS[2] - 0.3:
        m.bate(s, m.tiro(0.3, 196, 6, 0.0), 0.3); m.bate(s + 0.18, m.tiro(0.3, 165, 6, 0.0), 0.3)
# Passos: plim no chip numerado
for c in (CENAS[3], CENAS[5], CENAS[8]):
    m.bate(c + 0.05, m.tiro(0.5, 1568, 5, 0.0), 0.2)
# Teclas Ctrl, Shift, Esc
for s in (CENAS[3] + 0.8, CENAS[3] + 1.3, CENAS[3] + 1.8):
    m.bate(s, m.tiro(0.04, 1800, 80, 0.4), 0.4)
# Clique na aba, no menu e em Desativar
for s in (CENAS[4] + 1.0, CENAS[6] + 0.4, CENAS[6] + 0.8, CENAS[6] + 1.9, CENAS[8] + 1.4):
    m.bate(s, m.tiro(0.04, 1800, 80, 0.4), 0.4)
# Desativado: plim de sucesso
m.bate(CENAS[6] + 2.9, m.tiro(0.5, 1319, 5, 0.0), 0.2)
# Pronto: arpejo de sucesso
m.bate(CENAS[9] + 0.3, m.tiro(0.6, 1047, 4, 0.0), 0.22)
m.bate(CENAS[9] + 0.42, m.tiro(0.7, 1568, 4, 0.0), 0.2)
m.bate(CENAS[9] + 1.6, m.tiro(0.6, 1319, 4, 0.0), 0.2)
m.salvar(Path(__file__).parent.parent)
