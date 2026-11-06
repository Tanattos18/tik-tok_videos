"""Sons do coração 100% sintetizados aqui, sem amostras nem serviços: tum-tá no tempo de `batidas(t)`.
Uso: python sons/sintetizar.py (precisa de numpy)."""
import wave
from pathlib import Path

import numpy as np

SR = 32000
DUR = 122.0
N = int(SR * DUR)
rng = np.random.default_rng(31)
base = Path(__file__).parent
tt = np.arange(N) / SR
BT = [0, 20, 22, 90, 92, 122]
BN = [0, 22, 23.2, 65.7, 67.9, 101.2]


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
s1 = tiro(.2, 62, 16, .06, 40)
s2 = tiro(.14, 92, 26, .08, 58)
ganho = env([(0, 1), (57, 1), (57.2, .25), (65.5, .25), (65.8, 1), (122, 1)])
for b in range(0, 102):
    for fase, som, g in [(.28, s1, 1), (.62, s2, .75)]:
        t = float(np.interp(b + fase, BN, BT))
        if t < DUR:
            bate(mix, t, som, g * ganho[min(N - 1, int(t * SR))])

# Sangue correndo: chiado grave
mix += faixa(80, 600) * env([(0, .1), (17, .12), (23, .22), (57, .2), (57.2, 0), (65.6, 0), (65.8, .2), (87, .3), (92, .14), (122, 0)])
# Faísca do marca-passo
for s in np.arange(24.5, 34, 1.6):
    bate(mix, s, tiro(.05, 3400, 80, .4), .22)
# Alvéolo: ar suave
mix += faixa(1200, 6000) * env([(57, 0), (57.5, .1), (65, .1), (65.6, 0), (122, 0)])
# Válvula fechando e segundo som em destaque
bate(mix, 48.95, tiro(.3, 75, 11, .05, 45), 1.1)
bate(mix, 87.7, tiro(.22, 100, 16, .05, 60), 1.0)
# Disparo pela aorta
mix += faixa(200, 3000) * env([(83.2, 0), (84.2, .3), (87, .35), (87.6, 0), (122, 0)])
mix = np.tanh(mix * 1.2)
mix = mix / np.abs(mix).max() * .9
with wave.open(str(base.parent / "public" / "sons.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", round(N / SR, 1), "s; rms", round(float(np.sqrt((mix ** 2).mean())), 3))
