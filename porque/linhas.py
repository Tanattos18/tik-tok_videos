"""Tempo de cada fala do narracao.txt (com a voz de quem fala) a partir do transcript.json do falar_natural.py.
Uso (dentro de canais/porque/videos/SLUG): python -I ../../linhas.py   ->  public/linhas.json
O Edge às vezes junta palavras num token só ("Em 1952"), então o alinhamento compara letras, não palavras."""
import json
import re
from pathlib import Path


def so_letras(s):
    return re.sub(r"[\W_]+", "", s.lower())


def alinhar(linhas, palavras):
    out, i = [], 0
    for voz, texto in linhas:
        alvo, junto, i0 = so_letras(texto), "", i
        while i < len(palavras) and len(junto) < len(alvo):
            junto += so_letras(palavras[i]["text"])
            i += 1
        assert junto == alvo, (texto, junto)
        out.append({"voz": voz, "texto": texto, "start": palavras[i0]["start"], "end": palavras[i - 1]["end"], "p0": i0, "p1": i})
    return out


assert alinhar([("a", "Em 1952, oi!")], [{"text": "Em 1952", "start": 0, "end": 1}, {"text": "oi", "start": 1, "end": 2}])[0]["p1"] == 2

if __name__ == "__main__":
    linhas = []
    for l in Path("narracao.txt").read_text(encoding="utf-8").splitlines():
        l = l.strip()
        if not l:
            continue
        m = re.match(r"\[(\w+)\]\s*(.*)", l)
        linhas.append((m.group(1), m.group(2)) if m else ("antonio", l))
    res = alinhar(linhas, json.loads(Path("public/transcript.json").read_text(encoding="utf-8")))
    Path("public/linhas.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    for r in res:
        print(f"{r['start']:5.2f}-{r['end']:5.2f} {r['voz']:9} {r['texto']}")
