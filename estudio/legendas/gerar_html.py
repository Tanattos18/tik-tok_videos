"""Gera a cena de legendas palavra a palavra (HyperFrames) a partir do transcript.json.

Uso:
    python legendas/gerar_html.py assets/transcript.json compositions/legendas.html \
        [--roteiro roteiro.txt] [--offset 0.15] [--duracao 13] [--topo 1150] [--max 6]

- --roteiro: a legenda mostra o texto do roteiro (grafia, nomes e pontuação certos),
  alinhado aos tempos do Whisper. Pode diferir do que a voz leu ("20" x "vinte").
- --offset: o data-start do <audio> da narração no index.html.
- --duracao: o data-duration do host "legendas" no index.html.
- --topo: altura (px) do centro da faixa de legenda. 1250 fica abaixo das ilustrações e acima da interface do Instagram/TikTok.
- --cor / --destaque / --caixa: cores do texto, da palavra falada e do fundo (valores CSS fixos).
A fonte usa a variável --font-body do index.html.
"""

import argparse
import difflib
import html
import json
import unicodedata
from pathlib import Path

FIM_DE_FRASE = (".", "!", "?", "…")
PAUSA_FORTE = (",", ";", ":")


def normalizar(texto: str) -> str:
    sem_acento = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in sem_acento if c.isalnum())


def alinhar(tokens: list[str], ouvidas: list[dict]) -> list[dict]:
    """Dá a cada palavra do roteiro o tempo das palavras ouvidas que correspondem a ela.

    Trechos diferentes ("20" x "vinte", "Giorge" x "Jorge", "Olinda" x "O" "-Linda")
    dividem o tempo do trecho ouvido proporcionalmente ao tamanho das palavras.
    """
    m = difflib.SequenceMatcher(a=[normalizar(t) for t in tokens], b=[normalizar(w["text"]) for w in ouvidas])
    saida: list[dict] = []
    for op, i1, i2, j1, j2 in m.get_opcodes():
        if op == "insert":
            continue  # palavra ouvida que não está no roteiro
        if op == "delete" or j1 == j2:
            t = saida[-1]["end"] if saida else 0.0
            ini, fim = t, (ouvidas[j1]["start"] if j1 < len(ouvidas) else t + 0.3)
        else:
            ini, fim = ouvidas[j1]["start"], ouvidas[j2 - 1]["end"]
        if op == "equal" or (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                saida.append({"text": tokens[i1 + k], "start": ouvidas[j1 + k]["start"], "end": ouvidas[j1 + k]["end"]})
            continue
        pesos = [max(1, len(normalizar(t))) for t in tokens[i1:i2]]
        cursor = ini
        for t, p in zip(tokens[i1:i2], pesos):
            passo = (fim - ini) * p / sum(pesos)
            saida.append({"text": t, "start": round(cursor, 3), "end": round(cursor + passo, 3)})
            cursor += passo
    return saida


def carregar_palavras(transcript: Path, roteiro: Path | None) -> list[dict]:
    brutas = json.loads(transcript.read_text(encoding="utf-8"))
    ouvidas = [
        {"text": w["text"].strip(), "start": w["start"], "end": w["end"]}
        for w in brutas
        if w["text"].strip() and w["text"].strip() not in ("♪", "�") and normalizar(w["text"])
    ]
    if roteiro:
        return alinhar(roteiro.read_text(encoding="utf-8").split(), ouvidas)

    # Sem roteiro: junta palavras compostas que o Whisper separa ("Bem" + "-vindo").
    palavras: list[dict] = []
    for w in ouvidas:
        if w["text"].startswith("-") and palavras:
            palavras[-1]["text"] += w["text"]
            palavras[-1]["end"] = w["end"]
        else:
            palavras.append(dict(w))
    return palavras


def agrupar(palavras: list[dict], maximo: int) -> list[list[dict]]:
    grupos, atual = [], []
    for i, p in enumerate(palavras):
        atual.append(p)
        prox = palavras[i + 1] if i + 1 < len(palavras) else None
        pausa = (prox["start"] - p["end"]) if prox else 0
        quebra = (
            prox is None
            or p["text"].endswith(FIM_DE_FRASE)
            or (p["text"].endswith(PAUSA_FORTE) and len(atual) >= 3)
            or pausa >= 0.45
            or len(atual) >= maximo
        )
        if quebra:
            grupos.append(atual)
            atual = []
    return grupos


def main() -> None:
    a = argparse.ArgumentParser(description="Legendas HyperFrames a partir do transcript.json")
    a.add_argument("transcript", type=Path)
    a.add_argument("saida", type=Path)
    a.add_argument("--roteiro", type=Path)
    a.add_argument("--offset", type=float, default=0.0)
    a.add_argument("--duracao", type=float, required=True)
    a.add_argument("--topo", type=int, default=1250)
    a.add_argument("--max", type=int, default=6)
    a.add_argument("--cor", default="#ffffff", help="cor do texto")
    a.add_argument("--destaque", default="#f6c445", help="cor da palavra sendo falada")
    a.add_argument("--caixa", default="rgba(10, 31, 71, 0.88)", help="fundo atrás da legenda")
    args = a.parse_args()

    grupos = agrupar(carregar_palavras(args.transcript, args.roteiro), args.max)
    o = args.offset
    blocos, anims = [], []
    for g, grupo in enumerate(grupos):
        ini = max(0.1, grupo[0]["start"] + o - 0.08)
        prox_ini = grupos[g + 1][0]["start"] + o - 0.08 if g + 1 < len(grupos) else args.duracao
        fim = min(args.duracao, max(grupo[-1]["end"] + o + 0.35, ini + 0.6), prox_ini)
        dur = round(fim - ini, 3)
        spans = " ".join(
            f'<span id="lg{g}-w{i}" class="lg-palavra">{html.escape(p["text"])}</span>' for i, p in enumerate(grupo)
        )
        blocos.append(
            f'    <div id="lg{g}" class="clip lg-grupo" data-start="{ini:.3f}" data-duration="{dur}">'
            f'<span id="lg{g}-caixa" class="lg-caixa">{spans}</span></div>'
        )
        # Tempos do timeline são locais à cena; a cena começa em 0 junto com o vídeo.
        anims.append(
            f'    tl.fromTo("#lg{g}-caixa", {{ opacity: 0, y: 18, scale: 0.96 }},'
            f' {{ opacity: 1, y: 0, scale: 1, duration: 0.16, ease: "power3.out" }}, {ini:.3f});'
        )
        for i, p in enumerate(grupo):
            ws, we = p["start"] + o, p["end"] + o
            anims.append(
                f'    tl.fromTo("#lg{g}-w{i}", {{ color: "{args.cor}", scale: 1 }},'
                f' {{ color: "{args.destaque}", scale: 1.08, duration: 0.08 }}, {ws:.3f});'
            )
            if i < len(grupo) - 1:
                anims.append(
                    f'    tl.to("#lg{g}-w{i}", {{ color: "{args.cor}", scale: 1, duration: 0.1 }}, {max(we, ws + 0.1):.3f});'
                )
        anims.append(f'    tl.to("#lg{g}-caixa", {{ opacity: 0, duration: 0.1, ease: "power2.in" }}, {fim - 0.1:.3f});')

    pagina = f"""<template>
  <style>
    #root {{
      position: absolute;
      inset: 0;
    }}
    .lg-grupo {{
      position: absolute;
      left: 0;
      right: 0;
      top: {args.topo - 50}px;
      text-align: center;
      overflow: visible;
    }}
    .lg-caixa {{
      display: inline-block;
      max-width: 900px;
      padding: 16px 30px;
      border-radius: 16px;
      background: {args.caixa};
      font: 700 54px/1.25 var(--font-body);
      color: {args.cor};
    }}
    .lg-palavra {{
      display: inline-block;
      margin: 0 0.06em;
    }}
  </style>
  <div id="root" data-composition-id="legendas" data-width="1080" data-height="1920">
{chr(10).join(blocos)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(anims)}
    window.__timelines["legendas"] = tl;
  </script>
</template>
"""
    args.saida.parent.mkdir(parents=True, exist_ok=True)
    args.saida.write_text(pagina, encoding="utf-8")
    print(f"ok: {len(grupos)} grupos -> {args.saida}")
    for grupo in grupos:
        print("  ", " ".join(p["text"] for p in grupo))


if __name__ == "__main__":
    main()
