"""Efeitos do bateria-carro (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
import json
import re
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
CENAS = [0, 4.25, 7.5, 10.5, 14.38, 19.7, 22.5, 26.74, 31.89, 36.34, 39.02, 41.5, 45.1, 49.22, 53.65, 57.29, 60.9, 66.01, 70.06]
L = [0.2, 4.25, 10.5, 14.38, 19.7, 22.5, 26.74, 31.89, 36.34, 39.02, 41.5, 45.1, 49.22, 53.65, 57.29, 60.9, 66.01, 70.06]
D = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
D = float(np.ceil(D * 30) / 30)
m = Mix(D, 12)
# Whoosh em cada corte de câmera (lidos do camera.ts: planos com corte = true)
cortes = []
for linha in (AQUI / "src" / "camera.ts").read_text(encoding="utf-8").splitlines():
    r = re.match(r"add\((CENAS\[\d+\]|L\(\d+\))( \+ [\d.]+)?,.*, true\);", linha)
    if r:
        base = eval(r.group(1).replace("CENAS", "CENAS").replace("L(", "L[").replace(")", "]") if r.group(1).startswith("L(") else r.group(1))
        cortes.append(base + (float(r.group(2)[3:]) if r.group(2) else 0.0))
for c in cortes:
    if c > 0.3:
        m.sopro(c - 0.12, 0.16, 0.35)
S = lambda k, d=0.0: CENAS[k] + d
# Manivela girando (cena 2): catraca tique-tique
for s in np.arange(S(2, 0.3), S(3) - 0.3, 0.16):
    m.bate(float(s), m.tiro(0.03, 1800, 90, 0.5), 0.13)
# Motor engasgando e o tranco (cena 3 e 5): batida seca + metal
for t0 in (S(3, 1.6), S(5, 0.45)):
    m.bate(t0, m.tiro(0.3, 110, 12, 0.7, 60), 0.9)
    m.bate(t0 + 0.04, m.tiro(0.35, 700, 10, 0.5), 0.35)
m.bate(S(5, 0.75), m.tiro(0.25, 150, 16, 0.7, 70), 0.5)
# Vapor do carro enguiçado (cena 4)
m.ruido(1500, 6000, [(0, 0), (S(4), 0), (S(4, 0.4), 0.05), (S(5, -0.3), 0.05), (S(5), 0), (D, 0)])
# Hospital: bipe lento (cena 6)
for s in np.arange(S(6, 0.4), S(7) - 0.3, 0.9):
    m.bate(float(s), m.tiro(0.12, 1100, 6, 0.0), 0.14)
# Plim da ideia (cena 7)
m.bate(S(7, 2.0), m.tiro(0.9, 1568, 4, 0.0), 0.3)
m.bate(S(7, 2.07), m.tiro(0.9, 2093, 4, 0.0), 0.2)
# Cadillac 1912 liga sozinho: partida elétrica + motor (cena 8)
m.tom(np.interp(m.tt, [S(8, 1.1), S(8, 1.5)], [60, 95]), [(0, 0), (S(8, 1.1), 0), (S(8, 1.3), 0.12), (S(9) - 0.3, 0.08), (S(9), 0), (D, 0)])
m.bate(S(8, 1.5), m.tiro(0.4, 120, 8, 0.6, 70), 0.7)
# Bateria: pancada de carga (cena 9) e o capô abrindo (cena 10)
m.bate(S(9, 0.1), m.tiro(0.5, 180, 8, 0.3, 90), 0.5)
m.bate(S(10, 0.9), m.tiro(0.3, 330, 14, 0.5), 0.35)
# Dentro da bateria: borbulhar do ácido e chiado elétrico (cenas 11 e 12)
m.ruido(300, 1600, [(0, 0), (S(11), 0), (S(11, 0.4), 0.06), (S(12, -0.2), 0.06), (S(12), 0), (D, 0)])
m.tom(np.full(m.n, 220.0), [(0, 0), (S(12, 0.3), 0), (S(12, 1.0), 0.04), (S(13, -0.2), 0.05), (S(13), 0), (D, 0)])
m.bate(S(12, 1.0), m.tiro(0.6, 2637, 6, 0.1), 0.25)
# Motor de partida girando forte (cena 13)
m.tom(np.interp(m.tt, [S(13, 0.8), S(13, 1.4)], [90, 260]), [(0, 0), (S(13, 0.8), 0), (S(13, 1.0), 0.14), (S(14, -0.4), 0.14), (S(14), 0), (D, 0)])
m.bate(S(13, 0.8), m.tiro(0.3, 100, 14, 0.7, 60), 0.8)
# 12 chuveiros: um plim e água a cada um (cena 14)
for i in range(12):
    s = S(14, 0.3 + 2.7 * (i / 12))
    m.bate(s, m.tiro(0.12, 1800 + i * 60, 22, 0.25), 0.16)
m.ruido(2500, 8000, [(0, 0), (S(14, 0.5), 0), (S(14, 2.5), 0.07), (S(15, -0.2), 0.07), (S(15), 0), (D, 0)])
# Alternador zumbindo (cena 15) e carga completa
m.tom(np.interp(m.tt, [S(15, 1.3), S(15, 3.0)], [110, 190]), [(0, 0), (S(15), 0), (S(15, 0.5), 0.05), (S(16, -0.3), 0.06), (S(16), 0), (D, 0)])
m.bate(S(15, 3.2), m.tiro(0.6, 2093, 5, 0.0), 0.25)
# Planté: carimbo do ano na parede (cena 16)
m.bate(S(16, 0.3), m.tiro(0.3, 90, 14, 0.7, 60), 0.7)
# Brasil: trânsito (cena 17)
m.ruido(80, 700, [(0, 0), (S(17), 0), (S(17, 0.4), 0.07), (S(18, -0.3), 0.07), (S(18), 0), (D, 0)])
# Final: gira a chave e o carro liga (cena 18)
m.tom(np.interp(m.tt, [S(18, 0.7), S(18, 1.1)], [60, 100]), [(0, 0), (S(18, 0.7), 0), (S(18, 0.9), 0.12), (D - 0.8, 0.07), (D, 0)])
m.bate(S(18, 1.1), m.tiro(0.4, 120, 8, 0.6, 70), 0.6)
m.salvar(AQUI)
