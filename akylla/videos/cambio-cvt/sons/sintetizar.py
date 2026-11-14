"""Sons do CVT: motor em marcha lenta, carro acelerando e clique de chave reais (CC0, Openverse; créditos em sons/biblioteca/creditos.json)
+ sintetizados (zumbido da correia, tique das pecinhas, sopro do óleo).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/cambio-cvt/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 91
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 4.39, 8.67, 12.87, 17.95, 22.02, 26.1, 30.36, 35.26, 42.7, 48.44, 53.58, 58.37, 64.51, 68.82, 73.53, 80.33, 86.37]
A = [(0, LIN[1]), (LIN[14], LIN[15]), (LIN[16], DUR)]
B = [(LIN[1], LIN[14]), (LIN[15], LIN[16])]


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


m = Mix(DUR, 31)
motor = m.amostra("motor-lenta-56f2dff2.mp3", ini=2, dur=40)
clique = m.amostra("chave-clique-88d6dd16.mp3")
for a, b in A:
    seg = np.tile(motor, int(np.ceil((b - a) * m.sr / len(motor))) + 1)[: int((b - a) * m.sr)]
    env = np.minimum(1, np.minimum(np.arange(len(seg)) / (0.3 * m.sr), (len(seg) - np.arange(len(seg))) / (0.3 * m.sr)))
    m.bate(a, seg * env, 0.16)
    m.ruido(60, 900, [(0, 0), (a, 0), (a + .3, .06), (b - .3, .06), (b, 0), (DUR, 0)])
m.bate(LIN[14] + .3, m.amostra("carro-acelera-dda3987f.mp3", dur=5.3), .45)
# Mundo B: tique das pecinhas (13 por segundo) + zumbido grave da correia
for a, b in B:
    t = a
    while t < b:
        m.bate(t, m.tiro(.02, 2600, 220, .1), .04)
        t += 1 / 13
    m.ruido(100, 800, [(0, 0), (a, 0), (a + .4, .035), (b - .4, .035), (b, 0), (DUR, 0)])
    m.tom(150, [(0, 0), (a, 0), (a + .5, .016), (b - .5, .016), (b, 0), (DUR, 0)])
# Cliques ao apresentar as peças
for s in [quando("polias", 1), quando("cones", 2), quando("entrada", 7), quando("pecinhas", 12), quando("anéis", 12), quando("limite", 15)]:
    m.bate(s, clique, .35)
# Óleo sob pressão: sopro com chiado
o = quando("óleo", 11)
m.ruido(800, 5000, [(0, 0), (o, 0), (o + .3, .05), (o + 3.0, .05), (o + 4.0, 0), (DUR, 0)])
m.bate(o, m.tiro(.15, 120, 40, .3), .3)
# Cones se movendo: rangido leve
for s in [quando("afastam", 4), quando("aproximam", 5)]:
    m.ruido(400, 2200, [(0, 0), (s, 0), (s + .2, .03), (s + 2.6, .03), (s + 3.2, 0), (DUR, 0)])
for s in LIN[1:2] + LIN[2:3] + [LIN[7], LIN[14], LIN[15], LIN[16]]:
    m.sopro(s - .3, .14, .8)
m.salvar(PASTA)
