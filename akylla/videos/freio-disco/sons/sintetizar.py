"""Sons do freio a disco: pedal, ar do servofreio, cliques, pop de bolhas reais (CC0, Openverse; créditos em
sons/biblioteca/creditos.json) + sintetizados (pressão no fluido, atrito das pastilhas, chiado do calor, ar nos canais, gotas).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/freio-disco/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 89.5
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 6.922, 11.619, 16.339, 20.329, 24.297, 28.45, 31.85, 36.489, 42.204, 47.792, 51.076, 56.097, 61.523, 68.126, 72.603, 77.531, 82.818]


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


m = Mix(DUR, 31)
pedal = m.amostra("pedal-embreagem-a47c5b22.mp3", dur=0.8)
ar = m.amostra("bomba-ar-893e7f96.mp3", dur=1.2)
clique = m.amostra("chave-clique-88d6dd16.mp3", dur=0.3)
pop = m.amostra("pop-7b1f829e.mp3", dur=0.4)

# janelas de aperto do pedal (iguais às da tela: [subida, descida])
APERTOS = [(0.45, 6.2), (LIN[1] + 1.6, LIN[2] - 0.6), (LIN[2] + 2.0, LIN[3] - 0.6), (LIN[3] + 1.9, LIN[4] - 0.5),
           (LIN[4] + 2.0, LIN[12] - 0.85), (LIN[13] - 0.85, quando("pedal", 13)), (LIN[14] + 0.6, LIN[14] + 2.9),
           (quando("bolha", 16) - 1.2, LIN[17] - 0.1), (LIN[17] + 1.7, DUR - 0.6)]
for a, b in APERTOS:
    m.bate(a, pedal, 0.35)
    m.bate(a + 0.1, m.tiro(0.25, 110, 14, 0.3), 0.25)
    m.bate(b, ar, 0.22)  # servofreio solta o ar
    m.bate(b, pedal, 0.18)
# vácuo do servofreio (frase 2)
m.ruido(300, 3000, [(0, 0), (quando("vácuo", 2) - 0.2, 0), (quando("vácuo", 2) + 0.3, 0.05), (LIN[3] - 0.3, 0.05), (LIN[3], 0)])
# fluido: pulsos graves de pressão ao longo do tubo
for t in np.arange(LIN[5], LIN[8], 0.55):
    m.bate(t, m.tiro(0.3, 90, 9, 0.1), 0.12)
# pastilhas encostando e atrito
m.bate(quando("pastilhas", 9), clique, 0.35)
m.ruido(900, 4500, [(0, 0), (quando("atrito", 10) - 0.2, 0), (quando("atrito", 10) + 0.4, 0.07), (LIN[11] + 1.5, 0.05), (LIN[11] + 3.0, 0)])
# calor: chiado agudo crescente e depois o sopro do ar nos canais
m.ruido(5000, 12000, [(0, 0), (LIN[11], 0), (quando("centenas", 11), 0.05), (LIN[12], 0.04), (LIN[12] + 2, 0)])
m.ruido(1500, 6000, [(0, 0), (quando("ventilados", 12), 0), (quando("canais", 12) + 0.2, 0.06), (LIN[13] - 0.4, 0.06), (LIN[13], 0)])
# vedação, desgaste: cliques
m.bate(quando("vedação", 13), clique, 0.3)
m.bate(quando("gasta", 14), clique, 0.3)
# gotas de água
for t in np.arange(quando("água", 15), LIN[16] - 0.8, 0.28):
    m.bate(t, m.tiro(0.06, 1400 + 400 * ((t * 7) % 1), 40, 0.05), 0.07)
# bolhas
bol = quando("bolha", 16)
for i, d in enumerate([0.0, 0.35, 0.7, 1.05]):
    m.bate(bol + d, pop, 0.28)
m.bate(quando("mole", 16), m.tiro(0.4, 180, 6, 0.1, fim=70), 0.25)
# sopros nos cortes
for s in [3.5, LIN[1], LIN[2], LIN[3], LIN[4], LIN[5], LIN[6], LIN[7], LIN[8], LIN[9], LIN[10], LIN[11], LIN[12], LIN[13], LIN[14], LIN[15], LIN[16], LIN[17]]:
    m.sopro(s - 0.3, 0.14, 0.8)
m.salvar(PASTA)
