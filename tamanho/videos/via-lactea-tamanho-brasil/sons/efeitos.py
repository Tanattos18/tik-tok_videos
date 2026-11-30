"""Efeitos do via-lactea-tamanho-brasil (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json, re
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
CENAS = [0.2, 3.022, 7.093, 9.857, 12.366, 15.269, 18.519, 20.785, 23.491, 25.306, 27.919, 32.199, 34.002, 36.454, 39.252, 41.831, 44.201]
D = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
m = Mix(D, 17)
# Whoosh em cada corte: lê os tempos de src/camera.ts
cortes = []
for lin in (AQUI / "src" / "camera.ts").read_text(encoding="utf-8").splitlines():
    r = re.match(r"add\(C\[(\d+)\](?: \+ ([\d.]+))?,", lin)
    if r:
        cortes.append(CENAS[int(r.group(1))] + float(r.group(2) or 0))
for c in sorted(cortes)[1:]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Cama de ar cósmica o vídeo todo (sem buracos)
m.ruido(60, 500, [(0, 0), (0.3, 0.05), (D - 1.2, 0.05), (D, 0)])
# Pinos nas pontas (1): plim agudo
for k in (0.4, 1.8):
    m.bate(CENAS[1] + k, m.tiro(0.5, 1175, 4, 0.0), 0.12)
# Ano-luz 43 m (2): impacto da bandeira
m.bate(CENAS[2] + 0.35, m.tiro(0.6, 330, 5, 0.0, 120), 0.14)
# Cadê (3): tom que sobe; você está aqui (4): sino
for i, s in enumerate(np.arange(CENAS[3] + 1.4, CENAS[3] + 2.3, 0.07)):
    m.bate(float(s), m.tiro(0.04, 900 + 60 * i, 80, 0.2), 0.04)
m.bate(CENAS[4] + 1.65, m.tiro(1.0, 988, 3, 0.0), 0.16)
m.bate(CENAS[4] + 1.65, m.tiro(0.9, 70, 5, 0.0, 200), 0.2)
# Estrela a 180 m (5): impacto grave e brilho
m.bate(CENAS[5] + 0.1, m.tiro(0.9, 80, 5, 0.0, 180), 0.2)
m.bate(CENAS[5] + 1.8, m.tiro(0.7, 1319, 4, 0.0), 0.12)
# Dois campos (6): apito curto
m.bate(CENAS[6] + 0.3, m.tiro(0.35, 2600, 6, 0.1), 0.08)
# Sol minúsculo (7): pip agudo; invisível (8): sopro descendo; vírus (9): gota
m.bate(CENAS[7] + 0.25, m.tiro(0.3, 3000, 6, 0.0), 0.08)
m.bate(CENAS[8] + 0.2, m.tiro(0.9, 420, 3, 0.0, 200), 0.1)
m.bate(CENAS[9] + 0.3, m.tiro(0.4, 1568, 8, 0.0), 0.1)
# Netuno 4 cm (10): órbitas surgindo (tiques) e plim do "4 cm"
for s in np.arange(CENAS[10] + 0.25, CENAS[10] + 1.4, 0.14):
    m.bate(float(s), m.tiro(0.05, 1500, 80, 0.3), 0.05)
m.bate(CENAS[10] + 3.15, m.tiro(0.8, 1046, 4, 0.0), 0.14)
m.bate(CENAS[10] + 3.15, m.tiro(0.8, 75, 5, 0.0, 200), 0.22)
# Palma (11), país (12), maior (13): pulso grave
m.bate(CENAS[11] + 0.25, m.tiro(0.6, 659, 4, 0.0), 0.1)
m.bate(CENAS[12] + 0.25, m.tiro(0.9, 65, 5, 0.0, 200), 0.2)
m.bate(CENAS[13] + 0.3, m.tiro(0.8, 300, 3, 0.0, 150), 0.1)
# Pontinho (14), comentário (15), loop (16)
m.bate(CENAS[14] + 1.4, m.tiro(0.7, 1319, 4, 0.0), 0.12)
m.bate(CENAS[15] + 0.1, m.tiro(0.6, 1319, 4, 0.0), 0.12)
m.bate(CENAS[16] + 0.1, m.tiro(0.6, 2093, 5, 0.0), 0.1)
# Sem buracos: plim leve em cada pausa entre linhas
for i, c in enumerate(CENAS[1:]):
    m.bate(c - 0.3, m.tiro(0.35, [659, 784, 880, 988][i % 4], 5, 0.05), 0.08)
m.bate(D - 0.85, m.tiro(0.8, 1046, 4, 0.0), 0.1)
m.salvar(AQUI)
