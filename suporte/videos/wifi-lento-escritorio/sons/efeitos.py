"""Efeitos do golpe-boleto-falso (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 5.03, 11.28, 13.5, 18.45, 21.31, 26.36, 29.1, 35.22, 38.91, 42.19, 46.29]
D = 53.0
m = Mix(D, 7)
# Som de sala (ar-condicionado e escritório) o tempo todo: sem buracos de silêncio entre as frases
m.ruido(120, 1400, [(0, 0.1), (D, 0.1)])
# Whoosh suave em cada corte de cena e nos planos
cortes = [c for c in [0, CENAS[0] + 0, CENAS[0] + 1.6, CENAS[0] + 3.3, CENAS[1] + 0, CENAS[1] + 1.7, CENAS[1] + 3.1, CENAS[2] + 0, CENAS[2] + 1.4, CENAS[3] + 0, CENAS[3] + 1.3, CENAS[3] + 2.6, CENAS[4] + 0, CENAS[4] + 1.7, CENAS[5] + 0, CENAS[5] + 1.9, CENAS[5] + 3.6, CENAS[6] + 0, CENAS[6] + 1.5, CENAS[7] + 0, CENAS[7] + 1.7, CENAS[7] + 3.3, CENAS[7] + 4.7, CENAS[8] + 0, CENAS[8] + 1.3, CENAS[9] + 0, CENAS[9] + 1.4, CENAS[10] + 0, CENAS[10] + 2.0, CENAS[11] + 0, CENAS[11] + 1.9, CENAS[11] + 3.7] if c > 0.1]
for c in cortes:
    m.sopro(c - 0.12, 0.14, 0.28)
# Erro de conexão no começo (dois toques graves)
m.bate(0.6, m.tiro(0.3, 196, 6, 0.0), 0.3); m.bate(0.78, m.tiro(0.3, 165, 6, 0.0), 0.3)
# Por dentro: pings do sinal batendo nos obstáculos
for s in np.arange(CENAS[1] + 0.6, CENAS[1] + 5.5, 0.55):
    m.bate(float(s), m.tiro(0.25, 1760, 12, 0.0), 0.1)
# Passo: plim em cada chip numerado
for c in (CENAS[3], CENAS[5], CENAS[7]):
    m.bate(c + 0.05, m.tiro(0.5, 1568, 5, 0.0), 0.2)
# Roteador sobe para a prateleira, micro-ondas e aquário se afastam, cabo conectando
for s in (CENAS[3] + 1.3, CENAS[5] + 1.3, CENAS[7] + 0.7):
    m.bate(s, m.tiro(0.04, 1800, 80, 0.4), 0.4)
# Alertas de erro (nunca no chão, perto do micro-ondas)
for s in (CENAS[4] + 0.2, CENAS[5] + 0.1):
    m.bate(s, m.tiro(0.3, 196, 6, 0.0), 0.3); m.bate(s + 0.18, m.tiro(0.3, 165, 6, 0.0), 0.3)
# Sinal forte: plim de sucesso
m.bate(CENAS[6] + 0.8, m.tiro(0.5, 1319, 5, 0.0), 0.2)
m.bate(CENAS[9], m.tiro(0.6, 1047, 4, 0.0), 0.22)
m.bate(CENAS[9] + 0.12, m.tiro(0.7, 1568, 4, 0.0), 0.2)
m.salvar(Path(__file__).parent.parent)
