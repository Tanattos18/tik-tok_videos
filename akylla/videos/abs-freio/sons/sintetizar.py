"""Sons do ABS: pneu chiando, cliques de solenoide e relé, bomba de ar e cascalho reais (CC0, Openverse; créditos em
sons/biblioteca/creditos.json) + sintetizados (ronco da estrada, zumbido do ABS, tique de cada dente do sensor, sopros).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/abs-freio/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 90
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 6.53, 10.34, 14.6, 19.02, 23.56, 28.59, 33.43, 37.31, 41.75, 46.15, 50.54, 54.96, 59.6, 64.21, 69.87, 73.93, 78.0, 82.43, 85.97]


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


travar1 = quando("travar", 1)
sensor = quando("sensor", 5)
rapido = quando("rápido", 7)
travar7 = quando("travar", 7)
fecha = quando("fecha", 10)
abre = quando("abre", 11)
bombinha = quando("bombinha", 12)
girar = quando("girar", 13)
aperta = quando("aperta", 13)

m = Mix(DUR, 18)
clique = m.amostra("rele-2830a92e.mp3")
sol = m.amostra("solenoide-5e58efbf.mp3", ini=0.0, dur=0.35)
bomba = m.amostra("bomba-ar-893e7f96.mp3", ini=4, dur=30)


def abs_zumbido(a, b, f, g=0.35):
    """ABS agindo: cliques das válvulas no ritmo do ciclo + motor da bomba zumbindo."""
    t = a
    while t < b:
        m.bate(t, clique, g * 0.55)
        m.bate(t + 0.4 / f, clique, g * 0.35)
        t += 1 / f
    n = int((b - a) * m.sr)
    q = np.arange(n) / m.sr
    zz = np.sign(np.sin(2 * np.pi * 95 * q)) * 0.3 + np.sin(2 * np.pi * 190 * q) * 0.4
    env = np.minimum(1, np.minimum(q / 0.15, (b - a - q) / 0.15)) * (0.6 + 0.4 * np.sin(2 * np.pi * f * q) ** 2)
    m.bate(a, zz * env, g * 0.25)
    seg = bomba[: n] if len(bomba) >= n else np.tile(bomba, n // len(bomba) + 1)[:n]
    m.bate(a, seg * env, g * 0.35)


# Mundo A: ronco da estrada molhada (pneu na água) enquanto o carro aparece
for a, b in [(0, LIN[4]), (LIN[14], LIN[18]), (LIN[19], DUR)]:
    m.ruido(60, 900, [(0, 0), (a, 0), (a + .2, .07), (b - .2, .07), (b, 0), (DUR, 0)])
    m.ruido(2500, 7000, [(0, 0), (a, 0), (a + .2, .025), (b - .2, .025), (b, 0), (DUR, 0)])
abs_zumbido(0.3, LIN[1] - 0.2, 3)
# Sem ABS: roda trava e o pneu chia até o corte
chiado = m.amostra("pneu-chiando-de4f3e1c.mp3", ini=1.0, dur=LIN[4] - travar1)
m.bate(travar1, chiado * np.linspace(1, .55, len(chiado)), .55)
# Sensor: um tique por dente (fica mais espaçado quando a roda freia)
t = sensor
ang = 0.0
while t < LIN[8]:
    w = 1.5 if t < rapido - .2 else max(.1, 1.5 - (t - rapido + .2) * 1.7)
    passo = (2 * np.pi / 44) / w
    m.bate(t, m.tiro(.03, 2400, 120, .1), .05)
    t += passo
# Central percebe: bipe de alerta
for i in range(3):
    m.bate(travar7 - .3 + i * .22, m.tiro(.12, 1320, 20, 0), .12)
# Unidade hidráulica: cliques das válvulas, bomba e fluido
for s in [fecha + .2, abre + .2, girar - .2, aperta + .1]:
    m.bate(s, sol, .55)
    m.bate(s, m.tiro(.05, 180, 60, .3), .3)
ini_b = bombinha
fim_b = LIN[14]
nb = int((fim_b - ini_b) * m.sr)
q = np.arange(nb) / m.sr
env = np.minimum(1, np.minimum(q / .3, (fim_b - ini_b - q) / .3))
m.bate(ini_b, bomba[:nb] * env, .4)
m.bate(ini_b, np.sin(2 * np.pi * 7 * q) ** 2 * np.sin(2 * np.pi * 70 * q) * env, .18)
m.ruido(150, 1200, [(0, 0), (LIN[8], 0), (LIN[8] + .5, .03), (LIN[14] - .3, .03), (LIN[14], 0), (DUR, 0)])
# Volta ao carro: ABS em cada roda
abs_zumbido(LIN[14] + .2, LIN[16] - .2, 3.5)
# Cascalho
casc = m.amostra("cascalho-9de64e12.mp3", dur=LIN[17] - LIN[16])
m.bate(LIN[16], casc, .55)
abs_zumbido(LIN[16] + .2, LIN[17] - .2, 2.5, .25)
# Desvio freando: chiado curto e ABS
abs_zumbido(LIN[17] + .2, LIN[18] - .2, 3)
m.bate(LIN[17] + 1.0, m.amostra("pneu-chiando-de4f3e1c.mp3", ini=3, dur=2.2), .2)
# Pedal tremendo
abs_zumbido(LIN[18] + .1, LIN[19] - .2, 7, .3)
# Final: loop com o começo
abs_zumbido(LIN[19] + .2, DUR - .3, 3)
# Sopros nos cortes de cena
for s in [LIN[1], LIN[4], LIN[8], LIN[14], LIN[16], LIN[17], LIN[18], LIN[19]]:
    m.sopro(s - .3, .14, .8)
m.salvar(PASTA)
