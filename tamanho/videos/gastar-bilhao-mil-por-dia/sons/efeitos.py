"""Efeitos do gastar-bilhao-mil-por-dia (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 5.0, 10.4, 14.4, 17.3, 24.8, 28.1, 31.1, 36.0, 41.3, 45.3, 52.8]
D = json.loads((Path(__file__).parent.parent / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
m = Mix(D, 5)
# Whoosh em cada corte (o "chicote" da tela) e nos planos internos
for c in CENAS[1:] + [CENAS[0] + 2.4, CENAS[1] + 2.7, CENAS[2] + 2.4, CENAS[4] + 3.4, CENAS[6] + 1.6, CENAS[7] + 2.2, CENAS[8] + 2.4, CENAS[9] + 2.0, CENAS[10] + 3.3, CENAS[11] + 3.2]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Moedas tilintando na abertura e na caminhada (cena 5)
for s in [CENAS[0] + 0.5, CENAS[0] + 0.62, CENAS[0] + 0.78]:
    m.bate(s, m.tiro(0.25, 2600, 9, 0.2, 4000), 0.12)
for s in np.arange(CENAS[5] + 0.3, CENAS[6] - 0.2, 0.5):
    m.bate(float(s), m.tiro(0.18, 3200, 14, 0.2, 4200), 0.07)
# Tique do contador de anos (cena 2)
for s in np.arange(CENAS[2] + 0.5, CENAS[2] + 2.2, 0.06):
    m.bate(float(s), m.tiro(0.03, 2400, 90, 0.3), 0.05)
# Batida grave na revelação 2.738
m.bate(CENAS[2] + 2.3, m.tiro(0.6, 90, 6, 0.0, 200), 0.3)
# Calendário: folhas passando (sopro suave contínuo)
m.ruido(1500, 6000, [(0, 0), (CENAS[3], 0), (CENAS[3] + 0.3, 0.05), (CENAS[4] - 0.2, 0.04), (CENAS[4], 0), (D, 0)])
# Roma cai: rumor grave e estrondo
m.ruido(40, 500, [(0, 0), (CENAS[6] + 0.4, 0), (CENAS[6] + 0.8, 0.16), (CENAS[7] - 0.3, 0.05), (CENAS[7], 0), (D, 0)])
m.bate(CENAS[6] + 0.9, m.tiro(0.8, 70, 5, 0.0, 180), 0.35)
# Mar (ondas) na cena das caravelas
m.ruido(200, 1400, [(0, 0), (CENAS[7], 0), (CENAS[7] + 0.6, 0.05), (CENAS[8] - 0.2, 0.04), (CENAS[8], 0), (D, 0)])
# Independência: fanfarra curta (três notas subindo)
for n, f in enumerate([523, 659, 784]):
    m.bate(CENAS[8] + 0.4 + n * 0.22, m.tiro(0.5, f, 3, 0.0), 0.16)
# Cofre vazio: trombone triste (nota que cai)
m.bate(CENAS[9] + 1.6, m.tiro(0.9, 262, 2, 0.0, 180), 0.2)
# Relógio tique-taque (loop)
for s in np.arange(CENAS[11] + 0.3, D - 1.4, 0.5):
    m.bate(float(s), m.tiro(0.05, 1800, 70, 0.3), 0.08)
# Plim do final (loop)
m.bate(CENAS[11] + 0.1, m.tiro(0.6, 1568, 4, 0.0), 0.15)
m.salvar(Path(__file__).parent.parent)
