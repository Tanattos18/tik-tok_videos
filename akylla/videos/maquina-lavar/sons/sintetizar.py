"""Sons da máquina de lavar: solenoide, água, motor, bomba, centrifugação (CC0 Openverse, créditos em canais/sons/biblioteca/creditos.json) + sintetizados.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/maquina-lavar/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 80.0
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 5.556, 9.906, 13.734, 18.408, 22.619, 27.003, 32.29, 35.354, 40.537, 44.956, 48.264, 53.238, 58.248, 62.597, 67.016, 72.569]


def quando(w, linha):
    depois = LIN[linha] - 0.05
    return next((p["start"] for p in pal if p["start"] >= depois and p["text"].lower().startswith(w)), depois)


m = Mix(DUR, 52)
sole = m.amostra("solenoide-5e58efbf.mp3", dur=0.6)
agua = m.amostra("chuveiro-agua-87af868e.mp3", dur=5.0)
ralo = m.amostra("ralo-agua-165296d0.mp3", dur=5.0)
splash = m.amostra("splash-bce7f4bc.mp3", dur=1.2)
clique = m.amostra("chave-clique-88d6dd16.mp3", dur=0.3)
bloco = m.amostra("blocos-caindo-da7667f9.mp3", dur=1.0)
boing = m.amostra("boing-52bfa506.mp3", dur=1.0)

# válvula abre e a água corre
tv = quando("válvula", 1)
m.bate(tv, sole, 0.5)
for t in np.arange(quando("torneira", 1) + 0.8, quando("basta", 3) + 1.0, 4.6):
    m.bate(t, agua, 0.22)
m.bate(quando("gaveta", 2), splash, 0.2)
# sensor de nível: tique suave
m.bate(quando("basta", 3) + 0.3, clique, 0.25)
# motor liga e gira o tambor devagar (60 Hz + correia)
tm = quando("motor", 5)
env = [(0, 0), (tm - 0.2, 0), (tm + 0.5, 0.04), (LIN[7] - 1.0, 0.04), (LIN[7] - 0.3, 0)]
m.tom(95, env)
m.tom(190, [(a, b * 0.4) for a, b in env])
m.ruido(150, 700, [(0, 0), (tm, 0), (tm + 0.8, 0.03), (LIN[7] - 1.0, 0.03), (LIN[7], 0)])
# roupa caindo na água
for t in np.arange(quando("pás", 6) + 0.4, LIN[7] - 1.0, 3.1):
    m.bate(t, splash, 0.14)
# bomba: zumbido e água indo embora
tb = quando("bomba", 7)
m.bate(tb, clique, 0.3)
penv = [(0, 0), (tb + 0.2, 0), (tb + 0.9, 0.05), (LIN[10] - 0.2, 0.05), (LIN[10] + 0.5, 0)]
m.tom(120, penv)
m.tom(240, [(a, b * 0.5) for a, b in penv])
for t in np.arange(tb + 1.0, LIN[10] - 0.5, 4.8):
    m.bate(t, ralo, 0.3)
# centrifugação: sobe de tom
ta = quando("acelera", 10)
fm = 90 + 360 * np.clip((m.tt - ta) / 3.6, 0, 1) ** 1.3
fm = np.where(m.tt > quando("devagar", 15), 90 + 360 * np.clip(1 - (m.tt - quando("devagar", 15)) / 2.0, 0, 1) ** 1.3, fm)
m.tom(fm, [(0, 0), (ta - 0.1, 0), (ta + 0.5, 0.05), (quando("devagar", 15) + 1.6, 0.05), (quando("devagar", 15) + 2.6, 0.0)])
m.ruido(800, 5000, [(0, 0), (ta + 1.0, 0), (ta + 3.0, 0.03), (quando("devagar", 15) + 0.5, 0.03), (quando("devagar", 15) + 2.0, 0)])
for t in np.arange(quando("furinhos", 11), quando("desequilibrado", 12) + 1.5, 4.8):
    m.bate(t, ralo, 0.25)
# desequilíbrio: batidas fortes que caem com as molas
td = quando("desequilibrado", 12)
tmo = quando("molas", 13)
for t in np.arange(td + 0.3, tmo + 1.6, 0.35):
    f = 1.0 - min(1, max(0, (t - tmo) / 1.8)) * 0.85
    m.bate(t, m.tiro(0.18, 120, 14, 0.8), 0.45 * f)
m.bate(tmo + 0.1, boing, 0.25)
m.bate(quando("blocos", 14) + 0.2, bloco, 0.3)
# sopros nos cortes
for s in LIN[1:]:
    m.sopro(s - 0.3, 0.12, 0.8)
m.salvar(PASTA)
