"""Efeitos do geladeiras-empilhadas-ano (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 3.37, 6.85, 9.24, 11.72, 15.16, 18.04, 21.23, 24.1, 26.89, 30.27, 32.88, 35.48, 38.8, 41.55, 45.94, 48.67]
D = json.loads((Path(__file__).parent.parent / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
m = Mix(D, 11)
# Whoosh em cada corte (o "chicote" da tela)
for c in CENAS[1:] + [CENAS[1] + 1.7, CENAS[2] + 1.2, CENAS[3] + 1.3, CENAS[4] + 1.7, CENAS[5] + 1.4, CENAS[6] + 1.6, CENAS[7] + 1.5, CENAS[8] + 1.4, CENAS[9] + 1.7, CENAS[10] + 1.3, CENAS[13] + 1.4, CENAS[14] + 1.8, CENAS[14] + 3.0, CENAS[15] + 1.3]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Loja (0 e 16): motor de caminhão leve e batidas de geladeira entrando no baú, uma a cada ~0,17 s
for a, b in [(CENAS[0], CENAS[1]), (CENAS[16], D)]:
    m.ruido(80, 500, [(0, 0), (a + 0.01, 0), (a + 0.2, 0.05), (b - 0.3, 0.05), (b, 0), (D, 0)])
    for s in np.arange(a + 0.5, b - 0.3, 0.6):
        m.bate(float(s), m.tiro(0.12, 120, 30, 0.2), 0.1)
# Seu Nando (1) e régua (2): plim da ideia ao medir
m.bate(CENAS[2] + 0.4, m.tiro(0.5, 1175, 4, 0.0), 0.12)
for i in range(5):
    m.bate(CENAS[2] + 0.8 + i * 0.16, m.tiro(0.08, 1500 + i * 120, 40, 0.2), 0.06)
# Segunda geladeira cai em cima da primeira (3): batida metálica + susto
m.bate(CENAS[3] + 0.95, m.tiro(0.5, 140, 8, 0.1, 80), 0.28)
m.bate(CENAS[3] + 0.97, m.tiro(0.4, 620, 10, 0.3), 0.1)
m.bate(CENAS[3] + 1.3, m.tiro(0.45, 880, 5, 0.0), 0.1)
# Armazém (4, 15): contador de milhões, tique rápido, e batida ao chegar no valor
for a in (CENAS[4] + 0.2, CENAS[15] + 0.2):
    for s in np.arange(a, a + 1.8, 0.05):
        m.bate(float(s), m.tiro(0.03, 2200, 90, 0.3), 0.03)
    m.bate(a + 1.85, m.tiro(0.7, 90, 6, 0.0, 200), 0.25)
# Pilha crescendo (5): cada geladeira que cai faz um "tum" cada vez mais seguido
for i in range(24):
    s = CENAS[5] + 0.1 + 2.7 * (i / 24) ** 0.8
    m.bate(float(s), m.tiro(0.08, 160, 30, 0.2), 0.08)
# Degraus (6, 7, 8, 9): subida de tom e impacto no marco
for k, f in {6: 392, 7: 523, 8: 659, 9: 784}.items():
    for s in np.arange(CENAS[k] + 0.2, CENAS[k] + 1.8, 0.06):
        m.bate(float(s), m.tiro(0.03, 1800, 90, 0.3), 0.03)
    m.bate(CENAS[k] + 1.85, m.tiro(0.6, f, 4, 0.0), 0.14)
    m.bate(CENAS[k] + 1.85, m.tiro(0.6, 90, 6, 0.0, 200), 0.18)
# Espaço (8 a 11): zumbido grave e vazio
m.ruido(60, 300, [(0, 0), (CENAS[8], 0), (CENAS[8] + 0.4, 0.05), (CENAS[12] - 0.2, 0.05), (CENAS[12], 0), (D, 0)])
# Nove mil km (11): impacto grande e contador
for s in np.arange(CENAS[11] + 0.15, CENAS[11] + 1.9, 0.05):
    m.bate(float(s), m.tiro(0.03, 2000, 90, 0.3), 0.03)
m.bate(CENAS[11] + 1.95, m.tiro(1.0, 70, 5, 0.0, 220), 0.35)
# Mil Everests (12) contando
for s in np.arange(CENAS[12] + 0.4, CENAS[12] + 2.6, 0.04):
    m.bate(float(s), m.tiro(0.03, 2400, 90, 0.3), 0.025)
m.bate(CENAS[12] + 2.7, m.tiro(0.8, 90, 6, 0.0, 200), 0.28)
# Brasil x2 (13): barra crescendo e dois "plins"
for s in np.arange(CENAS[13] + 0.2, CENAS[13] + 1.5, 0.07):
    m.bate(float(s), m.tiro(0.03, 1700, 90, 0.3), 0.03)
m.bate(CENAS[13] + 1.6, m.tiro(0.5, 880, 4, 0.0), 0.13); m.bate(CENAS[13] + 2.8, m.tiro(0.6, 1175, 4, 0.0), 0.14)
# Pilha desaba (14): rangido, estrondo e tremor
m.ruido(90, 700, [(0, 0), (CENAS[14] + 0.5, 0), (CENAS[14] + 2.0, 0.06), (CENAS[14] + 3.4, 0.14), (CENAS[14] + 4.2, 0), (D, 0)])
for s in np.arange(CENAS[14] + 2.6, CENAS[14] + 3.8, 0.11):
    m.bate(float(s), m.tiro(0.2, 100 + 40 * np.random.default_rng(int(s * 100)).random(), 12, 0.4), 0.16)
m.bate(CENAS[14] + 3.0, m.tiro(1.0, 60, 4, 0.0, 240), 0.4)
# Loop (16): plim final
m.bate(D - 1.5, m.tiro(0.6, 1568, 4, 0.0), 0.12)
m.salvar(Path(__file__).parent.parent)
