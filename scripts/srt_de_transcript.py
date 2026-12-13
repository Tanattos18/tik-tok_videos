"""Legenda .srt para enviar ao YouTube, a partir do transcript.json da voz (palavra a palavra, de falar_natural.py).
Uso: python -I canais/scripts/srt_de_transcript.py public/transcript.json SAIDA.srt
Junta até 7 palavras por bloco e quebra em ponto, vírgula ou pausa de 0,4 s (13/12/2026, BASE-YOUTUBE.md seção 5)."""
import json
import sys


def tempo(s):
    ms = round(s * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def blocos(palavras, maximo=7, pausa=0.4):
    atual = []
    for i, p in enumerate(palavras):
        atual.append(p)
        prox = palavras[i + 1] if i + 1 < len(palavras) else None
        if not prox or len(atual) >= maximo or p["text"][-1] in ".,!?;:" or prox["start"] - p["end"] > pausa:
            yield atual
            atual = []


def srt(palavras):
    return "\n".join(f"{n}\n{tempo(b[0]['start'])} --> {tempo(b[-1]['end'])}\n{' '.join(p['text'] for p in b)}\n"
                     for n, b in enumerate(blocos(palavras), 1))


assert srt([{"text": "Oi,", "start": 0.2, "end": 0.5}, {"text": "tudo", "start": 0.6, "end": 0.9}]) == \
    "1\n00:00:00,200 --> 00:00:00,500\nOi,\n\n2\n00:00:00,600 --> 00:00:00,900\ntudo\n"

if __name__ == "__main__":
    origem, saida = sys.argv[1:3]
    texto = srt(json.load(open(origem, encoding="utf-8")))
    open(saida, "w", encoding="utf-8").write(texto)
    print(f"ok: {saida} ({texto.count('-->')} blocos)")
