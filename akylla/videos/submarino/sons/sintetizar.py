"""Sons do submarino 100% sintetizados aqui, sem amostras nem serviços.
Uso: python sons/sintetizar.py (precisa de numpy)."""
import wave
from pathlib import Path

import numpy as np

SR = 32000
DUR = 122.0
N = int(SR * DUR)
rng = np.random.default_rng(41)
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


def tiro(dur, f, dec, ruido=0.1, fim=None):
    n = int(dur * SR)
    q = np.arange(n) / SR
    fr = np.full(n, float(f)) if fim is None else np.linspace(f, fim, n)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * (1 - ruido) + rng.standard_normal(n) * ruido) * np.exp(-q * dec)


def bate(saida, t, som, g=1.0):
    i = int(t * SR)
    if 0 <= i < N:
        fim = min(N, i + len(som))
        saida[i:fim] += som[: fim - i] * g


mix = np.zeros(N)
# Mar na superfície
mix += faixa(250, 2000) * env([(0, .16), (13, .14), (13.2, .02), (107, .02), (109, .18), (122, .1)])
# Oceano por dentro: grave contínuo
mix += faixa(30, 160) * env([(0, .1), (13, .25), (47.5, .3), (65, .5), (97.8, .45), (109, .25), (122, .05)])
# Ar escapando e mar entrando
mix += faixa(1500, 7000) * env([(40.7, 0), (41.3, .28), (44, .28), (47, .12), (48, 0), (122, 0)])
mix += faixa(150, 900) * env([(44.2, 0), (45, .35), (50.5, .3), (51.5, 0), (122, 0)])
# Sopro de ar comprimido
mix += faixa(800, 6000) * env([(99.9, 0), (100.5, .42), (104, .36), (107, .2), (108, 0), (122, 0)])
for s in rng.uniform(47.5, 51, 40):
    bate(mix, s, tiro(.08, 300 + rng.random() * 500, 40, 0, 800 + rng.random() * 700), .14)
for s in rng.uniform(103, 109, 60):
    bate(mix, s, tiro(.08, 300 + rng.random() * 500, 40, 0, 800 + rng.random() * 700), .14)
# Sonar a cada 6 s na descida
for s in np.arange(53, 97, 6.0):
    bate(mix, s, tiro(1.2, 1250, 4.2, 0), .14)
# Casco: estalos ao apertar
for s in [75.5, 76.4, 77.6, 78.2, 79.1]:
    bate(mix, s, tiro(.3, 160 + rng.random() * 160, 9, .25, 80), .6)
# Hélice e motor elétrico
mix += faixa(60, 240) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * tt)) * env([(79.8, 0), (81, .2), (88, .18), (97.8, .12), (98, 0), (122, 0)])
mix = np.tanh(mix * 1.2)
mix = mix / np.abs(mix).max() * .9
with wave.open(str(base.parent / "public" / "sons.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", round(N / SR, 1), "s; rms", round(float(np.sqrt((mix ** 2).mean())), 3))
