"""Sons do chuveiro elétrico: água real do chuveiro (CC0, Openverse; créditos em sons/biblioteca/creditos.json)
nos dois banhos + clique da chave real + sibilo de queimação real; zumbido da rede, fluxo e sopros nos cortes.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/chuveiro-eletrico/sons/sintetizar.py"""
import json
from pathlib import Path

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 79
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 5.545, 10.045, 11.86, 14.855, 21.16, 25.915, 31.19, 32.866, 37.598, 41.044, 45.938, 50.877, 53.942, 57.736, 62.965, 67.129, 71.131, 73.976]


def quando(w, depois):
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


chave = quando("chave", LIN[8] - 0.05) + 0.5
vermelho = quando("vermelho", LIN[14] - 0.05)
queima = quando("queimada", LIN[15] - 0.05)

m = Mix(DUR, 14)
# Água do chuveiro (real): banho de abertura e banho final
m.fundo("chuveiro-agua-87af868e.mp3", [(0, .22), (LIN[2] - .4, .22), (LIN[2] + .6, 0), (LIN[16] - .3, 0), (LIN[16] + .8, .22), (DUR, .18)])
# Fluxo passando sobre a resistência (sintetizado, dentro do tubo)
m.ruido(300, 2400, [(0, 0), (LIN[3], 0), (LIN[3] + 1, .12), (LIN[6], .14), (LIN[6] + 4.4, .1), (LIN[7], 0), (LIN[13], 0), (LIN[13] + .5, .04), (LIN[14] + .4, 0), (LIN[16], 0), (LIN[16] + .8, .1), (DUR - .5, .08), (DUR, 0)])
# Zumbido da rede (50 Hz + harmônico) enquanto a resistência trabalha
m.tom(50, [(0, 0), (LIN[4] - .2, 0), (LIN[4] + .5, .07), (LIN[15] + 1.5, .07), (LIN[15] + 2.2, 0), (LIN[16], 0), (LIN[16] + .6, .06), (DUR - .8, .06), (DUR, 0)])
m.tom(100, [(0, 0), (LIN[4] - .2, 0), (LIN[4] + .5, .045), (LIN[15] + 1.5, .045), (LIN[15] + 2.2, 0), (LIN[16], 0), (LIN[16] + .6, .04), (DUR - .8, .04), (DUR, 0)])
# Clique da chave (real): entra no momento do giro
clique = m.amostra("chave-clique-88d6dd16.mp3")
m.bate(chave, clique, .8)
m.bate(chave + 1.9, m.amostra("chave-clique-88d6dd16.mp3", ini=.15, dur=.7), .55)
# Queimação: sibilo real + estalos sintetizados
m.bate(vermelho, m.amostra("queimando-75e910b5.mp3", dur=1.0), .5)
m.ruido(2000, 7000, [(0, 0), (LIN[14], 0), (LIN[14] + .8, .16), (LIN[15], .14), (LIN[15] + 1.2, .05), (LIN[15] + 2, 0), (DUR, 0)])
estalo = m.tiro(.09, 1600, 55, .8)
for i in range(6):
    m.bate(LIN[14] + .6 + i * .8, estalo, .35)
# Cortes
for s in [LIN[2] - .3, LIN[3] - .3, LIN[7] - .3, LIN[13] - .3, LIN[16] - .3]:
    m.sopro(s, .16, .8)
m.salvar(PASTA)
