"""Peças de sintetizar som, sem amostras nem serviços. Use com: from sons import Mix (PYTHONPATH=base)."""
import wave
from pathlib import Path

import numpy as np


class Mix:
    def __init__(self, dur, semente=1, sr=32000):
        self.sr, self.dur = sr, dur
        self.n = int(sr * dur)
        self.tt = np.arange(self.n) / sr
        self.rng = np.random.default_rng(semente)
        self.x = np.zeros(self.n)

    def faixa(self, f0, f1, n=None):
        n = n or self.n
        sp = np.fft.rfft(self.rng.standard_normal(n))
        f = np.fft.rfftfreq(n, 1 / self.sr)
        sp *= ((f >= f0) & (f <= f1)).astype(float) * (1 / np.maximum(f, 40) ** 0.35)
        x = np.fft.irfft(sp, n)
        return x / (np.abs(x).max() + 1e-9)

    def env(self, pts):
        a, b = zip(*pts)
        return np.interp(self.tt, a, b)

    def ruido(self, f0, f1, pts):
        self.x += self.faixa(f0, f1) * self.env(pts)

    def tom(self, fr, pts):
        fr = np.full(self.n, float(fr)) if np.isscalar(fr) else fr
        self.x += np.sin(2 * np.pi * np.cumsum(fr) / self.sr) * self.env(pts)

    def tiro(self, dur, f, dec, ruido=0.2, fim=None):
        n = int(dur * self.sr)
        q = np.arange(n) / self.sr
        fr = np.full(n, float(f)) if fim is None else np.linspace(f, fim, n)
        return (np.sin(2 * np.pi * np.cumsum(fr) / self.sr) * (1 - ruido) + self.rng.standard_normal(n) * ruido) * np.exp(-q * dec)

    def bate(self, t, som, g=1.0):
        i = int(t * self.sr)
        if 0 <= i < self.n:
            fim = min(self.n, i + len(som))
            self.x[i:fim] += som[: fim - i] * g

    def sopro(self, t, g=0.18, d=0.7):
        n = int(d * self.sr)
        self.bate(t, self.faixa(200, 3500, n) * np.hanning(n), g)

    def salvar(self, pasta):
        m = np.tanh(self.x * 1.2)
        m = m / np.abs(m).max() * 0.9
        with wave.open(str(Path(pasta) / "public" / "sons.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(self.sr)
            w.writeframes((m * 32767).astype(np.int16).tobytes())
        print("ok", round(self.n / self.sr, 1), "s; rms", round(float(np.sqrt((m ** 2).mean())), 3))
