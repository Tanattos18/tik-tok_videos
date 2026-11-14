"""Sons do microchip: forno, hum do cristal, zap da luz, splash do revelador, faíscas dos íons, relé (CC0 Openverse, créditos em
sons/biblioteca/creditos.json) + sintetizados (bipes, sopros nos cortes).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/microchip/sons/sintetizar.py"""
import json
from pathlib import Path

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 85.5
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 5.093, 11.758, 16.57, 19.531, 25.558, 30.834, 36.132, 42.206, 46.614, 51.09, 57.951, 62.0, 66.06, 70.849, 75.546, 80.092]


def q(w, l):
    d = LIN[l] - 0.05
    return next((p["start"] for p in pal if p["start"] >= d and p["text"].lower().startswith(w)), d)


m = Mix(DUR, 31)
m.fundo("fogueira-dfdd1294.mp3", [(0, 0), (LIN[1] + 1, 0), (q("forno", 1), 0.35), (LIN[2] - 0.5, 0.2), (LIN[2], 0), (DUR, 0)])
m.fundo("turbina-71f6d617.mp3", [(0, 0), (LIN[2], 0), (LIN[2] + 1, 0.12), (LIN[4] - 0.3, 0.12), (LIN[4], 0), (DUR, 0)])
m.fundo("radio-chiado-9882c390.mp3", [(0, 0), (LIN[5], 0), (LIN[5] + 0.5, 0.05), (LIN[6], 0.05), (LIN[6] + 0.4, 0), (DUR, 0)])
zap = m.amostra("zap-0949f756.mp3", dur=0.6)
splash = m.amostra("splash-bce7f4bc.mp3", dur=1.2)
fag = m.amostra("queima-faisca-27f7db7f.mp3", dur=1.0)
rele = m.amostra("rele-2830a92e.mp3")
pop = m.amostra("pop-7b1f829e.mp3", dur=0.4)
m.bate(q("separa", 1) + 0.3, pop, 0.3)
for i in range(6):
    m.bate(q("separa", 1) + 0.4 + i * 0.28, pop, 0.12)
m.bate(q("luz", 8), zap, 0.35)
m.bate(q("revelador", 8) + 0.1, splash, 0.4)
m.bate(q("corrói", 9), m.tiro(0.8, 3000, 3, 0.9), 0.1)
m.bate(q("íons", 10) + 0.1, fag, 0.4)
m.bate(q("íons", 10) + 1.2, fag, 0.25)
m.bate(q("transistores", 10), m.tiro(0.15, 1100, 20, 0), 0.12)
m.bate(q("outra", 11), rele, 0.35)
for i in range(5):
    m.bate(q("camada", 12) - 0.4 + i * 0.75, m.tiro(0.12, 500 + 90 * i, 20, 0.1), 0.12)
m.bate(q("ligam", 13), m.tiro(0.3, 1320, 8, 0), 0.08)
m.bate(q("testado", 14) + 0.1, m.tiro(2.4, 600, 0.5, 0, fim=1400), 0.05)
m.bate(q("serra", 15), m.faixa(2000, 9000, int(2.8 * m.sr)) * m.env([(0, 0)] * 1 + [(0, 0)])[: int(2.8 * m.sr)] if False else m.faixa(2000, 9000, int(2.8 * m.sr)) * 0.12, 0.5)
m.bate(q("pinos", 15), m.tiro(0.2, 1175, 10, 0), 0.1)
m.bate(q("bilhões", 16), m.tiro(0.4, 1568, 6, 0), 0.1)
for s in LIN[1:]:
    m.sopro(s - 0.3, 0.14, 0.8)
m.salvar(PASTA)
