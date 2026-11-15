"""Sons do carro elétrico: zumbido do motor que acompanha a velocidade (sintetizado), cliques reais de relé e solenoide
(CC0, Openverse; créditos em sons/biblioteca/creditos.json), chiado do inversor, sopros nos cortes.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/carro-eletrico/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 80
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 4.607, 8.251, 10.32, 16.197, 21.774, 26.98, 33.32, 38.699, 44.218, 49.088, 55.023, 59.106, 65.412, 70.166, 73.474]


def quando(w, depois):
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


hora = quando("hora", LIN[9] - 0.05)
pe = quando("pé", LIN[11] - 0.05)
tt_ = None
m = Mix(DUR, 21)
tt = m.tt


def liso(x, a, b):
    y = np.clip((x - a) / (b - a), 0, 1)
    return y * y * (3 - 2 * y)


# Velocidade (mesma curva do vídeo)
rev = 0.5 + 1.1 * liso(tt, hora - .3, hora + 1.3) - 1.1 * liso(tt, pe + .2, pe + 4.2) + .05 * liso(tt, LIN[13] + 2, LIN[14])
# Zumbido do motor elétrico: sobe com a velocidade
freq = 160 + 330 * rev
vol = .028 + .03 * rev
fase = 2 * np.pi * np.cumsum(freq) / m.sr
m.x += (np.sin(fase) + .4 * np.sin(2 * fase) + .2 * np.sin(3 * fase)) * vol * .6
# Chiado fino do inversor (chaveamento), mais forte quando ele é citado
chia = .006 + .02 * np.clip(liso(tt, LIN[6], LIN[6] + .6) - liso(tt, LIN[6] + 5, LIN[6] + 6), 0, 1)
m.x += np.sin(2 * np.pi * np.cumsum(5200 + 900 * rev) / m.sr) * chia
# Rodagem leve
m.ruido(60, 500, [(0, .02), (hora, .03), (hora + 1.3, .07), (pe + .2, .07), (pe + 4, .03), (DUR, .02)])
# Contator da bateria fechando ao abrir o carro, cliques do inversor
m.bate(LIN[2] + .3, m.amostra("rele-2830a92e.mp3", dur=.8), .5)
m.bate(LIN[6] + .1, m.amostra("solenoide-5e58efbf.mp3", dur=.6), .35)
m.bate(LIN[11] + .3, m.amostra("rele-2830a92e.mp3", dur=.8), .4)
# Regeneração: zumbido que cai e brilho verde
m.tom(900, [(0, 0), (pe + .3, 0), (pe + 1.0, .012), (LIN[14] + 1.5, .012), (LIN[14] + 3, 0), (DUR, 0)])
# Cortes de cena
for s in [LIN[3], LIN[4], LIN[5], LIN[7], LIN[8], LIN[9], LIN[10], LIN[11], LIN[13], LIN[14]]:
    m.sopro(s - .3, .14, .8)
m.salvar(PASTA)
