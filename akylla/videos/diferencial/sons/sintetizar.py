"""Sons do diferencial: pneu chiando (patina no gelo), motor em marcha lenta e clique de chave reais (CC0, Openverse; créditos em
sons/biblioteca/creditos.json) + sintetizados (ronco do chão, tique de cada dente da coroa, zumbido das engrenagens, sopros).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/diferencial/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 90
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 4.31, 8.38, 12.31, 17.49, 20.87, 25.59, 29.63, 34.45, 39.17, 42.61, 46.97, 50.52, 55.93, 58.8, 62.86, 68.89, 73.32, 79.21, 84.98]
A = [(0, LIN[4]), (LIN[14], LIN[15]), (LIN[17], LIN[18]), (LIN[19], DUR)]  # mundo A (carro)
B = [(LIN[4], LIN[14]), (LIN[15], LIN[17]), (LIN[18], LIN[19])]  # mundo B (diferencial)


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


patina = quando("patina", 15)
auto = quando("autoblocantes", 16)
girar = quando("girar", 11)

m = Mix(DUR, 21)
motor = m.amostra("motor-lenta-56f2dff2.mp3", ini=2, dur=40)
clique = m.amostra("chave-clique-88d6dd16.mp3")
# Mundo A: motor baixo e ronco do pneu no asfalto
for a, b in A:
    seg = np.tile(motor, int(np.ceil((b - a) * m.sr / len(motor))) + 1)[: int((b - a) * m.sr)]
    env = np.minimum(1, np.minimum(np.arange(len(seg)) / (0.3 * m.sr), (len(seg) - np.arange(len(seg))) / (0.3 * m.sr)))
    m.bate(a, seg * env, 0.16)
    m.ruido(60, 900, [(0, 0), (a, 0), (a + .3, .06), (b - .3, .06), (b, 0), (DUR, 0)])
    m.ruido(2500, 7000, [(0, 0), (a, 0), (a + .3, .02), (b - .3, .02), (b, 0), (DUR, 0)])
# Mundo B: tique de cada dente da coroa (11,5 por segundo) + zumbido grave das engrenagens
for a, b in B:
    t = a
    while t < b:
        m.bate(t, m.tiro(.025, 1800, 140, .12), .055)
        t += 1 / 11.5
    m.ruido(120, 900, [(0, 0), (a, 0), (a + .4, .035), (b - .4, .035), (b, 0), (DUR, 0)])
    m.tom(180, [(0, 0), (a, 0), (a + .5, .018), (b - .5, .018), (b, 0), (DUR, 0)])
# Satélites começam a girar: cliques mais agudos
t = girar
while t < LIN[14]:
    m.bate(t, m.tiro(.02, 3200, 200, .15), .03)
    t += 1 / 9
# Cliques em cada peça apresentada
for s in [quando("pinhão", 5), quando("coroa", 5), quando("gaiola", 6), quando("satélites", 6), quando("laterais", 7)]:
    m.bate(s, clique, .35)
# Patina no gelo: pneu chiando enquanto a roda gira solta
chiado = m.amostra("pneu-chiando-de4f3e1c.mp3", ini=1.0, dur=LIN[16] - patina + 1.5)
m.bate(patina, chiado * np.linspace(1, .5, len(chiado)), .5)
# Autoblocante: trava com clique
m.bate(auto + .2, clique, .5)
m.bate(auto + .2, m.tiro(.08, 140, 50, .3), .35)
# Sopros nos cortes
for s in [LIN[3], LIN[4], LIN[14], LIN[15], LIN[17], LIN[18], LIN[19]]:
    m.sopro(s - .3, .14, .8)
m.salvar(PASTA)
