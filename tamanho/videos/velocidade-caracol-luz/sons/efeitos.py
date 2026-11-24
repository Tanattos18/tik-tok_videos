"""Efeitos do velocidade-caracol-luz (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 2.6, 9.4, 12.0, 17.7, 20.3, 22.5, 26.4, 29.4, 32.9, 37.4, 42.4]
D = json.loads((Path(__file__).parent.parent / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
m = Mix(D, 5)
# Whoosh em cada corte (o "chicote" da tela)
for c in CENAS[1:] + [CENAS[0] + 1.2, CENAS[1] + 3.2, CENAS[2] + 2.8, CENAS[3] + 2.6, CENAS[7] + 1.4, CENAS[11] + 1.2]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Carro passando (zumbido que sobe e cai) e avião (turbina grave com sopro)
m.tom(np.interp(m.tt, [CENAS[4], CENAS[4] + 1.0, CENAS[4] + 2.4], [90, 140, 80]), [(0, 0), (CENAS[4], 0), (CENAS[4] + 0.8, 0.05), (CENAS[5] - 0.2, 0), (D, 0)])
m.ruido(200, 1200, [(0, 0), (CENAS[5], 0), (CENAS[5] + 0.8, 0.1), (CENAS[6] - 0.3, 0.02), (CENAS[6], 0), (D, 0)])
# Foguete: rumor grave e crepitar
m.ruido(40, 500, [(0, 0), (CENAS[6], 0), (CENAS[6] + 0.4, 0.14), (CENAS[7] - 0.3, 0.14), (CENAS[7], 0), (D, 0)])
m.bate(CENAS[7] + 1.5, m.tiro(0.5, 392, 3, 0.0, 330), 0.2)  # "né?" dúvida (nota que cai)
# Luz: zap agudo e zumbido contínuo
m.bate(CENAS[8] + 1.3, m.tiro(0.35, 2400, 4, 0.2, 5000), 0.3)
m.tom(np.interp(m.tt, [CENAS[8], CENAS[8] + 4], [900, 1500]), [(0, 0), (CENAS[8] + 1.2, 0), (CENAS[8] + 1.6, 0.03), (CENAS[9] - 0.2, 0.03), (CENAS[9], 0), (D, 0)])
# Ping-pong da luz (tique a cada ponta) e o passinho do caracol
for s in np.arange(CENAS[9] + 0.3, CENAS[10] + 4.5, 0.29):
    m.bate(float(s), m.tiro(0.05, 3000, 90, 0.3), 0.07)
m.bate(CENAS[10] + 0.5, m.tiro(0.12, 220, 30, 0.6), 0.2)
# Plim do final (loop)
m.bate(CENAS[11] + 0.1, m.tiro(0.6, 1568, 4, 0.0), 0.15)
m.salvar(Path(__file__).parent.parent)
