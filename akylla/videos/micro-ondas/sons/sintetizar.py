"""Sons do micro-ondas: zumbido do transformador, magnetron, estalos, faíscas reais (CC0, Openverse; créditos em
sons/biblioteca/creditos.json) + sintetizados (zumbido, vibração das cavidades, chiado do calor, bipes finais).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/micro-ondas/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 89.3
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 6.147, 9.744, 14.383, 18.477, 23.533, 27.593, 33.019, 37.426, 42.586, 47.919, 52.951, 59.454, 62.761, 67.007, 72.838, 77.477, 82.729]


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


m = Mix(DUR, 41)
clique = m.amostra("chave-clique-88d6dd16.mp3", dur=0.3)
rele = m.amostra("rele-2830a92e.mp3", dur=0.5)
faisca = m.amostra("queima-faisca-27f7db7f.mp3", dur=1.5)

# porta e partida
m.bate(0.35, clique, 0.35)
m.bate(0.6, rele, 0.3)
# zumbido do transformador (60 Hz + harmônicos), liga na partida e segue até o fim
env = [(0, 0), (0.6, 0.0), (1.2, 0.05), (LIN[17] - 0.5, 0.05), (LIN[17], 0)]
m.tom(60, env)
m.tom(120, [(a, b * 0.6) for a, b in env])
m.tom(180, [(a, b * 0.25) for a, b in env])
# magnetron: zumbido agudo e vibração das cavidades
m.tom(1180, [(0, 0), (quando("cavidade", 5), 0), (quando("cavidade", 5) + 0.5, 0.012), (LIN[7], 0.012), (LIN[7] + 0.8, 0)])
fm = 220 + 40 * np.sin(2 * np.pi * 7 * m.tt)
m.tom(fm, [(0, 0), (LIN[3], 0), (LIN[3] + 0.8, 0.03), (LIN[7], 0.03), (LIN[7] + 0.6, 0)])
# onda na guia e câmara: chiado leve
m.ruido(2000, 7000, [(0, 0), (LIN[6] + 0.6, 0), (LIN[6] + 1.6, 0.03), (LIN[16] - 0.5, 0.03), (LIN[17] - 0.3, 0)])
# moléculas girando: pulsos no ritmo do campo (câmera lenta)
for t in np.arange(quando("campo", 11), LIN[13] - 0.4, 1 / 1.15):
    m.bate(t, m.tiro(0.25, 300, 12, 0.1), 0.12)
# atrito vira calor: chiado crescente
m.ruido(3500, 11000, [(0, 0), (quando("atrito", 12), 0), (quando("atrito", 12) + 1.5, 0.05), (LIN[13] + 1, 0.05), (LIN[13] + 3, 0)])
# prato girando
for a, b in [(0.6, 5.2), (LIN[14] + 0.5, LIN[14] + 4.6)]:
    m.ruido(120, 600, [(0, 0), (a, 0), (a + 0.6, 0.04), (b - 0.4, 0.04), (b, 0)])
# gelo: tique de cristal
m.bate(quando("gelo", 15), m.tiro(0.12, 2600, 40, 0.3), 0.18)
# garfo: faíscas reais + estalos sintetizados
tg = quando("garfo", 16)
tf = quando("faíscas", 16)
m.bate(tg, clique, 0.25)
m.bate(tf - 0.05, faisca, 0.5)
for i, d in enumerate([0.0, 0.18, 0.31, 0.55, 0.8, 1.05, 1.3]):
    m.bate(tf + d, m.tiro(0.07, 3200 + 300 * i, 60, 0.6), 0.22)
# fim: três bipes do micro-ondas
for d in [0.0, 0.55, 1.1]:
    t0 = LIN[17] + 1.0 + d
    m.tom(2000, [(0, 0), (t0, 0), (t0 + 0.02, 0.05), (t0 + 0.36, 0.05), (t0 + 0.4, 0)])
# sopros nos cortes
for s in LIN[1:]:
    m.sopro(s - 0.3, 0.12, 0.8)
m.salvar(PASTA)
