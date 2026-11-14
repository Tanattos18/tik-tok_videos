"""Sons da geladeira 100% sintetizados aqui, sem amostras nem serviços.
Uso: python sons/sintetizar.py (precisa de numpy)."""
import wave
from pathlib import Path

import numpy as np

SR = 32000
DUR = 125.5
N = int(SR * DUR)
rng = np.random.default_rng(23)
base = Path(__file__).parent
tt = np.arange(N) / SR


def faixa(f0, f1, n=N):
    sp = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    sp *= ((f >= f0) & (f <= f1)).astype(float) * (1 / np.maximum(f, 40) ** 0.35)
    x = np.fft.irfft(sp, n)
    return x / (np.abs(x).max() + 1e-9)


def env(pts):
    x, y = zip(*pts)
    return np.interp(tt, x, y)


def tom(fr, g):
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * g


def tiro(dur, f, dec, ruido=0.3, fim=None):
    n = int(dur * SR)
    q = np.arange(n) / SR
    fr = np.full(n, float(f)) if fim is None else np.linspace(f, fim, n)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * (1 - ruido) + rng.standard_normal(n) * ruido) * np.exp(-q * dec)


def bate(saida, t, som, g=1.0):
    i = int(t * SR)
    if 0 <= i < N:
        fim = min(N, i + len(som))
        saida[i:fim] += som[: fim - i] * g


def vara(d):
    n = int(d * SR)
    return faixa(200, 3500, n) * np.hanning(n)


mix = np.zeros(N)

# Zumbido do compressor, o som da casa: 60 Hz e harmônicos. Para quando o motor descansa.
g_motor = env([(0, .22), (10, .22), (22, .28), (30, .36), (37, .46), (47, .3), (67.7, .22), (86.8, .2), (99.9, .24), (101, 0), (103.7, 0), (104.5, .2), (113.9, .28), (118, .36), (125, .24), (125.5, 0)])
for f, a in [(60, 1), (120, .7), (180, .28), (240, .12)]:
    mix += np.sin(2 * np.pi * f * tt) * a * g_motor

# Ambiente da cozinha
mix += faixa(200, 1500) * env([(0, .04), (37, .04), (37.3, 0), (47, 0), (47.3, .04), (67.7, .04), (68, 0), (86.8, 0), (87.1, .04), (125.5, 0)])

# Pistão: golpe a cada volta (período 2,4 s, topo em 1,2 s) e chiado do gás
fr = 37.3
for k in range(int(fr // 2.4), int(47 // 2.4) + 1):
    s = k * 2.4 + 1.2
    if fr <= s < 47:
        bate(mix, s, tiro(.3, 90, 14, .2, 45), .8)
mix += faixa(800, 5000) * env([(37.3, 0), (38, .12), (46.7, .18), (47, 0), (125.5, 0)]) * (0.55 + 0.45 * np.sin(2 * np.pi * tt / 2.4 - np.pi / 2))

# Calor saindo da serpentina: sopro morno
mix += faixa(150, 900) * env([(52, 0), (54, .1), (67, .12), (67.5, 0), (109, 0), (110, .12), (117.8, .12), (118, 0), (125.5, 0)])

# Líquido no tubo fino: assobio estreito, depois fervura
mix += tom(np.interp(tt, [68, 73, 74], [1400, 2600, 3600]), env([(68, 0), (70, .08), (73, .18), (74.6, 0), (125.5, 0)]))
mix += faixa(2500, 9000) * env([(73, 0), (75, .24), (79, .2), (86.6, .14), (87, 0), (125.5, 0)])
for s in rng.uniform(74.5, 86.5, 150):
    bate(mix, s, tiro(.04, 700 + rng.random() * 1500, 90, .05, 1800 + rng.random() * 1500), .09)

# Ar frio saindo da porta e vidro das portas
mix += faixa(1200, 7000) * env([(0, .1), (9, .08), (10, 0), (104, 0), (105.6, .12), (108.8, .1), (109, 0), (125.5, 0)])
bate(mix, 9.75, tiro(.16, 180, 26, .3, 90), .6)  # porta fechando
bate(mix, 103.95, tiro(.12, 260, 30, .4, 110), .35)  # porta abrindo
bate(mix, 100.0, tiro(.1, 120, 26, .3, 60), .4)  # relé desligando
bate(mix, 104.1, tiro(.1, 120, 26, .3, 60), .4)  # relé ligando

for s, g in [(37, .18), (46.7, .18), (67.4, .18), (86.5, .18), (103.4, .14), (108.7, .16), (117.6, .14)]:
    bate(mix, s, vara(.7), g)

mix = np.tanh(mix * 1.2)
mix = mix / np.abs(mix).max() * .9
with wave.open(str(base.parent / "public" / "sons.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", round(N / SR, 1), "s; rms", round(float(np.sqrt((mix ** 2).mean())), 3))
