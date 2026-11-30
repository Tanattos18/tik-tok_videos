"""Efeitos do xadrez-arroz-dobrando (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json, re
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
CENAS = [0.2, 2.65, 5.4, 7.18, 9.81, 13.04, 15.43, 18.98, 23.04, 26.51, 29.15, 32.35, 36.33, 39.61, 43.62, 47.33, 49.51, 51.95]
D = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
m = Mix(D, 11)
# Whoosh em cada corte: lê os tempos de src/camera.ts
cortes = []
for lin in (AQUI / "src" / "camera.ts").read_text(encoding="utf-8").splitlines():
    r = re.match(r"add\(C\[(\d+)\](?: \+ ([\d.]+))?,", lin)
    if r:
        cortes.append(CENAS[int(r.group(1))] + float(r.group(2) or 0))
for c in sorted(cortes)[1:]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Rei rindo (0): três risadinhas graves
for s in np.arange(CENAS[0] + 0.1, CENAS[0] + 1.9, 0.19):
    m.bate(float(s), m.tiro(0.1, 210 + 30 * np.sin(s * 9), 22, 0.1), 0.06)
# Grãos caindo (casas 1 a 3): plim de cada grão
for t0, n in [(CENAS[2] + 0.35, 1)] + [(CENAS[3] + 0.3 + 0.25 * i, 1) for i in range(2)] + [(CENAS[3] + 1.5 + 0.18 * i, 1) for i in range(4)]:
    m.bate(t0 + 0.22, m.tiro(0.12, 2300 + 150 * n, 40, 0.15), 0.1)
# Dobrando (4): contador rápido com tom subindo e batida final
for i, s in enumerate(np.arange(CENAS[4] + 0.2, CENAS[4] + 2.8, 0.045)):
    m.bate(float(s), m.tiro(0.03, 1300 + 12 * i, 90, 0.3), 0.035)
m.bate(CENAS[4] + 2.85, m.tiro(0.8, 80, 5, 0.0, 200), 0.3)
# Degraus (5 a 8, 10): plim do marco e impacto grave
for k, f in {5: 523, 6: 587, 7: 659, 8: 784, 10: 392}.items():
    m.bate(CENAS[k] + 0.25, m.tiro(0.6, f, 4, 0.0), 0.13)
    m.bate(CENAS[k] + 0.25, m.tiro(0.6, 90 if k < 10 else 55, 6, 0.0, 200), 0.2 if k < 8 else 0.32)
# Caminhão (6): motor leve; navio (7): buzina grave
m.ruido(70, 400, [(0, 0), (CENAS[6], 0), (CENAS[6] + 0.3, 0.05), (CENAS[7] - 0.2, 0.05), (CENAS[7], 0), (D, 0)])
m.bate(CENAS[7] + 0.5, m.tiro(1.0, 110, 2, 0.05), 0.15)
# Barras (9): sobem com tique, plim em cada
for a in (CENAS[9] + 0.1, CENAS[9] + 0.9):
    for s in np.arange(a, a + 0.9, 0.06):
        m.bate(float(s), m.tiro(0.03, 1700, 90, 0.3), 0.03)
    m.bate(a + 0.95, m.tiro(0.5, 880, 4, 0.0), 0.12)
# Montanha (10, 11): rumor grave
m.ruido(50, 260, [(0, 0), (CENAS[10], 0), (CENAS[10] + 0.5, 0.06), (CENAS[12] - 0.2, 0.06), (CENAS[12], 0), (D, 0)])
for s in np.arange(CENAS[11] + 0.15, CENAS[11] + 2.4, 0.05):
    m.bate(float(s), m.tiro(0.03, 2000, 90, 0.3), 0.03)
m.bate(CENAS[11] + 2.45, m.tiro(1.0, 70, 5, 0.0, 220), 0.35)
# 600 anos (12): tique de relógio e gongo
for s in np.arange(CENAS[12] + 0.3, CENAS[12] + 2.4, 0.5):
    m.bate(float(s), m.tiro(0.05, 1400, 80, 0.4), 0.06)
m.bate(CENAS[12] + 1.45, m.tiro(1.2, 196, 3, 0.0), 0.2)
# Brasil (13): camada de arroz subindo (sopro) e "pop" da régua
m.ruido(300, 2500, [(0, 0), (CENAS[13] + 0.1, 0), (CENAS[13] + 0.8, 0.04), (CENAS[13] + 1.6, 0), (D, 0)])
m.bate(CENAS[13] + 1.95, m.tiro(0.5, 1175, 4, 0.0), 0.14)
# Só na imaginação (14): descendo; rei pensando (15); comentário (16): plim
m.bate(CENAS[14] + 0.3, m.tiro(0.8, 330, 3, 0.0, 180), 0.12)
m.bate(CENAS[16] + 0.1, m.tiro(0.6, 1319, 4, 0.0), 0.12)
m.bate(CENAS[17] + 0.1, m.tiro(0.6, 2093, 5, 0.0), 0.1)
# Sem buracos: cama de ar suave o vídeo todo e um plim em cada pausa entre frases
m.ruido(150, 1500, [(0, 0), (0.3, 0.035), (D - 1.2, 0.035), (D, 0)])
for i, c in enumerate(CENAS[1:]):
    m.bate(c - 0.3, m.tiro(0.35, [659, 784, 880, 988][i % 4], 5, 0.05), 0.09)
m.bate(CENAS[13] - 0.25, m.tiro(0.4, 740, 5, 0.05), 0.1)
m.bate(D - 0.85, m.tiro(0.8, 1046, 4, 0.0), 0.1)
m.salvar(AQUI)
