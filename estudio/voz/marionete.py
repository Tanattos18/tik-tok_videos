"""Transforma poses PNG de um personagem em marionete animada (HyperFrames), sincronizada com a voz.

Uso:
    python -I voz/marionete.py poses.json narracao.wav compositions/boneco.html [--offset 0.3] [--duracao 15.5]

Cada pose do poses.json é recortada em camadas da MESMA imagem (sem desenhar nada novo):
  corpo   = a imagem sem a cabeça;
  cabeça  = gira em volta do pescoço ("pivo") — acena nas sílabas fortes e balança de leve;
  queixo  = desce com o volume da voz ("abre" px), mostrando a "boca" escura atrás dele.
Coordenadas no poses.json são em pixels da imagem original da pose.

poses.json:
{
  "palco": {"base": 1240, "centro": 540},
  "poses": [
    {"img": "assets/poses/grande.png", "w": 374, "h": 749, "altura": 600, "inicio": 0, "fim": 2.9,
     "cabeca": [[x, y], ...], "queixo": [[x, y], ...], "boca": [cx, cy, rx, ry], "pivo": [x, y], "abre": 7}
  ]
}
"""

import argparse
import json
import math
import struct
import subprocess
from pathlib import Path

TAXA, FPS = 16000, 20


def volumes(wav: Path) -> list[float]:
    pcm = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", str(TAXA), "-f", "s16le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    amostras = struct.unpack(f"<{len(pcm) // 2}h", pcm[: len(pcm) // 2 * 2])
    passo = TAXA // FPS
    rms = [
        math.sqrt(sum(s * s for s in amostras[i : i + passo]) / max(1, len(amostras[i : i + passo]))) / 32768
        for i in range(0, len(amostras), passo)
    ]
    pico = sorted(rms)[int(len(rms) * 0.95)] or 1.0
    return [min(1.0, v / pico) for v in rms]


def poligono(pontos: list, w: int, h: int) -> str:
    return ", ".join(f"{x / w * 100:.2f}% {y / h * 100:.2f}%" for x, y in pontos)


def corpo_sem_cabeca(cabeca: list, w: int, h: int) -> str:
    # Retângulo inteiro com um "furo" no formato da cabeça (regra evenodd).
    borda = [[0, 0], [w, 0], [w, h], [0, h], [0, 0]]
    return "polygon(evenodd, " + poligono(borda + cabeca + [cabeca[0], [0, 0]], w, h) + ")"


def main() -> None:
    a = argparse.ArgumentParser(description="Marionete HyperFrames a partir de poses PNG")
    a.add_argument("poses", type=Path)
    a.add_argument("audio", type=Path)
    a.add_argument("saida", type=Path)
    a.add_argument("--offset", type=float, default=0.0, help="data-start do <audio> no index.html")
    a.add_argument("--duracao", type=float, required=True)
    args = a.parse_args()

    cfg = json.loads(args.poses.read_text(encoding="utf-8"))
    base, centro = cfg["palco"]["base"], cfg["palco"]["centro"]
    nivel = volumes(args.audio)

    html, anim = [], []
    for k, p in enumerate(cfg["poses"], 1):
        w, h, esc = p["w"], p["h"], p["altura"] / p["h"]
        px, py = p["pivo"]
        cx, cy, rx, ry = p["boca"]
        pid = f"bn-p{k}"
        dur = round(p["fim"] - p["inicio"], 3)
        html.append(f"""      <div id="{pid}" class="clip bn-pose" data-start="{p['inicio']}" data-duration="{dur}">
        <div class="bn-escala" style="left: {centro - w / 2:.1f}px; top: {base - h}px; width: {w}px; height: {h}px; transform: scale({esc:.4f})">
          <div id="{pid}-entra" class="bn-entra">
            <img class="bn-camada" src="{p['img']}" alt="" style="clip-path: {corpo_sem_cabeca(p['cabeca'], w, h)}" />
            <div id="{pid}-cabeca" class="bn-cabeca">
              <img class="bn-camada" src="{p['img']}" alt="Pr. Giorge" style="clip-path: polygon({poligono(p['cabeca'], w, h)})" />
              <div class="bn-boca" style="left: {cx - rx}px; top: {cy - ry}px; width: {rx * 2}px; height: {ry * 2 + p['abre']}px"></div>
              <img id="{pid}-queixo" class="bn-camada" src="{p['img']}" alt="" style="clip-path: polygon({poligono(p['queixo'], w, h)})" />
            </div>
          </div>
        </div>
      </div>""")

        t0, t1 = p["inicio"], p["fim"]
        anim.append(f'    tl.set("#{pid}-cabeca", {{ transformOrigin: "{px}px {py}px" }}, 0);')
        if k > 1:
            anim.append(
                f'    tl.fromTo("#{pid}-entra", {{ scale: 0.9, y: 30 }},'
                f' {{ scale: 1, y: 0, duration: 0.3, ease: "back.out(2.2)", transformOrigin: "50% 100%" }}, {t0});'
            )
        # Respiração: o tronco sobe e desce devagar enquanto a pose está na tela.
        resp = max(1, int((t1 - t0) / 1.2))
        anim.append(
            f'    tl.fromTo("#{pid}-entra", {{ scaleY: 1 }}, {{ scaleY: 1.012, duration: 0.6, ease: "sine.inOut",'
            f' yoyo: true, repeat: {resp}, transformOrigin: "50% 100%" }}, {t0 + 0.3:.2f});'
        )
        # Fala: queixo pelo volume do quadro; cabeça acena (suavizado) e balança de leve.
        suave, ant_q, ant_r = 0.0, None, None
        i0, i1 = max(0, int((t0 - args.offset) * FPS)), int((t1 - args.offset) * FPS)
        for i in range(i0, min(i1, len(nivel))):
            t = args.offset + i / FPS
            if t < t0 or t >= t1 - 0.05:
                continue
            v = nivel[i] if nivel[i] > 0.12 else 0.0
            suave = suave * 0.7 + v * 0.3
            queixo = round(p["abre"] * min(1.0, v * 1.15), 1)
            giro = round(-2.2 * suave + 1.4 * math.sin(t * 1.7), 2)
            if queixo != ant_q:
                anim.append(f'    tl.to("#{pid}-queixo", {{ y: {queixo}, duration: 0.05, ease: "none" }}, {t:.3f});')
                ant_q = queixo
            if ant_r is None or abs(giro - ant_r) >= 0.15:
                anim.append(f'    tl.to("#{pid}-cabeca", {{ rotation: {giro}, duration: 0.05, ease: "none" }}, {t:.3f});')
                ant_r = giro

    pagina = f"""<template>
  <style>
    #root {{
      position: absolute;
      inset: 0;
    }}
    #bn-palco {{
      position: absolute;
      inset: 0;
      -webkit-mask-image: linear-gradient(to bottom, #000 {base - 70}px, transparent {base}px);
      mask-image: linear-gradient(to bottom, #000 {base - 70}px, transparent {base}px);
    }}
    .bn-pose {{
      position: absolute;
      inset: 0;
    }}
    .bn-escala {{
      position: absolute;
      transform-origin: 50% 100%;
    }}
    .bn-entra,
    .bn-cabeca {{
      position: absolute;
      inset: 0;
    }}
    .bn-camada {{
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }}
    .bn-boca {{
      position: absolute;
      border-radius: 50%;
      background: radial-gradient(ellipse at 50% 30%, #6b1e22 0%, #2a0a0c 75%);
    }}
    #bn-sombra {{
      position: absolute;
      left: {centro - 200}px;
      top: {base - 25}px;
      width: 400px;
      height: 50px;
      border-radius: 50%;
      background: radial-gradient(ellipse, rgba(0, 0, 0, 0.35) 0%, transparent 70%);
    }}
  </style>
  <div id="root" data-composition-id="boneco" data-width="1080" data-height="1920">
    <div id="bn-sombra" data-layout-ignore></div>
    <div id="bn-palco" data-layout-allow-overflow>
{chr(10).join(html)}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    // Gerado por voz/marionete.py — edite o poses.json e rode de novo, não este arquivo.
{chr(10).join(anim)}
    tl.to("#root", {{ opacity: 1, duration: 0.01 }}, {args.duracao - 0.02:.2f});
    window.__timelines["boneco"] = tl;
  </script>
</template>
"""
    args.saida.write_text(pagina, encoding="utf-8")
    print(f"ok: {len(cfg['poses'])} poses, {len(anim)} animações -> {args.saida}")


if __name__ == "__main__":
    main()
