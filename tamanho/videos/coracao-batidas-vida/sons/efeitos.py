"""Efeitos do coracao-batidas-vida (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

C = [0, 2.6, 5.3, 8.4, 10.75, 13.85, 16.5, 19.55, 21.95, 25.05, 28.05, 30.6, 33.45, 36.7, 40.9, 43.2, 45.95]
D = json.loads((Path(__file__).parent.parent / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
D = np.ceil(D * 30) / 30
m = Mix(D, 11)
# Cortes (iguais aos de src/camera.ts): whoosh leve em cada um
CORTES = [C[0] + 1.3, C[1], C[1] + 1.35, C[2], C[2] + 1.45, C[2] + 2.25, C[3], C[3] + 1.2, C[4], 11.95, 12.85, C[5], C[5] + 1.4, C[6], C[6] + 1.5,
          C[7], C[7] + 1.25, C[8], C[8] + 1.6, C[9], C[9] + 1.5, C[10], C[10] + 1.3, C[11], C[11] + 1.4, C[12], C[12] + 1.5,
          C[13], C[13] + 1.7, C[13] + 3.0, C[14], C[14] + 1.2, C[15], C[15] + 1.4, C[16], 47.1]
for c in CORTES:
    m.sopro(c - 0.12, 0.14, 0.3)
# Colchão de som contínuo (sem buracos entre as frases)
m.ruido(120, 700, [(0, 0.05), (D - 0.4, 0.05), (D, 0)])
for c in [C[1] - 0.25, C[4] - 0.25, C[6] - 0.25, C[16] - 0.2]:
    m.bate(c, m.tiro(0.45, 392, 5, 0.0), 0.08)
# Coração: "tum-tum" a 72 batidas por minuto, sincronizado com o pulso da tela (sem buracos de som)
for n in range(int(D * 72 / 60) + 1):
    s = n * 60 / 72
    m.bate(s, m.tiro(0.16, 64, 20, 0.08, 40), 0.22)
    m.bate(s + 0.26 * 60 / 72, m.tiro(0.13, 56, 24, 0.08, 36), 0.14)
# Contadores: tique rápido e batida no valor final
CONT = [(C[5] + 0.2, 15.55), (C[6] + 0.2, 17.2), (18.2, 18.5), (C[7] + 0.15, 21.6), (C[8] + 0.15, 24.3), (C[9] + 0.15, 27.4), (C[10] + 0.15, 29.8),
        (C[11] + 0.15, 32.7), (C[12] + 0.15, 35.9), (C[13] + 0.15, 37.9), (38.5, 40.0)]
for a, b in CONT:
    for s in np.arange(a, b, 0.05):
        m.bate(float(s), m.tiro(0.03, 1800 + 500 * (s - a) / (b - a), 90, 0.3), 0.03)
    m.bate(b + 0.02, m.tiro(0.6, 90, 6, 0.0, 200), 0.2)
    m.bate(b + 0.02, m.tiro(0.5, 784, 4, 0.0), 0.08)
# Berço (2): sininho de móbile
for i, f in enumerate([1047, 1319, 1568, 1319]):
    m.bate(C[2] + 0.5 + i * 0.45, m.tiro(0.7, f, 4, 0.0), 0.07)
# Dormindo (4): respiração lenta; correndo: passos; medo: susto grave
m.ruido(200, 900, [(0, 0), (C[4], 0), (C[4] + 0.3, 0.03), (11.8, 0.03), (11.95, 0), (D, 0)])
for s in np.arange(12.0, 12.8, 0.17):
    m.bate(float(s), m.tiro(0.07, 130, 35, 0.3), 0.16)
m.bate(12.88, m.tiro(0.9, 70, 5, 0.0, 220), 0.3)
m.bate(12.9, m.tiro(0.5, 466, 8, 0.4), 0.1)
# Maracanã (6, 13): burburinho da torcida
for a, b in [(C[6], C[7] - 0.2), (C[13], C[14] - 0.2)]:
    m.ruido(300, 1800, [(0, 0), (a, 0), (a + 0.4, 0.06), (b - 0.3, 0.06), (b, 0), (D, 0)])
# Fim (15, 16): plim do pedido de comentário e fecho
m.bate(C[15] + 0.35, m.tiro(0.6, 1175, 4, 0.0), 0.12)
m.bate(D - 1.2, m.tiro(0.7, 1568, 4, 0.0), 0.1)
m.salvar(Path(__file__).parent.parent)
