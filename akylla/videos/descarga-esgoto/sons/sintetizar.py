"""Sons da descarga: descarga real, gargarejo do ralo e água corrente (CC0, Openverse; créditos em sons/biblioteca/creditos.json)
+ sintetizados (batida da boia, sucção, bolhas, bomba, UV, sopros nos cortes). Tempos tirados do transcript.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/descarga-esgoto/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 88.5
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 5.429, 9.165, 14.429, 19.218, 22.422, 26.91, 31.711, 36.292, 42.134, 47.074, 53.102, 57.787, 63.317, 66.984, 71.646, 76.099, 81.71]
FL = [(0.9, 2.2, 2.7, 4.2, 5.2), (LIN[3] + 0.9, LIN[4] + 0.9, LIN[5] + 0.3, LIN[7] + 0.5, LIN[7] + 4.0), (LIN[17] + 0.6, LIN[17] + 1.9, LIN[17] + 2.4, LIN[17] + 4.3, LIN[17] + 5.3)]

m = Mix(DUR, 31)
desc = m.amostra("descarga-bcaccea3.mp3")
glug = m.amostra("ralo-glug-9e5715ff.mp3")
agua = m.amostra("ralo-agua-165296d0.mp3")
splash = m.amostra("splash-bce7f4bc.mp3", dur=1.5)
bolhas = m.amostra("panela-bolhas-d815f669.mp3")
bombaar = m.amostra("bomba-ar-893e7f96.mp3")


def trecho(amostra, a, b, g, desloc=0.0):
    n = int((b - a) * m.sr)
    seg = np.tile(amostra, n // len(amostra) + 1)[:n]
    q = np.arange(n) / m.sr
    env = np.minimum(1, np.minimum(q / 0.4, (b - a - q) / 0.5))
    m.bate(a, seg * env, g)


for i, (solta, passa, liga, desliga, volta) in enumerate(FL):
    m.bate(solta - 0.15, m.tiro(0.12, 140, 30, 0.5), 0.35)  # botão
    m.bate(solta, desc[: int(min(len(desc) / m.sr, passa - solta + 2) * m.sr)], 0.55 if i != 1 else 0.5)
    trecho(agua, liga, desliga, 0.3)
    m.bate(desliga - 0.2, glug, 0.9)
    m.sopro(liga - 0.2, 0.2, 0.9)
    m.bate(volta, m.tiro(0.5, 400, 8, 0.6), 0.15)

# cheiro parado pela tampa (sutil), ventilação (ar), rua, bomba, ETE
m.ruido(300, 1200, [(0, 0), (LIN[2], 0), (LIN[2] + 0.5, 0.03), (LIN[3] - 0.4, 0.03), (LIN[3], 0), (DUR, 0)])
m.ruido(500, 3000, [(0, 0), (LIN[8], 0), (LIN[8] + 0.6, 0.05), (LIN[9] - 0.3, 0.05), (LIN[9], 0), (DUR, 0)])
trecho(agua, LIN[9], LIN[12], 0.22)
m.bate(LIN[9] + 3.0, m.tiro(0.4, 90, 9, 0.4), 0.4)  # tampa da caixa
m.tom(55, [(0, 0), (LIN[11], 0), (LIN[11] + 0.5, 0.05), (LIN[12] - 0.4, 0.05), (LIN[12], 0), (DUR, 0)])
for t0 in np.arange(LIN[11] + 3.9, LIN[12] - 0.5, 6):
    trecho(bombaar, t0, t0 + 2.1, 0.5)
trecho(agua, LIN[12], LIN[15], 0.2)
for t0 in (LIN[12] + 0.3, LIN[12] + 1.6, LIN[12] + 2.9):
    m.bate(t0, splash[: int(0.7 * m.sr)], 0.2)
trecho(bolhas, LIN[14], LIN[15] + 0.5, 0.5)
m.tom(np.full(m.n, 260.0), [(0, 0), (LIN[15], 0), (LIN[15] + 0.5, 0.04), (LIN[16] - 0.4, 0.04), (LIN[16], 0), (DUR, 0)])
trecho(agua, LIN[15] + 3.0, LIN[16], 0.4)
for i in range(1, 17):
    m.sopro(LIN[i] - 0.25, 0.12, 0.5) if i in (9, 11, 12, 16) else None
m.salvar(PASTA)
