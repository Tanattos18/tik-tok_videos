"""Sons do airbag: batida de carro, estouro, rasgo de pano, zap elétrico e chiado de queima reais (CC0, Openverse;
créditos em sons/biblioteca/creditos.json) + sintetizados (zumbido do relógio em câmera lenta, rebobinar, pulso, sopros).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/airbag/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 88
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 4.86, 7.27, 10.55, 14.65, 19.85, 24.39, 29.77, 32.9, 37.51, 40.81, 43.56, 48.62, 54.55, 58.69, 64.01, 68.5, 73.59, 78.0, 82.78]


def quando(w, depois):
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


bate = quando("bate", LIN[3] - 0.05)
decide = quando("decide", LIN[6] - 0.05)
espoleta = quando("espoleta", LIN[9] - 0.05)
queimam = quando("queimam", LIN[10] - 0.05)
rasga = quando("rasga", LIN[14] - 0.05)
furinhos = quando("furinhos", LIN[17] - 0.05)
trinta2 = quando("trinta", LIN[19] - 0.05)

m = Mix(DUR, 16)
# Zumbido grave de "câmera lenta" o tempo todo
m.tom(55, [(0, .03), (DUR, .03)])
m.ruido(60, 400, [(0, .04), (bate, .04), (bate + .3, .1), (bate + 3, .05), (DUR, .04)])
# Rebobinar (bolsa voltando para dentro) no começo e no fim
for a, b in [(LIN[2] + .3, LIN[3] - .2), (LIN[19], LIN[19] + .9)]:
    n = int((b - a) * m.sr)
    q = np.linspace(0, 1, n)
    m.bate(a, np.sin(2 * np.pi * np.cumsum(900 - 700 * q) / m.sr) * np.hanning(n) * .5 + m.faixa(800, 5000, n) * np.hanning(n) * .3, .5)
# A batida (real), em câmera lenta: grave e arrastada
m.bate(bate - .05, m.amostra("batida-carro-6fe536b2.mp3", dur=2.5), .7)
m.bate(bate, m.tiro(1.2, 50, 3, .4, 30), .6)
# Decisão da central e pulso pelo cabo
zap = m.amostra("zap-0949f756.mp3")
m.bate(decide, zap, .5)
m.bate(LIN[7] + .2, zap, .45)
m.tom(np.linspace(300, 1400, m.n), [(0, 0), (LIN[7] + .2, 0), (LIN[7] + .4, .05), (LIN[8] - .4, .05), (LIN[8], 0), (DUR, 0)])
# Fio esquentando, espoleta estoura, pastilhas chiando
m.tom(2200, [(0, 0), (espoleta - 1.6, 0), (espoleta - .2, .03), (espoleta + .2, 0), (DUR, 0)])
m.bate(espoleta + .3, m.amostra("estouro-55f51151.mp3"), .7)
chiado = m.amostra("queima-faisca-27f7db7f.mp3", ini=30, dur=LIN[14] - queimam)
m.bate(queimam, chiado * np.linspace(1, .5, len(chiado)), .35)
m.ruido(300, 3000, [(0, 0), (queimam, 0), (queimam + .5, .08), (LIN[13], .08), (LIN[14], 0), (DUR, 0)])
# Tampa rasga e a bolsa explode para fora
m.bate(rasga + .1, m.amostra("rasgo-pano-7b73a3be.mp3"), .6)
m.bate(rasga + .3, m.amostra("explosao-bd7a9db4.mp3", dur=2), .5)
m.sopro(rasga + .3, .3, 2.0)
# Gás saindo pelos furos
m.ruido(1500, 6000, [(0, 0), (LIN[17], 0), (furinhos, .1), (LIN[18] + 1, .05), (LIN[18] + 2, 0), (DUR, 0)])
# Final: enche de novo
m.sopro(trinta2 + .3, .25, 1.6)
# Sopros nos cortes de cena
for s in [LIN[5], LIN[7], LIN[8], LIN[14]]:
    m.sopro(s - .3, .14, .8)
m.salvar(PASTA)
