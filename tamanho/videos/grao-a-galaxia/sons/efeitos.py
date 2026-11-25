"""Efeitos do grao-a-galaxia (sintetizados; nada de terceiros). Uso (a partir de videos/grao-a-galaxia): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
w = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
D = np.ceil((w[-1]["end"] + 1.4) * 30) / 30
m = Mix(float(D), 5)
CORTES = [1.3, 2.58, 3.7, 4.83, 7.87, 9.3, 11.12, 12.5, 13.85, 15.0, 16.16, 17.6, 19.05, 20.5, 22.04, 24.0, 26.98, 28.4, 30.09, 31.6, 32.9,
          34.51, 36.2, 38.49, 42.01, 44.0, 45.33, 47.0, 48.24, 49.8, 51.22, 53.2, 55.16, 56.4, 57.4]
# Whoosh em cada corte (o "chicote" da tela)
for c in CORTES:
    m.sopro(c - 0.12, 0.16, 0.35)
# Recuo do zoom: sopro longo e crescente nas viradas de escala (grão -> mão, Terra -> Sol, Sistema Solar, galáxia)
for c in (4.83, 16.16, 34.51, 42.01):
    m.sopro(c - 0.1, 0.22, 1.4)
# Pop do grão aparecendo (início) e tique ao contar bilhões
m.bate(0.3, m.tiro(0.25, 1800, 14, 0.1), 0.25)
for i, s in enumerate(np.arange(14.1, 15.8, 0.085)):
    m.bate(float(s), m.tiro(0.03, 2400 + 15 * i, 90, 0.4), 0.1)
# O Brasil acende (plim) e a Terra gira (zumbido grave leve)
m.bate(16.5, m.tiro(0.8, 1319, 4, 0.0), 0.22)
m.bate(16.58, m.tiro(0.8, 1760, 4, 0.0), 0.16)
m.ruido(40, 220, [(0, 0), (22.0, 0), (22.6, 0.05), (29.6, 0.05), (30.1, 0)] + [(float(D), 0)])
# "Sumiu": o brilho do grão apaga (queda de tom)
m.bate(28.2, m.tiro(0.9, 1500, 3, 0.0, 200), 0.22)
# Sol: ronco grave que cresce
m.tom(np.interp(m.tt, [30.0, 34.5], [48, 62]), [(0, 0), (30.0, 0), (30.6, 0.08), (34.0, 0.08), (34.6, 0)] + [(float(D), 0)])
# Voyager: bipes de sonda a cada 0,5 s enquanto viaja
for s in np.arange(38.7, 41.9, 0.5):
    m.bate(float(s), m.tiro(0.12, 1250, 14, 0.0), 0.16)
# Galáxia: acorde grave e estrelas cintilando (tinidos agudos aleatórios)
m.tom(np.full(m.n, 55.0), [(0, 0), (45.2, 0), (46.0, 0.09), (55.0, 0.09), (56.0, 0)] + [(float(D), 0)])
for s in np.arange(48.4, 51.0, 0.11):
    m.bate(float(s + m.rng.random() * 0.05), m.tiro(0.4, 2200 + m.rng.random() * 1800, 9, 0.05), 0.07)
# A razão: impacto grave e tique do contador
m.bate(51.7, m.tiro(0.9, 70, 7, 0.6, 40), 0.9)
for i in range(20):
    m.bate(51.7 + 1.6 * (i / 20) ** 0.9, m.tiro(0.1, 1700 + i * 40, 22, 0.25), 0.14)
# Volta ao grão: plim final
m.bate(56.9, m.tiro(0.9, 2093, 4, 0.0), 0.2)
m.salvar(AQUI)
