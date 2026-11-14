"""Sons da panela de pressão: chiado real da panela (CC0, Openverse; créditos em sons/biblioteca/creditos.json)
na cozinha e na válvula, bolhas reais na panela aberta, vapor soltando real na válvula de segurança, fogão a gás
real ao desligar; chama, pressão e sopros sintetizados.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/panela-pressao/sons/sintetizar.py"""
import json
from pathlib import Path

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 76
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = json.loads((PASTA / "src" / "tempos.json").read_text(encoding="utf-8"))["LINHAS"]


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


C1, C2, C3 = LIN[3] - .15, LIN[11] - .1, LIN[16] - .1
feche = quando("feche", 5)
preso = quando("preso", 5)
cento = quando("cento", 8)
levanta = quando("levanta", 12)
de_novo = quando("levanta", 13)
chiado = quando("chiado", 14)
entupir = quando("entupir", 15)
solta = quando("solta", 15)
desligue = quando("desligue", 16)
espere = quando("espere", 16)

m = Mix(DUR, 17)
# Cozinha: panela chiando de verdade (abertura e volta no fim até o fogo apagar)
m.fundo("panela-chiando-00e50f85.mp3", [(0, .3), (C1 - .4, .3), (C1 + .2, 0), (C3 - .2, 0), (C3 + .4, .26), (desligue + .4, .24), (espere + 1.6, 0), (DUR, 0)])
# Chama do gás (sintetizada): rumor grave em todas as cenas com fogo
m.ruido(60, 500, [(0, .1), (C2 - .3, .1), (C2, 0), (C3, 0), (C3 + .4, .08), (desligue + .4, .08), (desligue + 1.0, 0), (DUR, 0)])
# Panela aberta: bolhas reais; somem quando a pressão sobe e voltam mansas perto dos 120 °C
m.fundo("panela-bolhas-d815f669.mp3", [(0, 0), (C1, 0), (C1 + .6, .32), (preso, .3), (preso + 2.5, .04), (cento + .4, .04), (cento + 2, .16), (C2 - .3, .16), (C2, 0), (DUR, 0)])
# Pressão subindo (zumbido grave que cresce e fica)
m.tom(70, [(0, 0), (preso, 0), (cento + .4, .06), (C2 - .2, .05), (C2, 0), (DUR, 0)])
m.ruido(300, 1500, [(0, 0), (preso, 0), (cento + .4, .05), (C2, 0), (DUR, 0)])
# Válvula: dois sopros lentos (peso levantando) e depois o chiado contínuo
pss = m.amostra("panela-chiando-00e50f85.mp3", ini=8, dur=1.0)
m.bate(levanta, pss, .5)
m.bate(de_novo, pss, .45)
tic = m.tiro(.04, 2600, 80, .5)
for t in (levanta + .9, de_novo + .8):
    m.bate(t, tic, .3)
m.fundo("panela-chiando-00e50f85.mp3", [(0, 0), (chiado - .3, 0), (chiado + .2, .34), (entupir - .3, .32), (entupir + .1, 0), (DUR, 0)], ini=12)
# Válvula de segurança soltando (real)
m.bate(solta + .1, m.amostra("panela-soltando-f0abf392.mp3", ini=.5, dur=2.8), .5)
# Fogão: clique do botão ao desligar (real, estalo do botão)
m.bate(desligue + .2, m.amostra("fogao-gas-65d76f16.mp3", ini=2.9, dur=1.2), .45)
# Cortes
for s in [C1, C2, C3]:
    m.sopro(s - .3, .16, .8)
m.salvar(PASTA)
