"""Efeitos do vídeo "airbus-a380" (sintetizados; nada de terceiros). Uso: a partir de canais/akylla/videos/airbus-a380:
PYTHONPATH=../../base python -I sons/efeitos.py  (grava public/sons.wav)"""
import json
import math
import sys
from pathlib import Path

import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "base"))
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
tr = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
D = math.ceil((tr[-1]["end"] + 1.4) * 30) / 30
C = [0, 5.58, 10.05, 14.13, 17.62, 24.01, 30.07, 35.02, 39.6, 43.54, 48.07, 53.39]
# cortes de câmera dentro das cenas (mesmos de src/camera.ts)
extra = [1.5, 3.0, 4.3, 7.2, 8.7, 12.0, 13.15, 15.4, 16.5, 19.77, 21.4, 22.7, 25.4, 26.95, 28.4, 31.98, 33.5, 36.2, 37.8, 41.5, 42.6, 44.8, 46.1, 49.95, 51.55, C[11] + 1.3, C[11] + 2.6]
m = Mix(D, 17)

# Whoosh em cada corte (o "chicote" da tela)
for c in C[1:] + extra:
    m.sopro(c - 0.12, 0.16, 0.35)

# Cama grave contínua (sem buracos de som): motor distante de caminhão, sempre presente, mais forte nas cenas de estrada
m.ruido(45, 420, [(0, 0.07), (C[1], 0.04), (C[3], 0.05), (C[5], 0.08), (C[7], 0.08), (C[9], 0.09), (C[10], 0.05), (C[11], 0.07), (D, 0.05)])
m.tom(np.full(m.n, 82.0), [(0, 0.03), (D, 0.03)])
# Mar e rio (ondas): do porto à ponte
m.ruido(150, 1400, [(0, 0), (C[2] + 1.8, 0), (C[2] + 2.6, 0.05), (C[3], 0.1), (C[4], 0.07), (C[5] - 0.5, 0.05), (C[5], 0.0), (D, 0)])
# Fábricas: martelos e batidas metálicas
for s in [C[1] + 0.5, C[1] + 1.1, 7.45, 7.9, 8.8, 9.3]:
    m.bate(s, m.tiro(0.18, 1500, 22, 0.4, 700), 0.22)
# "Não cabe": buzina de erro
m.tom(np.full(m.n, 160.0), [(0, 0), (C[2] + 0.75, 0), (C[2] + 0.8, 0.07), (C[2] + 1.3, 0.07), (C[2] + 1.35, 0), (D, 0)])
# Buzina do navio saindo do porto e chegando
for a in [13.2, 16.3]:
    m.tom(np.full(m.n, 110.0), [(0, 0), (a, 0), (a + 0.05, 0.1), (a + 0.9, 0.08), (a + 1.0, 0), (D, 0)])
# Gaivotas distantes (chirps) no mar
for s in [14.9, 15.8, 16.9, 18.4]:
    m.bate(s, m.tiro(0.22, 1900, 9, 0.1, 1300), 0.07)
# Cais de Langon: guindaste (ranger) e freio a ar do caminhão
m.tom(np.interp(m.tt, [C[5], C[5] + 1.4], [180, 260]), [(0, 0), (C[5], 0), (C[5] + 0.3, 0.04), (C[5] + 1.4, 0.04), (C[5] + 1.5, 0), (D, 0)])
m.ruido(2500, 9000, [(0, 0), (25.45, 0), (25.5, 0.14), (25.9, 0.04), (26.1, 0), (D, 0)])
# Régua dos 50 m e meio campo: "ding" e apito curto
m.bate(27.55, m.tiro(0.5, 1320, 4, 0.0, 1300), 0.2)
m.bate(28.4, m.tiro(0.6, 2300, 6, 0.1, 2100), 0.16)
# Viaduto: caminhão freia e para (chiado + baque), alerta
m.ruido(1500, 6000, [(0, 0), (C[6] + 0.2, 0), (C[6] + 0.3, 0.1), (C[6] + 0.9, 0.0), (D, 0)])
m.bate(C[6] + 0.9, m.tiro(0.4, 80, 8, 0.3, 50), 0.4)
m.tom(np.full(m.n, 420.0), [(0, 0), (31.0, 0), (31.02, 0.05), (31.2, 0.05), (31.22, 0), (31.35, 0.05), (31.55, 0.05), (31.57, 0), (D, 0)])
# Planta: traço da caneta se desenhando (rabisco) e plim quando fecha
m.ruido(2000, 5000, [(0, 0), (32.0, 0), (32.2, 0.03), (34.3, 0.03), (34.4, 0), (D, 0)])
m.bate(34.5, m.tiro(0.6, 1760, 4, 0.0, 1700), 0.18)
# Obras: escavadeira (motor + pancadas), poste caindo, bipes de ré
m.ruido(40, 300, [(0, 0), (C[7] + 0.6, 0), (C[7] + 1.0, 0.11), (37.8, 0.11), (38.3, 0.0), (D, 0)])
for s in np.arange(36.2, 37.6, 0.7):
    m.bate(float(s), m.tiro(0.2, 130, 14, 0.5, 70), 0.3)
m.bate(C[7] + 0.3, m.tiro(0.4, 220, 9, 0.4, 100), 0.3)
for s in np.arange(36.3, 37.9, 0.5):
    m.bate(float(s), m.tiro(0.12, 1000, 6, 0.0, 1000), 0.06)
# Asfalto novo: rolo compressor (zumbido grave) e buzina do comboio chegando
m.tom(np.full(m.n, 55.0), [(0, 0), (37.9, 0), (38.1, 0.08), (39.4, 0.08), (39.5, 0), (D, 0)])
# 240 km: barra crescendo (subida) e "ding" quando fecha
m.tom(np.interp(m.tt, [39.84, 41.4], [260, 700]), [(0, 0), (39.84, 0), (39.9, 0.05), (41.3, 0.05), (41.4, 0), (D, 0)])
m.bate(41.45, m.tiro(0.5, 1320, 4, 0.0, 1300), 0.2)
m.tom(np.interp(m.tt, [42.0, 42.9], [260, 520]), [(0, 0), (42.0, 0), (42.05, 0.04), (42.8, 0.04), (42.9, 0), (D, 0)])
m.bate(42.95, m.tiro(0.5, 1568, 4, 0.0, 1500), 0.18)
# Noite: grilos, sirene alternando, murmúrio da vila e comemoração
for s in np.arange(C[9], C[10], 0.09):
    m.bate(float(s), m.tiro(0.03, 4300, 40, 0.0, 4300), 0.012)
sir = np.where(np.sin(m.tt * 2 * math.pi * 1.1) > 0, 760.0, 960.0)
m.tom(sir, [(0, 0), (44.8, 0), (44.9, 0.05), (46.1, 0.05), (46.4, 0.0), (D, 0)])
m.ruido(300, 2400, [(0, 0), (45.8, 0), (46.5, 0.05), (47.6, 0.09), (48.0, 0.04), (D, 0)])
for s in np.sort(np.random.default_rng(5).uniform(46.8, 48.0, 14)):
    m.bate(float(s), m.tiro(0.16, 450 + 500 * np.random.default_rng(int(s * 100)).random(), 20, 0.5, 350), 0.07)
# Calendário: tique-taque dos anos
for s in np.arange(C[10] + 0.15, C[10] + 1.8, 0.1):
    m.bate(float(s), m.tiro(0.03, 2600, 90, 0.4), 0.09)
# 251 aviões chegando: plim por avião contado (subindo de tom aos poucos)
for i, s in enumerate(np.linspace(50.75, 52.55, 22)):
    m.bate(float(s), m.tiro(0.12, 700 + 25 * i, 24, 0.0, 700 + 25 * i), 0.07)
m.bate(52.6, m.tiro(0.7, 1318, 3, 0.0, 1280), 0.16)
# Final: plim do comentário e fecho que emenda no começo
m.bate(C[11] + 0.1, m.tiro(0.5, 988, 4, 0.0, 960), 0.12)
m.salvar(AQUI)
