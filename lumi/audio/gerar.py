"""Gera vozes, músicas e mixagem de "Lumi e a Estrelinha", sem amostras: tudo sintetizado aqui, e voz do Edge.
Saída: public/audio.wav e src/linha.json; com "ep2", public/ep2.wav e src/ep2/linha.json.
Uso: programas/voz/.venv/Scripts/python projetos-avulsos/remotion/lumi-historinhas/audio/gerar.py [ep2]"""
import asyncio
import json
import os
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

AQUI = Path(__file__).parent
RAIZ = AQUI.parents[2]
sys.path.insert(0, str(RAIZ / "programas" / "voz"))
EP = sys.argv[1] if len(sys.argv) > 1 else ""
sys.path.insert(0, str(AQUI / EP if EP else AQUI))
from falar_natural import VOZES as EDGE  # noqa: E402
from falar_natural import mp3_para_pcm, sintetizar  # noqa: E402
import historia  # noqa: E402
from historia import ACORDES, BPM, MUSICAS, ROTEIRO, VOZES  # noqa: E402

SR = 44100
TAXA_VOZ = 24000
CACHE = AQUI / "cache"
CACHE.mkdir(exist_ok=True)
rng = np.random.default_rng(5)
# Canto: "atual" (afina forte, com coro), "leve" (música mais grave, afinação menor, sem coro), "ritmado" (sem afinar)
CANTO = os.environ.get("CANTO", "ace")
TRANSP = -5 if CANTO == "leve" else 0


def para_sr(x, de=TAXA_VOZ, para=SR):
    n = int(len(x) * para / de)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)


def rubberband(x, tempo=1.0, pitch=1.0, sr=SR, formante="shifted"):
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d) / "a.wav", Path(d) / "b.wav"
        with wave.open(str(a), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(a), "-af", f"rubberband=tempo={tempo:.4f}:pitch={pitch:.4f}:pitchq=quality:formant={formante}", str(b)], check=True)
        with wave.open(str(b)) as w:
            return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32767


async def tts(texto, voz, vel):
    import hashlib
    nome = hashlib.md5(f"{texto}|{voz}|{vel}".encode()).hexdigest()
    chave, pcm_f = CACHE / f"{nome}.json", CACHE / f"{nome}.pcm"
    if chave.exists() and pcm_f.exists():
        return np.frombuffer(pcm_f.read_bytes(), np.int16).astype(float) / 32767, json.loads(chave.read_text(encoding="utf-8"))
    # 13/11/2026: o Edge às vezes não devolve áudio (rate limit do serviço grátis).
    # Tenta de novo antes de desistir — o que já saiu fica no cache, então um retomada
    # continua de onde parou (mesma regra do PROCESSO: até 3 tentativas).
    for tentativa in range(4):
        try:
            mp3, pal = await sintetizar(texto, EDGE[voz], vel)
            break
        except Exception as erro:  # NoAudioReceived e congêneres de rede/serviço
            if tentativa == 3:
                raise
            print(f"voz falhou ({erro.__class__.__name__}), tentativa {tentativa + 1}/4 em {5 + 5 * tentativa}s: {texto[:50]}")
            await asyncio.sleep(5 + 5 * tentativa)
    b = mp3_para_pcm(mp3)
    pcm_f.write_bytes(b)
    chave.write_text(json.dumps(pal, ensure_ascii=False), encoding="utf-8")
    return np.frombuffer(b, np.int16).astype(float) / 32767, pal


def f0(x, sr):
    x = x - x.mean()
    if len(x) < 2048:
        x = np.pad(x, (0, 2048 - len(x)))
    meio = len(x) // 2
    seg = x[max(0, meio - 1024): meio + 1024] * np.hanning(min(2048, len(x)))[: len(x[max(0, meio - 1024): meio + 1024])]
    c = np.fft.irfft(np.abs(np.fft.rfft(seg, 4096)) ** 2)
    a, b = int(sr / 500), int(sr / 90)
    return sr / (a + int(np.argmax(c[a:b])))


# ---------- Instrumentos ----------
def midi(n):
    return 440 * 2 ** ((n + TRANSP - 69) / 12)


def marimba(f, d=0.7):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 20) + 0.15 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 50)) * (1 - np.exp(-t * 900))


def sino(f, d=1.8):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 5) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 11)) * (1 - np.exp(-t * 2000))


def ukulele(f, d=0.8):
    # Karplus-Strong: corda pinçada
    n = int(d * SR)
    per = int(SR / f)
    buf = rng.uniform(-1, 1, per)
    y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % per]
        buf[i % per] = 0.5 * (buf[i % per] + buf[(i + 1) % per]) * 0.996
    return y * 0.8


def baixo(f, d=0.5):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3.5) * (1 - np.exp(-t * 300))


def chocalho(d=0.05):
    n = int(d * SR)
    return rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 90)


def palma():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return rng.standard_normal(n) * (np.exp(-t * 55) + 0.5 * np.exp(-np.abs(t - 0.012) * 300))


def por(alvo, i, som, g=1.0):
    i = int(i)
    if 0 <= i < len(alvo):
        f = min(len(alvo), i + len(som))
        alvo[i:f] += som[: f - i] * g


def reverb(x, seg=1.6, mix=0.22):
    n = int(seg * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * (6 / seg))
    ir[: int(0.012 * SR)] = 0
    L = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
    y = y / (np.abs(y).max() + 1e-9) * (np.abs(x).max() + 1e-9)
    return x + y * mix


ACORDE_NOTAS = {"C": [48, 60, 64, 67], "F": [41, 60, 65, 69], "G": [43, 59, 62, 67], "Am": [45, 60, 64, 69]}


def musica_ace(nome, total):
    """Música gerada pelo ACE-Step, com a voz da Lumi. A final do ep. 1 repete o tema."""
    base = MUSICAS[nome].get("arquivo") or ("tema" if nome == "final" else nome)
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "a.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(AQUI / "ace" / f"{base}.mp3"), "-ac", "1", "-ar", str(SR), str(w)], check=True)
        with wave.open(str(w)) as f:
            x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float) / 32767
    info = json.loads((AQUI / "ace" / f"{base}.json").read_text(encoding="utf-8"))
    # O ACE-Step deixa 7 a 10 s de silêncio no fim da faixa: a turma ficava dançando sem som (crítica de 12/11/2026).
    # Corta a música no começo do primeiro silêncio longo depois da última palavra cantada.
    win = int(0.05 * SR)
    rms = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same") + 1e-12)
    pico = rms.max()
    ultima = int(max(p["end"] for p in info["palavras"]) * SR)
    calado = rms < pico * 0.03  # cerca de -30 dB abaixo do pico
    seguido = int(1.5 * SR)
    i = ultima
    while i < len(x) - seguido:
        if calado[i] and calado[i:i + seguido].all():
            total = min(total, i / SR + 0.4)
            break
        i += win
    # 16/11/2026 (crítica do usuário: a turma dançava 20 a 30 s sem música): se o fim da faixa tiver chiado baixo,
    # a busca de silêncio acima não acha nada. Corte garantido: no máximo 3,5 s depois da última palavra cantada.
    total = min(total, ultima / SR + 3.5)
    n = int(total * SR)
    x = np.pad(x, (0, max(0, n - len(x))))[:n]
    x = x / (np.abs(x).max() + 1e-9) * 0.8 # as músicas têm volumes diferentes
    k = int(0.05 * SR)
    x[:k] *= np.linspace(0, 1, k)
    k = int(1.2 * SR)
    x[-k:] *= np.linspace(1, 0, k)
    palavras = [{"text": p["text"], "start": p["start"], "end": p["end"], "nota": p["nota"]} for p in info["palavras"]]
    # Cada verso da letra começa em múltiplo de 8 batidas
    for w, escrita in zip(palavras, MUSICAS[nome]["letra"]):
        w["novaLinha"] = escrita[1] % 8 == 0
    # Música cortada antes do fim (ex.: abertura só com o 1º refrão): o karaokê não mostra o que não toca
    palavras = [w for w in palavras if w["start"] < total - 1.0]
    # O transcritor às vezes marca a 1ª palavra da frase cedo demais, na pausa antes dela
    for w, prox in zip(palavras, palavras[1:]):
        if prox["start"] - w["start"] > 1.6:
            w["start"] = round(prox["start"] - 0.6, 3)
        w["end"] = round(min(w["end"], prox["start"]), 3) if w["end"] > w["start"] else round(min(w["start"] + 0.3, prox["start"]), 3)
        if w["end"] <= w["start"]:
            w["end"] = round(min(w["start"] + 0.3, prox["start"]), 3)
    return x, palavras, palavras[0]["start"], total, info["periodo"], info["fase"]


async def musica(nome):
    cfg = MUSICAS[nome]
    beat = 60 / BPM
    comp = 4 * beat
    abre = cfg["abre"] * comp
    total = cfg.get("duracao") or abre + cfg["compassos"] * comp + 2 * comp
    n = int(total * SR)
    if CANTO == "ace":
        return musica_ace(nome, total)
    banda = np.zeros(n)
    acordes = ACORDES[nome]
    seq = ([acordes[0]] * cfg["abre"]) + acordes + [acordes[-1], acordes[-1]]
    for c, a in enumerate(seq):
        t0 = c * comp
        nt = ACORDE_NOTAS[a]
        for k in range(4):
            tb = t0 + k * beat
            if c < len(seq) - 1:
                por(banda, tb * SR, baixo(midi(nt[0]), 0.5), 0.5 if k % 2 == 0 else 0.25)
            por(banda, tb * SR, ukulele(midi(nt[1 + (k % 3)]), 0.7), 0.3)
            por(banda, (tb + beat / 2) * SR, ukulele(midi(nt[1 + ((k + 1) % 3)]), 0.5), 0.2)
            por(banda, tb * SR, chocalho(), 0.09)
            por(banda, (tb + beat / 2) * SR, chocalho(), 0.06)
            if k % 2 == 1 and c < len(seq) - 2:
                por(banda, tb * SR, palma(), 0.17)
        por(banda, t0 * SR, sino(midi(nt[3] + 12), 2), 0.08)
    letra = cfg["letra"]
    voz = np.zeros(n)
    guia = np.zeros(n)
    palavras = []
    # A voz canta palavra por palavra: afina em cada nota e ajusta a duração.
    frase = " ".join(p[0] for p in letra)
    # Agrupa em frases curtas para o Edge falar com naturalidade
    blocos, atual = [], []
    for p in letra:
        if atual and p[1] - (atual[-1][1] + atual[-1][2]) >= 1:
            blocos.append(atual)
            atual = []
        atual.append(p)
    blocos.append(atual)
    for bloco in blocos:
        x, pal = await tts(" ".join(p[0] for p in bloco), "thalita", "+0%")
        x = para_sr(x)
        if len(pal) != len(bloco):
            print("  aviso: palavras diferentes", nome, [p["text"] for p in pal], [b[0] for b in bloco])
        for j, (pv, ini, dur, nota) in enumerate(bloco):
            alvo_d = dur * beat * 0.92
            t_ini = abre + ini * beat
            palavras.append({"text": pv, "start": round(t_ini, 3), "end": round(t_ini + dur * beat * 0.92, 3), "nota": nota})
            por(guia, t_ini * SR, marimba(midi(nota + 12), min(1.0, dur * beat + 0.3)), 0.2)
            if j >= len(pal):
                continue
            a = int(pal[j]["start"] * SR)
            b = int((pal[j]["end"] + 0.03) * SR)
            seg = x[a:b]
            if len(seg) < 400:
                continue
            f = f0(seg, SR)
            if CANTO == "atual":
                ratio = float(np.clip(midi(nota + 12) / f, 0.6, 2.0))
            elif CANTO == "leve":
                ratio = float(np.clip(midi(nota) / f, 0.8, 1.6))
            else:
                ratio = 1.0
            tempo = float(np.clip(len(seg) / SR / alvo_d, 0.3, 3.0) if CANTO == "atual" else np.clip(len(seg) / SR / alvo_d, 0.6, 1.6))
            s = rubberband(seg, tempo, ratio, formante="shifted" if CANTO == "atual" else "preserved")
            ramp = np.minimum(1, np.minimum(np.arange(len(s)), np.arange(len(s))[::-1]) / (0.012 * SR))
            s = s * ramp
            por(voz, t_ini * SR, s, 1)
            # coro: mais duas vozes com leve diferença
            if CANTO == "atual":
                por(voz, (t_ini + 0.018) * SR, rubberband(s, 1.0, 1.012), 0.45)
                por(voz, (t_ini + 0.03) * SR, rubberband(s, 1.0, 0.99), 0.4)
    mix = reverb(banda, 1.2, 0.14) * 0.8 + reverb(guia, 1.4, 0.3) * 0.6 + reverb(voz / (np.abs(voz).max() + 1e-9), 1.6, 0.28) * 0.62
    fade = np.ones(n)
    fade[-int(comp * SR):] = np.linspace(1, 0, int(comp * SR))
    return mix * fade, palavras, abre, total, beat, 0.0


def sob(n, inicio, mood="calmo"):
    """Fundo das falas: valsa de caixinha de música."""
    x = np.zeros(n)
    bpm = 72 if mood != "tenso" else 54
    beat = 60 / bpm
    prog = [["C", "G", "Am", "F"], ["C", "F", "G", "C"]][0 if mood != "tenso" else 1]
    if mood == "tenso":
        prog = ["Am", "F", "Am", "G"]
    mel = [72, 76, 79, 76, 74, 77, 79, 74, 69, 72, 76, 72, 65, 69, 72, 77]
    t = 0.0
    c = 0
    while t * SR < n:
        a = ACORDE_NOTAS[prog[c % 4]]
        por(x, t * SR, baixo(midi(a[0] + 12), 1.4), 0.2)
        for k in range(3):
            por(x, (t + k * beat) * SR, marimba(midi(a[1 + k] + 12), 0.9), 0.1 if k else 0.14)
        if c % 2 == 0 or mood != "tenso":
            por(x, (t + 2 * beat) * SR, sino(midi(mel[(c * 3) % len(mel)] + 12), 1.8), 0.07)
        t += 3 * beat
        c += 1
    return reverb(x, 2.0, 0.35)


BIBLIOTECA = AQUI.parents[1] / "sons" / "biblioteca"


def amostra(nome, dur=None):
    """Som real CC0 da Openverse (canais/sons/biblioteca, créditos em creditos.json), mono, normalizado."""
    arq = next(BIBLIOTECA.glob(f"{nome}*.mp3"))
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "a.wav"
        filtro = ["-t", str(dur)] if dur else []
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(arq), *filtro, "-ac", "1", "-ar", str(SR), str(w)], check=True)
        with wave.open(str(w)) as f:
            x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float) / 32767
    k = min(len(x), int(0.25 * SR))
    x[-k:] *= np.linspace(1, 0, k)
    return x / (np.abs(x).max() + 1e-9) * 0.8


def efeito(tipo):
    if tipo.startswith("som:"):
        partes = tipo.split(":")
        return amostra(partes[1], float(partes[2]) if len(partes) > 2 else None)
    if tipo == "trombeta":
        # Trombeta de chifre de carneiro (shofar), sintetizada: nota grave que sobe um pouco, com harmônicos e vibrato leve
        k = int(2.8 * SR)
        t = np.arange(k) / SR
        f = 196 * (1 + 0.06 * (1 - np.exp(-t * 6))) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum(np.sin(h * ph) / h ** 0.8 for h in range(1, 9))
        env = (1 - np.exp(-t * 18)) * np.exp(-np.maximum(0, t - 2.0) * 3)
        return y * env * 0.22
    if tipo == "pisca":
        return sino(midi(96), 0.7) * 0.5 + sino(midi(103), 0.7) * 0.3
    if tipo == "queda":
        d = 2.8
        k = int(d * SR)
        t = np.arange(k) / SR
        f = 2400 * np.exp(-t * 1.0) + 180
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 0.5) * 0.3 + rng.standard_normal(k) * np.exp(-t * 1.0) * 0.05
    if tipo == "boing":
        k = int(0.35 * SR)
        t = np.arange(k) / SR
        f = 200 + 700 * t / 0.35 + 60 * np.sin(2 * np.pi * 22 * t)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 0.5
    if tipo == "subida":
        k = int(5.0 * SR)
        t = np.arange(k) / SR
        y = np.zeros(k)
        for i, nota in enumerate([72, 76, 79, 84, 88, 91, 96, 100]):
            por(y, i * 0.42 * SR, sino(midi(nota), 1.7), 0.32)
        return y
    if tipo == "chuva":
        k = int(13 * SR)
        y = rng.standard_normal(k) - np.convolve(rng.standard_normal(k), np.ones(12) / 12, mode="same")
        e = np.ones(k)
        e[: SR] = np.linspace(0, 1, SR)
        e[-3 * SR:] = np.linspace(1, 0, 3 * SR)
        return y * e * 0.32
    if tipo == "trovao":
        k = int(3.2 * SR)
        t = np.arange(k) / SR
        y = np.convolve(rng.standard_normal(k), np.ones(300) / 300, mode="same") * 12
        return y * np.exp(-t * 1.3) * (1 - np.exp(-t * 18))
    if tipo == "pega":
        y = np.zeros(int(1.6 * SR))
        for i, nota in enumerate([84, 88, 91, 96]):
            por(y, i * 0.09 * SR, sino(midi(nota), 1.2), 0.42)
        return y
    if tipo == "bloco":
        k = int(0.2 * SR)
        t = np.arange(k) / SR
        return (np.sin(2 * np.pi * 170 * t) * np.exp(-t * 28) + rng.standard_normal(k) * np.exp(-t * 70) * 0.35) * 0.8
    if tipo == "vento":
        k = int(9 * SR)
        y = np.convolve(rng.standard_normal(k), np.ones(48) / 48, mode="same")
        return y * (0.5 + 0.5 * np.sin(np.arange(k) / SR * 1.3)) * np.hanning(k) * 2.2
    return np.zeros(100)


async def principal():
    faixas = []
    linha = []
    t = 0.0
    cenas = []
    # Primeiro, sintetiza tudo em ordem
    for item in ROTEIRO:
        if item[0] == "musica":
            m, pal, abre, dur, periodo, fase = await musica(item[1])
            cenas.append({"id": "musica_" + item[1], "de": t, "ate": t + dur, "musica": item[1], "abre": abre, "periodo": periodo, "fase": fase, "palavras": [{**p, "start": round(p["start"] + t, 3), "end": round(p["end"] + t, 3)} for p in pal]})
            faixas.append(("musica", t, m))
            t += dur + 0.3
            print("musica", item[1], round(dur, 1))
            continue
        cid, linhas = item
        ini = t
        falas = []
        t += 0.7
        for k_fala, (quem, texto) in enumerate(linhas):
            t += getattr(historia, "PAUSAS", {}).get((cid, k_fala - 1), 0.0)  # espaço para o som real depois da fala anterior
            voz, vel, afin = VOZES[quem]
            x, pal = await tts(texto, voz, vel)
            x = para_sr(x)
            ca = max(0.0, pal[0]["start"] - 0.05)
            cb = pal[-1]["end"] + 0.2
            seg = x[int(ca * SR): int(cb * SR)]
            if afin != 1.0:
                seg = rubberband(seg, 1.0, afin)
            faixas.append(("fala", t, seg))
            falas.append({"quem": quem, "texto": texto, "de": round(t, 3), "ate": round(t + len(seg) / SR, 3), "palavras": [{"text": p["text"], "start": round(t + p["start"] - ca, 3), "end": round(t + p["end"] - ca, 3)} for p in pal]})
            t += len(seg) / SR + (0.55 if quem == "N" else 0.42)
        t += 0.6
        cenas.append({"id": cid, "de": ini, "ate": t, "falas": falas})
        print(cid, round(t - ini, 1))
    total = t + 2.0
    n = int(total * SR)
    voz = np.zeros(n)
    mus = np.zeros(n)
    for tipo, a, x in faixas:
        if tipo == "fala":
            por(voz, a * SR, x, 1)
        else:
            por(mus, a * SR, x, 1)
    # Fundo das falas, por cena
    fundo = np.zeros(n)
    for c in cenas:
        if "falas" not in c:
            continue
        a, b = int(c["de"] * SR), int(c["ate"] * SR)
        s = sob(b - a + SR, 0, "tenso" if c["id"] == "morro" else "calmo")[: b - a]
        env = np.ones(len(s))
        k = int(0.8 * SR)
        env[:k] = np.linspace(0, 1, k)
        env[-k:] = np.linspace(1, 0, k)
        por(fundo, a, s * env, 1)
    # Efeitos sonoros ligados às falas
    ef = np.zeros(n)
    pega = {c["id"]: c for c in cenas}

    def fala_t(cid, i):
        return pega[cid]["falas"][i]["de"]
    if hasattr(historia, "EFEITOS"):
        for tipo, cid, i, atraso, ganho, *ref in historia.EFEITOS:
            # ref "fim": o atraso conta a partir do fim da fala (som real depois da onomatopeia dita)
            base = pega[cid]["falas"][i]["ate"] if ref == ["fim"] else fala_t(cid, i)
            por(ef, (base + atraso) * SR, efeito(tipo), ganho)
    else:
        por(ef, fala_t("queda", 2) * SR, efeito("queda"), 0.8)
        for i in [3, 4, 5]:
            por(ef, (fala_t("lagoa", i) + 0.7) * SR, efeito("boing"), 0.85)
        por(ef, (pega["morro"]["de"] + 0.8) * SR, efeito("vento"), 0.5)
        por(ef, fala_t("ceu", 2) * SR, efeito("subida"), 0.7)
        por(ef, fala_t("casa", 3) * SR + 1.5 * SR, efeito("pisca"), 0.5)
        for i in [2, 4]:
            for s in [0.6, 1.1]:
                por(ef, (fala_t("clareira", i) + s) * SR, efeito("pisca"), 0.4)
        for s in [1.2, 1.8]:
            por(ef, (fala_t("ceu", 5) + s) * SR, efeito("pisca"), 0.4)
        for s in [0, 1.2, 2.4, 3.1, 3.9, 4.3, 4.7, 5.0, 5.3, 5.6]:
            por(ef, (fala_t("morro", 9) + s) * SR, efeito("pisca"), 0.33)
    # Compressão suave da música sob a voz (ducking)
    env_v = np.convolve(np.abs(voz), np.ones(4410) / 4410, mode="same")
    duck = 1 - 0.4 * np.clip(env_v / (env_v.max() + 1e-9) * 3, 0, 1)
    voz = reverb(voz / (np.abs(voz).max() + 1e-9), 0.8, 0.07)
    mix = voz * 0.92 + fundo / (np.abs(fundo).max() + 1e-9) * 0.17 * duck + mus / (np.abs(mus).max() + 1e-9) * 0.82 + ef * 0.5
    mix = np.tanh(mix * 1.05)
    mix = mix / np.abs(mix).max() * 0.95
    bruto = AQUI / "mix.wav"
    with wave.open(str(bruto), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    saida = AQUI.parent / "public" / (f"{EP}.wav" if EP else "audio.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(bruto), "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "1", str(saida)], check=True)
    (AQUI.parent / "src" / EP / "linha.json").write_text(json.dumps({"duracao": total, "cenas": cenas}, ensure_ascii=False, indent=0), encoding="utf-8")
    print("total", round(total, 1), "s =", int(total // 60), "min", round(total % 60), "s; falas:", sum(len(c.get("falas", [])) for c in cenas))
    for c in cenas:
        print(c["id"], round(c["de"], 1), round(c["ate"], 1))


if __name__ == "__main__":
    asyncio.run(principal())
