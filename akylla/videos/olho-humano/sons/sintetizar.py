"""Sons do olho humano, todos sintetizados (sem arquivo externo): tapete suave, sopro em cada peça nova, 'tic' da íris,
estalinhos elétricos no nervo e pulso grave no cérebro. Tempos vêm das palavras do transcript.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/olho-humano/sons/sintetizar.py"""
import json
import math
import re
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
P = json.load(open(PASTA / "public" / "transcript.json", encoding="utf8"))
DUR = math.ceil((P[-1]["end"] + 0.3 + 1.2) * 10) / 10


def Q(w, n=0):
    m = [p for p in P if re.sub(r"[.,!?;:]", "", p["text"].lower()) == w]
    return m[min(n, len(m) - 1)]["start"]


m = Mix(DUR, 30)
m.ruido(60, 500, [(0, .02), (DUR, .02)])
m.tom(196, [(0, 0), (3, .018), (DUR - 3, .018), (DUR, 0)])
m.tom(293.7, [(0, 0), (5, .01), (DUR - 3, .01), (DUR, 0)])
for w, n in [("córnea", 0), ("íris", 0), ("cristalino", 0), ("vítreo", 0), ("retina", 0), ("nervo", 0), ("cérebro", 2)]:
    m.sopro(Q(w, n) - 0.3, .14, .6)
tic = m.tiro(.05, 1800, 90, .3)
for w, n in [("fecha", 1), ("abre", 1), ("perto", 0), ("longe", 0)]:
    m.bate(Q(w, n), tic, .12)
est = m.tiro(.02, 3200, 300, .6)
rng = np.random.default_rng(5)
for s in np.arange(Q("elétrico"), Q("fração"), 0.16):
    m.bate(s + rng.random() * 0.1, est, .05 * (0.5 + rng.random()))
pulso = m.tiro(.5, 70, 7, .05)
m.bate(Q("desvira", 1), pulso, .5)
m.bate(Q("pé"), pulso, .35)
m.salvar(PASTA)
print("ok", DUR)
