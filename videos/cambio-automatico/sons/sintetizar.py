"""Sons do câmbio 100% sintetizados aqui, sem amostras nem serviços.
Uso: python sons/sintetizar.py (precisa de numpy)."""
import wave
from pathlib import Path

import numpy as np

SR = 32000
DUR = 120.0
N = int(SR * DUR)
rng = np.random.default_rng(53)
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


def tiro(dur, f, dec, ruido=0.2, fim=None):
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
# Motor em marcha lenta, sempre presente
mix += faixa(40, 170) * env([(0, .3), (35, .3), (74, .25), (120, .22)])
# Óleo correndo no conversor
mix += faixa(250, 1800) * env([(9.6, 0), (11, .22), (35, .24), (35.5, 0), (103.2, 0), (103.6, .22), (106, .1), (108.7, 0), (120, 0)])
# Assobio das engrenagens: muda com a marcha
g = env([(0, .05), (9.4, .05), (9.6, 0), (35.3, 0), (36, .07), (74, .07), (74.3, 0), (108.7, 0), (109.2, .07), (120, .04)])
fr = np.interp(tt, [0, 56.2, 56.4, 61.6, 61.8, 65.6, 65.8, 70.2, 70.4, 74, 120], [700, 700, 700, 700, 1050, 1050, 1350, 1350, 500, 500, 900])
mix += tom(fr, g) + tom(fr * 2, g * .4)
# Travas: cada troca de marcha
for s in [56.4, 61.8, 65.8, 70.4]:
    bate(mix, s, tiro(.14, 210, 26, .4, 90), .75)
# Discos apertando
for s in np.arange(78.8, 82, 1.6):
    bate(mix, s, tiro(.18, 150, 18, .5, 70), .5)
mix += faixa(1500, 7000) * env([(82.2, 0), (83, .14), (91.6, .14), (92, 0), (120, 0)])
bate(mix, 93, tiro(.2, 170, 16, .45, 80), .55)
bate(mix, 105.3, tiro(.2, 130, 18, .4, 70), .75)
mix = np.tanh(mix * 1.2)
mix = mix / np.abs(mix).max() * .9
with wave.open(str(base.parent / "public" / "sons.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", round(N / SR, 1), "s; rms", round(float(np.sqrt((mix ** 2).mean())), 3))
