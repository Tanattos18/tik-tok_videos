"""Som do demo-pixel: o mesmo public/etapas.json da imagem; uma explosão a cada 2 voltas (4 tempos), no instante exato do "BANG!".
Uso (nesta pasta): PYTHONPATH=../../base python sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
ETAPAS = json.load(open(AQUI / "public" / "etapas.json"))
D = 8.0
m = Mix(D, 7)


def voltas(t):
    """Integral da rotação (igual a voltas() da base/pixel.tsx)."""
    v = 0.0
    for i, (t0, r0) in enumerate(ETAPAS):
        t1, r1 = ETAPAS[i + 1] if i + 1 < len(ETAPAS) else (np.inf, r0)
        if t <= t0:
            break
        fim = min(t, t1)
        dt = fim - t0
        r_fim = r0 if t1 == np.inf else r0 + (r1 - r0) * dt / (t1 - t0)
        v += (r0 + r_fim) / 2 * dt / 60
    return v


assert abs(voltas(1.0) - 0.5) < 1e-9  # 30 rpm por 1 s = meia volta
v = np.array([voltas(x) for x in m.tt])
exp = np.nonzero(np.diff(np.floor(v / 2)) > 0)[0]  # índices das explosões
for i in exp:
    t = m.tt[i]
    m.bate(t, m.tiro(0.16, 70, 26, 0.75, 45), 0.9)  # o estouro (grave, com ruído)
    m.bate(t, m.tiro(0.03, 2400, 140, 0.9), 0.25)   # o estalo da vela
# corpo do motor: zumbido na frequência das explosões, sobe com a rotação
f = np.gradient(v, m.tt) / 2  # explosões por segundo
m.x += np.sign(np.sin(2 * np.pi * np.cumsum(np.maximum(f, 0.5)) / m.sr)) * 0.06 * np.clip(f / 25, 0.1, 1)
m.ruido(40, 300, [(0, 0.03), (D, 0.05)])  # ar e mecânica
m.salvar(AQUI)
