"""Efeitos do disjuntor (sintetizados; nada de terceiros). Uso: cd videos/disjuntor && PYTHONPATH=../../base python sons/efeitos.py"""
import json, re
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
PAL = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
def tw(txt, n=0):
    ps = [p for p in PAL if re.sub(r"\W", "", p["text"].lower()) == re.sub(r"\W", "", txt.lower())]
    return ps[n]["start"]
CENAS = [0, 4.83, 9.08, 13.79, 18.58, 21.95, 27.1, 31.9, 34.37, 39.39, 52.31, 57.0, 62.22, 66.84, 72.84, 76.53, 80.64, 84.37]
D = PAL[-1]["end"] + 1.5
m = Mix(D, 17)
# Whoosh em cada corte: lê os planos de camera.ts (c(k, dt, ...))
cam = (AQUI / "src" / "camera.ts").read_text(encoding="utf-8")
cortes = [CENAS[int(k)] + float(dt) for k, dt in re.findall(r"^c\((\d+), ([\d.]+),", cam, re.M)]
cortes += [c for c in CENAS[1:] if c not in cortes]
for c in cortes:
    if c > 0.2:
        m.sopro(c - 0.12, 0.16, 0.35)
def clac(t, g=0.9):  # estalo do disjuntor
    m.bate(t, m.tiro(0.12, 900, 40, 0.6, 300), g); m.bate(t + 0.02, m.tiro(0.25, 140, 18, 0.5, 70), g * 0.7)
# Quarto de 1924: zumbido da lâmpada e o apagão
m.tom(np.full(m.n, 120.0), [(0, 0), (0.1, 0.05), (0.7, 0.05), (0.8, 0), (D, 0)])
m.bate(0.8, m.tiro(0.3, 100, 14, 0.6, 50), 0.6)
# Fusível: chiado do fio esquentando, faísca, apagão da casa
curto, der, apaga = tw("curto"), tw("derretia"), tw("apagava")
m.ruido(2500, 9000, [(0, 0), (curto, 0), (der, 0.12), (der + 0.1, 0), (D, 0)])
m.bate(der, m.tiro(0.35, 3000, 12, 0.9), 0.5)
for s in np.arange(der, der + 0.9, 0.07):
    m.bate(float(s + m.rng.random() * 0.03), m.tiro(0.05, 4000 + m.rng.random() * 3000, 60, 0.9), 0.2)
m.bate(apaga, m.tiro(0.5, 70, 8, 0.5, 40), 0.7)
# Fusível no lixo (tinidos) e o plim da ideia
for i, s in enumerate(np.arange(CENAS[4] + 0.2, CENAS[4] + 1.2, 0.11)):
    m.bate(float(s), m.tiro(0.1, 1200 + (i % 4) * 300, 30, 0.5), 0.15)
m.bate(CENAS[4] + 1.4, m.tiro(0.6, 392, 3, 0.0, 370), 0.2); m.bate(CENAS[4] + 1.9, m.tiro(0.9, 330, 3, 0.0, 300), 0.2)
ideia = tw("voltar")
m.bate(ideia, m.tiro(0.9, 1568, 4, 0.0), 0.3); m.bate(ideia + 0.07, m.tiro(0.9, 2093, 4, 0.0), 0.2)
m.bate(tw("patente"), m.tiro(0.3, 90, 14, 0.7, 60), 0.9)  # carimbo
# Tampa do disjuntor saindo
m.bate(tw("caixa"), m.tiro(0.15, 1500, 40, 0.5), 0.5); m.sopro(tw("caixa") + 0.1, 0.12, 0.4)
# Sobrecarga: chuveiro, forno, ferro e o zumbido que sobe
m.ruido(2000, 9000, [(0, 0), (tw("chuveiro") - 0.2, 0), (tw("chuveiro"), 0.07), (CENAS[9] - 0.2, 0.07), (CENAS[9], 0), (D, 0)])
for s in (tw("chuveiro"), tw("forno"), tw("ferro")):
    m.bate(s - 0.1, m.tiro(0.15, 700, 30, 0.4), 0.45)
m.tom(np.interp(m.tt, [tw("chuveiro"), tw("esquenta") + 2.4], [90, 300]), [(0, 0), (tw("chuveiro"), 0), (tw("chuveiro") + 1, 0.05), (CENAS[9] - 0.1, 0.08), (CENAS[9], 0), (D, 0)])
# Por dentro (lâmina): tiques do calor ficando mais rápidos, estalo de metal entortando e o CLAC
s, passo = tw("esquenta"), 0.5
while s < tw("desarma"):
    m.bate(float(s), m.tiro(0.03, 2800, 90, 0.5), 0.14); s += passo; passo = max(0.1, passo * 0.93)
m.ruido(300, 1200, [(0, 0), (tw("entorta") - 0.3, 0), (tw("entorta"), 0.07), (tw("desarma"), 0.09), (tw("desarma") + 0.05, 0), (D, 0)])
clac(tw("desarma"), 1.0)
# Curto na tomada: crepitar e o estouro
exp = tw("explode")
m.ruido(1500, 8000, [(0, 0), (CENAS[10] + 1.0, 0), (exp - 0.1, 0.1), (exp, 0.35), (exp + 0.8, 0.05), (exp + 1.4, 0), (D, 0)])
m.bate(exp, m.tiro(0.6, 90, 9, 0.8, 45), 1.0)
# Por dentro (ímã): zumbido que sobe, êmbolo batendo e o CLAC
puxa = tw("puxa")
m.tom(np.interp(m.tt, [CENAS[11], puxa], [60, 220]), [(0, 0), (CENAS[11], 0), (CENAS[11] + 0.4, 0.07), (puxa, 0.12), (puxa + 0.2, 0), (D, 0)])
m.bate(puxa + 0.2, m.tiro(0.15, 220, 30, 0.5), 0.7)
clac(tw("desarma", 1), 1.0)
# Duas proteções: tique (calor) e zumbido (ímã)
for s in np.arange(CENAS[12] + 0.2, CENAS[12] + 2.0, 0.3):
    m.bate(float(s), m.tiro(0.03, 2800, 90, 0.5), 0.12)
m.tom(np.full(m.n, 130.0), [(0, 0), (CENAS[12] + 2.4, 0), (CENAS[12] + 2.6, 0.08), (CENAS[13] - 0.2, 0.08), (CENAS[13], 0), (D, 0)])
# Barras do Brasil subindo (sobe de tom) e chamas estalando
for i in range(14):
    m.bate(CENAS[13] + 0.5 + 2.4 * (i / 14) ** 0.8, m.tiro(0.1, 1500 + i * 60, 22, 0.25), 0.14)
m.ruido(300, 3000, [(0, 0), (CENAS[13] + 3.0, 0), (CENAS[13] + 3.4, 0.06), (CENAS[14], 0), (D, 0)])
# Três casas pegando fogo (uma a cada 1,1 s)
for i in range(3):
    a = CENAS[14] + 0.4 + i * 1.1
    m.bate(a, m.tiro(0.5, 160, 8, 0.8, 60), 0.6); m.ruido(300, 3500, [(0, 0), (a, 0), (a + 0.1, 0.07), (a + 0.9, 0), (D, 0)])
# Disjuntor desarma e é religado
clac(tw("desarma", 2), 0.9); clac(tw("desarma", 2) + 2.0, 0.7)
m.bate(tw("desarma", 2) + 2.0 + 0.2, m.tiro(0.5, 1046, 4, 0.0), 0.18)
# Disjuntor maior: fio esquentando e fogo
m.ruido(300, 3500, [(0, 0), (tw("fogo") - 0.2, 0), (tw("fogo") + 0.2, 0.1), (CENAS[17], 0), (D, 0)])
m.tom(np.interp(m.tt, [CENAS[16], tw("fogo")], [90, 260]), [(0, 0), (CENAS[16], 0), (CENAS[16] + 0.6, 0.06), (tw("fogo"), 0.09), (CENAS[17], 0), (D, 0)])
# Final: a alavanca volta pra cima e a luz acende
al = tw("alavanca")
clac(al + 0.05, 1.0)
m.bate(al + 0.25, m.tiro(0.8, 1319, 4, 0.0), 0.22); m.bate(al + 0.32, m.tiro(0.8, 1760, 4, 0.0), 0.16)
m.salvar(Path(__file__).parent.parent)
