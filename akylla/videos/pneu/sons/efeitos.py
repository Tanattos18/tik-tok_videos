"""Efeitos do pneu (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py  (a partir de videos/pneu)"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
pal = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
def quando(txt, de=0.0):
    return next((p["start"] for p in pal if p["start"] >= de and p["text"].lower().startswith(txt)), de)
CENAS = [0, 2.9, 6.88, 9.48, 11.29, 15.82, 18.87, 21.2, 25.81, 29.22, 32.45, 35.0, 37.5]
CORTES = [1.45, 2.9, 4.6, 6.88, 8.23, 9.48, 11.29, 12.94, 14.39, 15.82, 16.87, 18.87, 21.2, 22.2, 23.2, 24.1, 25.81, 27.41, 29.22, 30.62, 32.45, 33.8, 35.0, 36.25, 37.5, 38.95]
D = pal[-1]["end"] + 1.2
m = Mix(D, 17)
for c in CORTES:
    m.sopro(c - 0.12, 0.14, 0.35)  # chicote em cada corte
# 0: calor do asfalto (chiado fino), pneu
m.ruido(2500, 7000, [(0, 0.03), (CENAS[1] - 0.2, 0.03), (CENAS[1], 0), (D, 0)])
# 1: borracha derretendo (bolhas moles)
for s in np.arange(CENAS[1] + 0.6, CENAS[2] - 0.2, 0.28):
    m.bate(float(s + m.rng.random() * 0.1), m.tiro(0.12, 220 + m.rng.random() * 160, 18, 0.1, 120), 0.2)
# 2/3: tristeza, grade da cela
m.bate(CENAS[2] + 0.2, m.tiro(0.6, 392, 3, 0.0, 370), 0.18)
m.bate(CENAS[2] + 0.7, m.tiro(0.9, 330, 3, 0.0, 300), 0.18)
m.bate(CENAS[3] + 0.1, m.tiro(0.35, 140, 12, 0.7, 70), 0.6)  # a grade fecha
m.bate(CENAS[3] + 0.25, m.tiro(0.5, 1800, 9, 0.2), 0.14)
# 4: plim da ideia, queda no fogão, chiado, estalos
ideia = quando("até", CENAS[4]) + 0.0
m.bate(ideia + 0.1, m.tiro(0.9, 1568, 4, 0.0), 0.22)
cai = quando("derrubou", CENAS[4])
m.bate(cai + 0.5, m.tiro(0.25, 110, 14, 0.5, 70), 0.55)
m.ruido(1500, 6000, [(0, 0), (cai + 0.5, 0), (cai + 0.7, 0.08), (CENAS[5] - 0.2, 0.06), (CENAS[5], 0), (D, 0)])
for s in np.arange(cai + 0.9, CENAS[5] - 0.2, 0.3):
    m.bate(float(s + m.rng.random() * 0.1), m.tiro(0.03, 2800, 90, 0.5), 0.1)
# 5: bola quicando (boing) e acerto
for s in np.arange(CENAS[5] + 0.05, CENAS[6] - 0.3, 0.62):
    m.bate(float(s), m.tiro(0.22, 190, 9, 0.1, 120), 0.5)
m.bate(CENAS[5] + 0.9, m.tiro(0.5, 2637, 6, 0.1), 0.15)
# 6/7: camadas: um plim por camada
for t0, f in [(quando("cintas", CENAS[7]), 1760), (quando("lonas", CENAS[7]), 1319), (quando("forro", CENAS[7]), 1047)]:
    m.bate(t0 - 0.05, m.tiro(0.6, f, 5, 0.0), 0.2)
m.bate(CENAS[6] + 0.9, m.tiro(0.5, 120, 10, 0.4, 80), 0.3)
# 8: prensa descendo, calor, vapor
m.tom(np.interp(m.tt, [CENAS[8] + 0.3, CENAS[8] + 1.9], [90, 60]), [(0, 0), (CENAS[8] + 0.3, 0), (CENAS[8] + 0.6, 0.06), (CENAS[8] + 1.9, 0.06), (CENAS[8] + 2.0, 0), (D, 0)])
m.bate(CENAS[8] + 1.95, m.tiro(0.3, 70, 12, 0.6, 50), 0.8)
m.ruido(2000, 8000, [(0, 0), (CENAS[8] + 2.0, 0), (CENAS[8] + 2.4, 0.09), (CENAS[9] - 0.2, 0.07), (CENAS[9], 0), (D, 0)])
# 9: ligações fechando (clique em cada ponte)
for i, s in enumerate(np.linspace(CENAS[9] + 0.7, CENAS[9] + 2.4, 14)):
    m.bate(float(s), m.tiro(0.1, 1500 + i * 60, 25, 0.2), 0.12)
m.bate(CENAS[9] + 2.5, m.tiro(0.7, 1319, 4, 0.0), 0.16)
# 10: moedas caindo
for s in np.linspace(CENAS[10] + 0.4, CENAS[10] + 2.3, 22):
    m.bate(float(s), m.tiro(0.15, 3000 + m.rng.random() * 900, 22, 0.2), 0.09)
m.bate(CENAS[10] + 0.1, m.tiro(0.7, 262, 3, 0.0, 220), 0.15)
# 11: estrada (carros passando) e 12: final
m.ruido(60, 500, [(0, 0), (CENAS[11], 0), (CENAS[11] + 0.4, 0.07), (CENAS[12] - 0.2, 0.07), (CENAS[12], 0), (D, 0)])
for s in (CENAS[11] + 0.8, CENAS[11] + 1.6):
    m.sopro(s, 0.2, 0.7)
m.bate(CENAS[12] + 0.2, m.tiro(0.6, 2093, 5, 0.0), 0.15)  # plim do comentário
m.salvar(AQUI)
print("sons ok", round(D, 2))
