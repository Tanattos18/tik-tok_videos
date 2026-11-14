"""Sons da injeção eletrônica: bomba de combustível, motor em marcha lenta, acelerada, cliques de solenoide e relé reais
(CC0, Openverse; créditos em sons/biblioteca/creditos.json) + sintetizados (tique e chiado de cada borrifada, pulso
elétrico, bipes dos sensores, batida de cada queima, sopros nos cortes).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/injecao-eletronica/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 90
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 6.031, 10.762, 14.348, 19.392, 23.232, 27.57, 31.294, 35.331, 39.912, 44.852, 49.931, 56.607, 62.368, 67.771, 73.459, 77.735, 82.305]


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


bomba = quando("bomba", 2)
pulso = quando("pulso", 5)
puxa = quando("puxa", 5)
pisando = quando("pisando", 10)
sens = [quando("ar", 11), quando("rotação", 11), quando("temperatura", 11), quando("pedal", 11)]
sonda = quando("sonda", 13)
flex = quando("flex", 16)

m = Mix(DUR, 23)
sol = m.amostra("solenoide-5e58efbf.mp3", ini=0.0, dur=0.3)
rele = m.amostra("rele-2830a92e.mp3")
lenta = m.amostra("motor-lenta-56f2dff2.mp3")
acel = m.amostra("carro-acelera-dda3987f.mp3", dur=6)
pump = m.amostra("bomba-combustivel-e5400281.mp3")


def chiado(t, d, g):
    n = int((d + 0.12) * m.sr)
    q = np.arange(n) / m.sr
    env = np.minimum(1, q / 0.01) * np.exp(-np.maximum(0, q - d) / 0.04)
    m.bate(t, m.faixa(3000, 11000, n) * env, g)


def borrifadas(a, b, f, d, g=1.0, desloc=0.0):
    """Tique da agulha abrindo e fechando + chiado da névoa, no mesmo ritmo do bico na tela."""
    t = a + desloc
    while t < b:
        m.bate(t, m.tiro(0.012, 3200, 300, 0.4), 0.10 * g)
        m.bate(t, sol[: int(0.08 * m.sr)], 0.10 * g)
        chiado(t, d, 0.07 * g)
        m.bate(t + d, m.tiro(0.01, 2600, 300, 0.4), 0.06 * g)
        t += 1 / f


def motor(a, b, g=0.25):
    """Marcha lenta real + batida de cada queima (ciclo da tela: 0,42 ciclo/s, queima na fase 0,5)."""
    n = int((b - a) * m.sr)
    seg = np.tile(lenta, n // len(lenta) + 1)[:n]
    q = np.arange(n) / m.sr
    env = np.minimum(1, np.minimum(q / 0.3, (b - a - q) / 0.3))
    m.bate(a, seg * env, g)
    k = np.ceil((a * 0.42 + 0.62 - 0.5)) 
    while True:
        tq = (k + 0.5 - 0.62) / 0.42
        if tq >= b:
            break
        if tq > a:
            m.bate(tq, m.tiro(0.35, 70, 9, 0.5), 0.35)
        k += 1


# Mundo B: o bico borrifando (abertura, explicação e final)
borrifadas(0.0, LIN[2] - 0.3, 2.2, 0.2)
m.ruido(2500, 9000, [(0, 0), (LIN[4], 0), (puxa, 0), (puxa + 0.1, 0.05), (LIN[8] - 0.4, 0.06), (LIN[8] - 0.2, 0), (DUR, 0)])
m.bate(pulso + 0.05, m.tiro(0.25, 880, 12, 0.1, fim=1500), 0.18)
m.bate(puxa, sol, 0.5)
m.bate(LIN[8] - 0.3, sol, 0.35)
borrifadas(LIN[9], LIN[10], 1.4, 0.16)
borrifadas(LIN[10], pisando, 1.4, 0.05)
borrifadas(pisando, LIN[11] - 0.2, 1.4, 0.42)
m.bate(pisando - 0.1, acel, 0.3)
borrifadas(LIN[17], DUR - 0.4, 2.2, 0.2)
# Mundo A: bomba no tanque e combustível correndo
m.bate(bomba - 0.1, pump, 0.5)
m.bate(bomba + 1.4, pump, 0.35)
m.ruido(200, 2000, [(0, 0), (LIN[2], 0), (LIN[2] + .3, .03), (LIN[3] - .3, .03), (LIN[3], 0), (DUR, 0)])
# Mundo C: motor ligado (flauta, válvula, mistura e sonda)
for a, b in [(LIN[3], LIN[4]), (LIN[8], LIN[9]), (LIN[12], LIN[16])]:
    motor(a, b)
    borrifadas(a, b, 0.42, 0.25, 0.5, desloc=((0.78 - 0.62) / 0.42) % (1 / 0.42))
m.bate(sonda + 0.1, m.tiro(0.12, 1320, 20, 0), 0.1)
# Sensores: um bipe por sensor; central responde com o relé
for i, s in enumerate(sens):
    m.bate(s + 0.05, m.tiro(0.1, 990 + 160 * i, 25, 0), 0.12)
m.bate(sens[-1] + 0.5, rele, 0.3)
m.bate(flex + 0.1, m.tiro(0.2, 1175, 10, 0), 0.08)
m.bate(flex + 0.3, m.tiro(0.3, 1568, 8, 0), 0.07)
# Sopros nos cortes
for s in [LIN[2], LIN[3], LIN[4], LIN[8], LIN[9], LIN[11], LIN[12], LIN[16], LIN[17]]:
    m.sopro(s - .3, .14, .8)
m.salvar(PASTA)
