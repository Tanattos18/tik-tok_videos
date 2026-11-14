"""Sons do turbo: marcha lenta, turbo de trator em lenta e carro acelerando reais (CC0, Openverse; créditos em
sons/biblioteca/creditos.json) + sintetizados (assobio do turbo que acompanha o giro, sopro do gás, wastegate,
explosões abafadas, sopros nos cortes).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/turbo/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 79
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 5.78, 9.77, 11.43, 16.28, 21.43, 26.47, 31.09, 34.7, 40.07, 43.91, 48.21, 53.35, 59.18, 66.16, 71.98]


def quando(w, depois):
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


atraso = quando("atraso", LIN[14] - 0.05)
pisa = quando("pisa", LIN[14] - 0.05)
giro = quando("giro", LIN[14] - 0.05)
explosao = quando("explosão", LIN[10] - 0.05)
desvio = quando("desvio", LIN[13] - 0.05)

m = Mix(DUR, 15)
# Motor ligado (real), baixo o tempo todo
m.fundo("motor-lenta-56f2dff2.mp3", [(0, .14), (LIN[3], .14), (LIN[3] + 1, .2), (LIN[4], .14), (LIN[9], .14), (LIN[9] + 1, .2), (LIN[12], .12), (DUR - 1.5, .14), (DUR, .1)], ini=8)
# Turbo em lenta (real) como textura de metal girando
m.fundo("turbo-lenta-6c0ddbc4.mp3", [(0, .1), (LIN[12], .08), (LIN[14], .08), (DUR, .08)], ini=2)

# Assobio do turbo: frequência e volume seguem o giro (cai no atraso, sobe quando o gás chega)
tt = m.tt
fator = np.ones_like(tt)
cai = np.clip((tt - (atraso - .2)) / 1.0, 0, 1)
sobe = np.clip((tt - (pisa + .6)) / max(.5, giro + 1.6 - (pisa + .6)), 0, 1)
dentro = (tt >= LIN[14] - .3) & (tt < LIN[15])
fator[dentro] = (1 - .85 * cai[dentro]) + (.95 / .75) * sobe[dentro] * cai[dentro]
freq = 2600 + 2400 * np.clip(fator, 0, 1.4)
vol = .035 * np.clip(fator, .2, 1.4)
m.x += np.sin(2 * np.pi * np.cumsum(freq) / m.sr) * vol
m.x += np.sin(2 * np.pi * np.cumsum(freq * 1.5) / m.sr) * vol * .35
# Sopro do gás quente passando
m.ruido(150, 900, [(0, .05), (LIN[3], .05), (LIN[3] + 1, .1), (LIN[5], .05), (DUR, .05)])
# Pisada fundo: carro acelerando (real)
m.bate(pisa + .2, m.amostra("carro-acelera-dda3987f.mp3", dur=4.5), .55)
# Explosões abafadas nos cilindros
for k in range(4):
    m.bate(explosao + k * .3, m.tiro(.25, 70, 16, .5, 40), .5)
# Wastegate abrindo: chiado curto
m.ruido(2500, 7000, [(0, 0), (desvio, 0), (desvio + .15, .12), (desvio + 1.2, .05), (LIN[14] - .5, 0), (DUR, 0)])
clique = m.tiro(.1, 1100, 45, .6)
m.bate(desvio, clique, .45)
# Carcaça abrindo, fechando e cortes de cena
for s in [LIN[1] + .6, LIN[2] + .4]:
    m.sopro(s, .14, 1.0)
    m.bate(s + .9, clique, .35)
for s in [LIN[12] - .3, LIN[13] - .3, LIN[15] - .3]:
    m.sopro(s, .16, .8)
m.salvar(PASTA)
