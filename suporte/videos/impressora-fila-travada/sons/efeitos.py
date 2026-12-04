"""Efeitos do impressora-fila-travada (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 4.83, 8.96, 11.97, 15.43, 19.39, 25.55, 30.72, 35.65, 38.14, 40.42, 44.45]
D = 51.0
m = Mix(D, 7)
# Som de sala (ar-condicionado e escritório) o tempo todo: sem buracos de silêncio entre as frases
m.ruido(120, 1400, [(0, 0.1), (D, 0.1)])
# Whoosh suave em cada corte de cena e nos planos
cortes = CENAS[1:] + [1.7, 3.1, CENAS[1] + 1.7, CENAS[1] + 3.1, CENAS[3] + 1.6, CENAS[5] + 1.6, CENAS[5] + 3.4, CENAS[6] + 2.0, CENAS[7] + 1.7, CENAS[10] + 2.0, CENAS[11] + 1.9, CENAS[11] + 3.7]
for c in cortes:
    m.sopro(c - 0.12, 0.14, 0.28)
# Bipes de erro da impressora no começo
for s in (1.0, 1.5, 2.0):
    m.bate(s, m.tiro(0.16, 440, 6, 0.0), 0.16)
# Fila batendo no spooler (batidas surdas)
for s in (CENAS[1] + 1.2, CENAS[1] + 2.0, CENAS[1] + 2.8):
    m.bate(s, m.tiro(0.12, 140, 20, 0.5, 90), 0.4)
# Passo: plim em cada chip numerado
for c in (CENAS[3], CENAS[5], CENAS[6]):
    m.bate(c + 0.05, m.tiro(0.5, 1568, 5, 0.0), 0.2)
# Cliques e teclas
for s in (CENAS[3] + 2.1, CENAS[5] + 5.0, CENAS[8] + 1.2):
    m.bate(s, m.tiro(0.04, 1800, 80, 0.4), 0.4)
for s in np.arange(CENAS[5] + 1.9, CENAS[5] + 3.2, 0.1):
    m.bate(float(s), m.tiro(0.03, 2200, 90, 0.4), 0.14)
# Arquivos sumindo (papelzinho)
for s in np.arange(CENAS[3] + 2.1, CENAS[3] + 2.9, 0.15):
    m.bate(float(s), m.tiro(0.08, 900, 30, 0.7), 0.14)
for s in np.arange(CENAS[6] + 3.0, CENAS[6] + 4.0, 0.2):
    m.bate(float(s), m.tiro(0.08, 800, 30, 0.7), 0.16)
# Impressora desliga e liga
m.bate(CENAS[4] + 0.9, m.tiro(0.4, 300, 8, 0.1, 120), 0.3)
m.bate(CENAS[4] + 2.95, m.tiro(0.5, 400, 6, 0.1, 800), 0.3)
# Impressora imprimindo (ruído que vibra) e plim de sucesso
n0, n1 = int((CENAS[9] + 0.3) * m.sr), int((CENAS[9] + 1.6) * m.sr)
x = m.faixa(500, 3000, n1 - n0) * (0.6 + 0.4 * np.sign(np.sin(np.arange(n1 - n0) / m.sr * 2 * np.pi * 14)))
m.x[n0:n1] += x * 0.12
m.bate(CENAS[9], m.tiro(0.6, 1047, 4, 0.0), 0.22)
m.bate(CENAS[9] + 0.12, m.tiro(0.7, 1568, 4, 0.0), 0.2)
m.salvar(Path(__file__).parent.parent)
