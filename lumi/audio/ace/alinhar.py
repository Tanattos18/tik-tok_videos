"""Descobre quando cada palavra da letra é cantada e o pulso da música gerada.
Saída: audio/ace/NOME.json (palavras, período e fase da batida).
Uso: programas/legendas/.venv/Scripts/python projetos-avulsos/remotion/lumi-historinhas/audio/ace/alinhar.py [nome ...]"""
import difflib
import importlib.util
import json
import subprocess
import sys
import tempfile
import unicodedata
import wave
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

AQUI = Path(__file__).parent


def carregar(caminho):
    spec = importlib.util.spec_from_file_location("h" + str(abs(hash(str(caminho)))), caminho)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


ep1 = carregar(AQUI.parent / "historia.py")
ep2 = carregar(AQUI.parent / "ep2" / "historia.py")
ep3 = carregar(AQUI.parent / "ep3" / "historia.py")
ep4 = carregar(AQUI.parent / "ep4" / "historia.py")
ep5 = carregar(AQUI.parent / "ep5" / "historia.py")
ep6 = carregar(AQUI.parent / "ep6" / "historia.py")
ep7 = carregar(AQUI.parent / "ep7" / "historia.py")
LETRAS = {"tema": ep2.TEMA, "conta": ep1.CONTA, "pula": ep2.PULA, "cores": ep2.CORES, "bloco": ep3.BLOCO, "tempo": ep3.TEMPO, "toc": ep4.TOC, "estatua": ep5.ESTATUA, "ninar": ep6.NINAR, "horta": ep7.HORTA}


def norma(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if c.isalnum() and not unicodedata.combining(c))


def alinhar(letra, ouvidas):
    """Alinha duas listas de palavras, permitindo erros de transcrição."""
    a = [norma(p[0]) for p in letra]
    b = [norma(w["text"]) for w in ouvidas]
    n, m = len(a), len(b)
    pont = np.zeros((n + 1, m + 1))
    for i in range(1, n + 1):
        pont[i, 0] = pont[i - 1, 0] - 0.3
    for j in range(1, m + 1):
        pont[0, j] = pont[0, j - 1] - 0.1
    sim = np.zeros((n, m))
    for i in range(n):
        for j in range(m):
            sim[i, j] = difflib.SequenceMatcher(None, a[i], b[j]).ratio()
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            s = sim[i - 1, j - 1]
            pont[i, j] = max(pont[i - 1, j - 1] + (s * 2 - 0.7), pont[i - 1, j] - 0.3, pont[i, j - 1] - 0.1)
    pares = {}
    i, j = n, m
    while i > 0 and j > 0:
        s = sim[i - 1, j - 1]
        if abs(pont[i, j] - (pont[i - 1, j - 1] + (s * 2 - 0.7))) < 1e-9:
            if s >= 0.55:
                pares[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif abs(pont[i, j] - (pont[i - 1, j] - 0.3)) < 1e-9:
            i -= 1
        else:
            j -= 1
    return pares


def pulso(x, sr):
    """Período e fase da batida, por pente sobre o envelope de ataques."""
    q = 512
    e = np.array([np.sum(np.abs(x[i: i + q])) for i in range(0, len(x) - q, q)])
    o = np.maximum(0, np.diff(e))
    tq = q / sr
    melhor = (0, 0.6, 0.0)
    for per in np.arange(0.5, 0.72, 0.002):
        for fase in np.arange(0, per, 0.02):
            idx = ((np.arange(fase, len(o) * tq, per)) / tq).astype(int)
            idx = idx[idx < len(o)]
            v = o[idx].mean()
            if v > melhor[0]:
                melhor = (v, float(per), float(fase))
    return melhor[1], melhor[2]


modelo = WhisperModel("small", device="cpu", compute_type="int8")
def de_txt(nome):
    """Letra de clipe: audio/ace/NOME.txt com [verse]/[chorus]; guarda o número do verso de cada palavra."""
    versos = [l.strip() for l in (AQUI / f"{nome}.txt").read_text(encoding="utf-8").splitlines() if l.strip() and not l.strip().startswith("[")]
    letra = ep7.letra("\n".join(versos))
    linhas = [i for i, v in enumerate(versos) for _ in v.split()]
    return letra, linhas


for nome in sys.argv[1:] or list(LETRAS):
    arq = AQUI / f"{nome}.mp3"
    letra, linhas = (LETRAS[nome], None) if nome in LETRAS else de_txt(nome)
    seg, _ = modelo.transcribe(str(arq), language="pt", word_timestamps=True, vad_filter=False, beam_size=5)
    ouvidas = [{"text": w.word.strip(), "start": w.start, "end": w.end} for s in seg for w in s.words]
    pares = alinhar(letra, ouvidas)
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "a.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(arq), "-ac", "1", "-ar", "22050", str(w)], check=True)
        with wave.open(str(w)) as f:
            sr = f.getframerate()
            x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float) / 32767
    dur = len(x) / sr
    per, fase = pulso(x, sr)
    # Palavras sem par são interpoladas pela duração escrita na letra
    inicio = np.full(len(letra), np.nan)
    for i, j in pares.items():
        inicio[i] = ouvidas[j]["start"]
    ancoras = [i for i in range(len(letra)) if not np.isnan(inicio[i])]
    batidas = np.array([p[1] for p in letra], float)
    if len(ancoras) >= 2:
        inicio = np.interp(batidas, batidas[ancoras], inicio[ancoras])
        taxa = (inicio[ancoras[-1]] - inicio[ancoras[0]]) / max(1e-6, batidas[ancoras[-1]] - batidas[ancoras[0]])
        for i in range(ancoras[0]):
            inicio[i] = inicio[ancoras[0]] - (batidas[ancoras[0]] - batidas[i]) * taxa
        for i in range(ancoras[-1] + 1, len(letra)):
            inicio[i] = inicio[ancoras[-1]] + (batidas[i] - batidas[ancoras[-1]]) * taxa
    palavras = []
    for i, p in enumerate(letra):
        prox = inicio[i + 1] if i + 1 < len(letra) else min(dur, inicio[i] + 1.2)
        fim = ouvidas[pares[i]]["end"] if i in pares else inicio[i] + min(0.9, max(0.15, prox - inicio[i]) * 0.9)
        fim = min(fim, prox if prox > inicio[i] else fim)
        palavras.append({"text": p[0], "start": round(float(max(0, inicio[i])), 3), "end": round(float(max(inicio[i] + 0.1, fim)), 3), "nota": p[3], "ouvida": i in pares, **({"linha": linhas[i]} if linhas else {})})
    (AQUI / f"{nome}.json").write_text(json.dumps({"palavras": palavras, "periodo": per, "fase": fase, "duracao": dur}, ensure_ascii=False, indent=0), encoding="utf-8")
    ok = sum(p["ouvida"] for p in palavras)
    print(f"{nome}: {ok}/{len(letra)} palavras ouvidas; batida {per:.3f}s (fase {fase:.2f}); 1ª em {palavras[0]['start']:.1f}s, última em {palavras[-1]['start']:.1f}s; ouvido: {' '.join(w['text'] for w in ouvidas)[:230]}", flush=True)
