"""Sons do motor 100% sintetizados aqui (sem amostras nem serviços): saem do mesmo ângulo do virabrequim
do vídeo, então cada disparo e cada estalo de válvula caem no quadro certo.
Uso: node sons/exportar_theta.ts > sons/theta.json && python sons/sintetizar.py"""
import json
import wave
from pathlib import Path

import numpy as np

SR = 32000
DUR = 162.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
base = Path(__file__).parent
th = np.array(json.loads((base / "theta.json").read_text()))
tt = np.arange(len(th)) / 200


def faixa(n, f0, f1):
    """Ruído limitado à faixa f0..f1 Hz."""
    sp = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    sp *= ((f >= f0) & (f <= f1)).astype(float) * (1 / np.maximum(f, 40) ** 0.35)
    x = np.fft.irfft(sp, n)
    return x / (np.abs(x).max() + 1e-9)


def env(pts):
    """Envoltória por pontos (segundo, ganho)."""
    x, y = zip(*pts)
    return np.interp(np.arange(N) / SR, x, y)


def bate(saida, t, som, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    fim = min(N, i + len(som))
    saida[i:fim] += som[: fim - i] * g


def tiro(dur, f, dec, ruido=0.3, fim=None):
    n = int(dur * SR)
    q = np.arange(n) / SR
    fr = np.full(n, float(f)) if fim is None else np.linspace(f, fim, n)
    fase = 2 * np.pi * np.cumsum(fr) / SR
    return (np.sin(fase) * (1 - ruido) + rng.standard_normal(n) * ruido) * np.exp(-q * dec)


mix = np.zeros(N)

# 1) Disparos: cada queima de qualquer cilindro, a cada 180 graus.
ganho_disparo = env([(0, .55), (2.2, .55), (9, .5), (10, .2), (25, .14), (40, .14), (57, .05), (67.5, .05), (70, .32), (84, .4), (97, .42), (98, .12), (113, .16), (114, .05), (124.9, .05), (125.3, .2), (136, .3), (143.5, .22), (156, .2), (161, 0), (162.5, 0)])
som_disparo = tiro(.11, 95, 34, .28, 42)
ind = np.floor((th - 360) / 180)
for k in np.nonzero(np.diff(ind) > 0)[0]:
    t = tt[k]
    bate(mix, t, som_disparo, ganho_disparo[min(N - 1, int(t * SR))] * (0.8 + .2 * rng.random()))

# 2) Ronco contínuo de fundo, para o motor nunca sumir de todo
mix += faixa(N, 35, 130) * env([(0, .42), (9, .35), (10, .12), (25, .1), (56, .1), (58, .02), (67.5, .02), (70, .22), (97, .3), (98, .1), (113, .12), (114, .05), (125, .08), (136, .25), (143.6, .25), (156, .18), (161, 0), (162.5, 0)])

# 3) Ar correndo pelos dutos
mix += faixa(N, 300, 2600) * env([(0, 0), (8.6, 0), (9.7, .26), (12, .12), (13.3, .08), (16.6, .04), (19.5, .28), (21.4, .34), (25, .2), (31, .08), (39.8, .04), (41.5, .22), (44, .06), (46, 0), (162.5, 0)])

# 4) Compressão: pressão subindo, um zumbido que cresce
fase = 2 * np.pi * np.cumsum(np.interp(np.arange(N) / SR, [50.4, 56.5], [120, 420])) / SR
mix += np.sin(fase) * env([(50.2, 0), (53, .05), (56.3, .12), (57.2, 0), (162.5, 0)]) * .9

# 5) Estalos de válvula: nas cenas em que se vê a válvula
clique = tiro(.05, 2400, 90, .55)
bate(mix, 47.05, tiro(.16, 620, 34, .4, 180), .6)  # "a válvula bate e fecha"
for a, b, g in [(34.8, 39.3, .22), (110.3, 113.3, .18), (2.2, 9, .05)]:
    i0, i1 = np.searchsorted(tt, [a, b])
    lob = np.floor(th[i0:i1] / 90)
    for k in np.nonzero(np.diff(lob) != 0)[0]:
        bate(mix, tt[i0 + k], clique, g)

# 6) Combustão: faísca, silêncio, chama crescendo e o golpe
for s in np.arange(58.45, 59.5, .037):
    bate(mix, s + rng.random() * .01, tiro(.03, 5200, 140, .85), .1 + .06 * rng.random())
mix += faixa(N, 90, 1500) * env([(59.6, 0), (62, .05), (66, .2), (67.85, .42), (69, .2), (72, .03), (75, 0), (162.5, 0)])
n_g = int(1.5 * SR)
golpe = tiro(1.5, 76, 3.2, .3, 27)
golpe[: int(.25 * SR)] += tiro(.25, 900, 16, .8) * .35
bate(mix, 67.85, golpe, .95)

# 7) Óleo e corrente
for s in rng.uniform(98, 102.2, 26):
    bate(mix, s, tiro(.05, 900 + rng.random() * 700, 70, .1, 1700), .05)
i0, i1 = np.searchsorted(tt, [102.2, 110.4])
elo = np.floor(th[i0:i1] * np.pi / 180 * 1.05 / .8)
som_elo = tiro(.016, 3300, 300, .6)
for k in np.nonzero(np.diff(elo) != 0)[0]:
    bate(mix, tt[i0 + k], som_elo, .08)

# 8) Água e radiador
mix += faixa(N, 120, 750) * env([(113.5, 0), (114.1, .2), (120.5, .15), (122, .03), (125, 0), (162.5, 0)])
for s in rng.uniform(114, 121, 42):
    bate(mix, s, tiro(.09, 350 + rng.random() * 500, 40, 0, 900 + rng.random() * 700), .09)
mix += faixa(N, 500, 5000) * env([(120.6, 0), (122, .12), (124.7, .1), (125, 0), (162.5, 0)])

# 9) Escape: gases rugindo, abafando no silencioso, e o som se abrindo lá fora
mix += faixa(N, 120, 2600) * env([(131, 0), (133.5, .2), (135, .34), (137.8, .3), (141.0, .3), (141.6, 0), (162.5, 0)])
mix += faixa(N, 60, 300) * env([(141, 0), (141.6, .34), (143.4, .3), (144.2, 0), (162.5, 0)])
# 10) Lá fora: pneu e vento
mix += faixa(N, 250, 3000) * env([(143.4, 0), (144.5, .11), (155, .1), (160, .02), (162.5, 0)])


# 11) Passagens pelo metal e capô
def vara(d):
    n = int(d * SR)
    return faixa(n, 200, 3500) * np.hanning(n)


for s, g in [(1.75, .3), (6.4, .14), (34.4, .14), (39.3, .14), (76, .2), (97.4, .22), (113.1, .22), (124.4, .22), (143.1, .26)]:
    bate(mix, s, vara(.75), g)
bate(mix, 4.3, tiro(.22, 130, 22, .3, 70), .3)

mix = np.tanh(mix * 1.3)
mix = mix / np.abs(mix).max() * .9
with wave.open(str(base.parent / "public" / "sons.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", round(N / SR, 1), "s; rms", round(float(np.sqrt((mix ** 2).mean())), 3))
