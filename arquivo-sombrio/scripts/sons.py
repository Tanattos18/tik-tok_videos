"""Trilha e efeitos sintetizados do Arquivo Sombrio (originais, sem direitos de terceiros).

Uso: programas/voz/.venv/Scripts/python -I canais/arquivo-sombrio/scripts/sons.py PASTA_DO_EPISODIO DURACAO_SEGUNDOS
Grava em PASTA/public/sons/: trilha.wav (drone grave com vento), telefone.wav, impacto.wav, batimento.wav, zumbido.wav.
"""
import sys
import wave
from pathlib import Path

import numpy as np

TAXA = 44100
rng = np.random.default_rng(9)


def salvar(caminho: Path, x: np.ndarray) -> None:
    x = x / max(1e-9, np.max(np.abs(x))) * 0.89
    estereo = np.repeat((x * 32767).astype(np.int16)[:, None], 2, axis=1)
    with wave.open(str(caminho), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(TAXA)
        w.writeframes(estereo.tobytes())


def passa_baixa(x: np.ndarray, corte: float) -> np.ndarray:
    a = np.exp(-2 * np.pi * corte / TAXA)  # filtro de 1 polo, aplicado 2x
    for _ in range(2):
        y = np.empty_like(x)
        acc = 0.0
        for i in range(0, len(x), 4096):  # em blocos para não travar a CPU com um loop por amostra
            bloco = x[i:i + 4096]
            out = np.empty_like(bloco)
            for j, v in enumerate(bloco):
                acc = (1 - a) * v + a * acc
                out[j] = acc
            y[i:i + 4096] = out
        x = y
    return x


def envelope(n: int, ataque: float, queda: float) -> np.ndarray:
    t = np.arange(n) / TAXA
    return np.minimum(1, t / max(ataque, 1e-4)) * np.exp(-t / queda)


def trilha(dur: float) -> np.ndarray:
    t = np.arange(int(dur * TAXA)) / TAXA
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * t / 11)
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.35 * np.sin(2 * np.pi * 82.6 * t + np.sin(t * 0.3))) * lfo
    # dissonância que cresce e some a cada ~23 s (segunda menor)
    swell = np.clip(np.sin(2 * np.pi * t / 23), 0, None) ** 3
    disson = 0.25 * (np.sin(2 * np.pi * 220 * t) + np.sin(2 * np.pi * 233.1 * t)) * swell
    vento = passa_baixa(rng.normal(0, 1, len(t)) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 7.3) ** 2), 500) * 6
    x = drone * 0.5 + disson * 0.35 + vento * 0.4
    fade = np.minimum(1, t / 2.5) * np.minimum(1, (dur - t) / 3)
    return x * fade


def telefone() -> np.ndarray:
    # toque de telefone antigo: 425 Hz modulado, dois toques de 1 s
    t = np.arange(int(3.2 * TAXA)) / TAXA
    tom = np.sin(2 * np.pi * 425 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * t)))
    porta = ((t % 1.6) < 1.0).astype(float)
    return passa_baixa(tom * porta, 3000)


def impacto() -> np.ndarray:
    n = int(3.0 * TAXA)
    t = np.arange(n) / TAXA
    grave = np.sin(2 * np.pi * (60 - 25 * t / 3) * t) * envelope(n, 0.005, 0.9)
    ruido = passa_baixa(rng.normal(0, 1, n), 900) * envelope(n, 0.002, 0.25) * 4
    return grave + ruido


def batimento() -> np.ndarray:
    n = int(1.6 * TAXA)
    x = np.zeros(n)
    for ini, amp in ((0.0, 1.0), (0.28, 0.7)):
        k = int(ini * TAXA)
        m = int(0.35 * TAXA)
        tt = np.arange(m) / TAXA
        x[k:k + m] += amp * np.sin(2 * np.pi * 48 * tt) * envelope(m, 0.004, 0.08)
    return x


def zumbido() -> np.ndarray:
    # tensão subindo antes do Vulto
    n = int(4.0 * TAXA)
    t = np.arange(n) / TAXA
    f = 180 + 260 * (t / 4) ** 2
    x = np.sin(2 * np.pi * np.cumsum(f) / TAXA) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.06) / TAXA)
    return x * (t / 4) ** 1.5


def main() -> None:
    pasta = Path(sys.argv[1]).resolve() / "public" / "sons"
    dur = float(sys.argv[2])
    pasta.mkdir(parents=True, exist_ok=True)
    for nome, sinal in (("trilha", trilha(dur)), ("telefone", telefone()), ("impacto", impacto()), ("batimento", batimento()), ("zumbido", zumbido())):
        salvar(pasta / f"{nome}.wav", sinal)
        assert (pasta / f"{nome}.wav").stat().st_size > 1000
        print("ok", nome, f"{len(sinal) / TAXA:.1f}s")


main()
