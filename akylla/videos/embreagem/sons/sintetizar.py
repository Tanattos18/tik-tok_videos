"""Sons da embreagem: marcha lenta, pedal e motor desligando reais (CC0, Openverse; créditos em sons/biblioteca/creditos.json)
+ sintetizados (escorregão do disco, tranco, sopros nos cortes).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/embreagem/sons/sintetizar.py"""
import json
from pathlib import Path

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 86
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0, 4.18, 8.96, 10.89, 15.78, 20.96, 25.57, 31.68, 37.22, 41.41, 45.6, 50.88, 54.87, 59.64, 65.03, 70.38, 75.32, 79.94]


def quando(w, depois):
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


pisa = quando("pisa", LIN[8] - 0.05)
soltar = quando("soltar", LIN[11] - 0.05)
gruda = quando("uma", LIN[14]) + 0.15

m = Mix(DUR, 21)
# Marcha lenta real em loop, baixa; some quando o motor apaga e volta no corte seguinte
m.fundo("motor-lenta-56f2dff2.mp3", [(0, .2), (gruda, .2), (gruda + .35, 0), (LIN[16] - .01, 0), (LIN[16] + .3, .2), (DUR - 1.5, .2), (DUR, .12)], ini=8)
# Motor morrendo (real) no tranco
m.bate(gruda + 0.05, m.amostra("motor-desliga-88ee76d7.mp3", dur=3.0), .9)
tranco = m.tiro(.5, 55, 7, .55, 30)
m.bate(gruda, tranco, 1.0)
# Pedal (real): pisar, soltar devagar, pisar com o carro parado, soltar de uma vez
ped = m.amostra("pedal-embreagem-a47c5b22.mp3")
for s, g in [(pisa, .55), (soltar + .3, .4), (LIN[13] + .4, .5), (gruda - .05, .6)]:
    m.bate(s, ped, g)
# Escorregão do disco: chiado de atrito enquanto esquenta
m.ruido(1800, 6000, [(0, 0), (soltar + 1.3, 0), (soltar + 2.4, .12), (LIN[12] + 2.4, .12), (LIN[12] + 3.6, 0), (gruda, 0), (gruda + .1, .2), (gruda + .6, 0), (LIN[16] + .3, 0), (LIN[16] + 1.5, .16), (LIN[17] + .6, .16), (LIN[17] + 2, 0), (DUR, 0)])
m.ruido(300, 1200, [(0, 0), (soltar + 1.3, 0), (soltar + 2.4, .08), (LIN[12] + 3.6, 0), (LIN[16] + .3, 0), (LIN[16] + 1.5, .1), (LIN[17] + 2, 0), (DUR, 0)])
# Peças se separando e voltando; cortes
for s in [9.3, 31.0, LIN[13] - .3, LIN[16] - .3]:
    m.sopro(s, .16, .8)
clique = m.tiro(.12, 900, 40, .6)
m.bate(33.0, clique, .5)
m.salvar(PASTA)
