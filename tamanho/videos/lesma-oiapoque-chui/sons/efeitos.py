"""Efeitos do lesma-oiapoque-chui (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 3.0, 6.0, 9.5, 13.4, 16.5, 19.8, 24.4, 27.0, 29.4, 32.1, 35.5, 39.0, 41.1, 45.6, 48.6, 50.2]
D = json.loads((Path(__file__).parent.parent / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
m = Mix(D, 7)
# Whoosh em cada corte (o "chicote" da tela) e nos planos internos
for c in CENAS[1:] + [CENAS[0] + 1.5, CENAS[1] + 1.6, CENAS[4] + 1.5, CENAS[5] + 1.5, CENAS[6] + 2.0, CENAS[7] + 1.3, CENAS[11] + 1.8, CENAS[13] + 1.5, CENAS[16] + 1.8]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Sino da escola e passinhos (cena 0)
for i in range(6):
    m.bate(CENAS[0] + 0.2 + i * 0.22, m.tiro(0.5, 1320, 5, 0.0), 0.06)
# Mata: grilos e pássaros leves (cenas 1, 14, 15)
for a, b in [(CENAS[1], CENAS[2]), (CENAS[14], CENAS[16])]:
    for s in np.arange(a + 0.3, b - 0.3, 0.55):
        m.bate(float(s), m.tiro(0.12, 2600 + 500 * np.random.default_rng(int(s * 100)).random(), 30, 0.2), 0.03)
# Pins no mapa (cenas 2 e 3): plim duplo; linha tracejada desenhando: tiquetaque
m.bate(CENAS[2] + 0.5, m.tiro(0.4, 880, 5, 0.0), 0.14); m.bate(CENAS[2] + 1.8, m.tiro(0.4, 1175, 5, 0.0), 0.14)
for s in np.arange(CENAS[3] + 0.3, CENAS[3] + 2.2, 0.09):
    m.bate(float(s), m.tiro(0.03, 1800, 90, 0.3), 0.04)
m.bate(CENAS[3] + 2.3, m.tiro(0.7, 90, 6, 0.0, 200), 0.25)
# Carro passando (cena 4): motor grave e ruído de pista
m.ruido(80, 600, [(0, 0), (CENAS[4], 0), (CENAS[4] + 0.2, 0.09), (CENAS[5] - 0.3, 0.07), (CENAS[5], 0), (D, 0)])
# Passos de quem anda (cena 5)
for s in np.arange(CENAS[5] + 0.2, CENAS[6] - 0.2, 0.46):
    m.bate(float(s), m.tiro(0.09, 110, 40, 0.2), 0.12)
# Lesma (6, 7): chuá de baba, devagar
m.ruido(500, 2500, [(0, 0), (CENAS[6] + 0.2, 0.012), (CENAS[8] - 0.2, 0.012), (CENAS[8], 0), (D, 0)])
# Régua: pip em cada metro; dia vira noite: sino suave (cena 7)
for i in range(5):
    m.bate(CENAS[6] + 1.2 + i * 0.5, m.tiro(0.1, 1500, 40, 0.2), 0.06)
m.bate(CENAS[7] + 1.3, m.tiro(0.6, 523, 4, 0.0), 0.1)
# Calendário correndo (8, 9, 10): tique rápido e batida a cada marco
for k, (a, b, passo) in {8: (0.3, 2.2, 0.08), 9: (0.2, 2.5, 0.05), 10: (0.2, 3.0, 0.04)}.items():
    for s in np.arange(CENAS[k] + a, CENAS[k] + b, passo):
        m.bate(float(s), m.tiro(0.03, 2200, 90, 0.3), 0.035)
m.bate(CENAS[9] + 0.3, m.tiro(0.5, 440, 4, 0.0), 0.12)
m.bate(CENAS[10] + 3.0, m.tiro(0.8, 90, 5, 0.0, 200), 0.28)
# Chegada ao Chuí (11): fanfarra curta e pulinho
for n, f in enumerate([523, 659, 784, 1047]):
    m.bate(CENAS[11] + 1.7 + n * 0.17, m.tiro(0.5, f, 3, 0.0), 0.15)
# Só na imaginação (12): plim de dúvida; sol (13): zumbido quente e a lesma se encolhendo
m.bate(CENAS[12] + 0.3, m.tiro(0.5, 1568, 4, 0.0), 0.11)
m.ruido(200, 900, [(0, 0), (CENAS[13], 0), (CENAS[13] + 0.3, 0.03), (CENAS[14] - 0.3, 0.03), (CENAS[14], 0), (D, 0)])
m.bate(CENAS[13] + 1.4, m.tiro(0.3, 320, 14, 0.6, 180), 0.14)
# Revelação final (15): batida grave; loop (16): plim final
m.bate(CENAS[15] + 0.2, m.tiro(0.7, 90, 6, 0.0, 200), 0.3)
m.bate(CENAS[16] + 0.1, m.tiro(0.6, 1568, 4, 0.0), 0.12)
m.salvar(Path(__file__).parent.parent)
